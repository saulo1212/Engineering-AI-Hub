import type { Tool } from '@modelcontextprotocol/client';
import type { McpAuditSink } from './audit.js';
import { findMcpError, type McpClientManager } from './client-manager.js';
import { isMcpError, McpError } from './errors.js';
import { computeToolSchemaHash, type ToolSchemaValidator } from './json-schema.js';
import type { McpRegistry } from './registry.js';

export const DISCOVERY_LIMITS = {
  maxTools: 200,
  maxDescriptionChars: 1_024,
  /** A validated snapshot is reused for this long, then re-listed (schema change detection). */
  snapshotTtlMs: 5 * 60_000,
} as const;

/**
 * - APPROVED: listed in the registry with a matching schema hash; executable.
 * - PENDING_REVIEW: offered by the server but never approved; never executable.
 * - SCHEMA_CHANGED: approved, but the server now publishes another definition.
 * - INVALID_SCHEMA: rejected by the structural schema checks.
 * - DISABLED: approved and matching, but disabled by an administrator.
 */
export type DiscoveredToolStatus =
  | 'APPROVED'
  | 'PENDING_REVIEW'
  | 'SCHEMA_CHANGED'
  | 'INVALID_SCHEMA'
  | 'DISABLED';

export interface DiscoveredTool {
  readonly externalName: string;
  /** Internal name when the tool is in the registry. */
  readonly name?: string;
  /** Untrusted server text, truncated; for administrator review only, never for policy. */
  readonly description?: string;
  readonly schemaHash: string;
  readonly status: DiscoveredToolStatus;
  readonly readOnlyHint?: boolean;
}

export interface DiscoveryReport {
  readonly serverId: string;
  readonly protocolVersion?: string;
  readonly tools: readonly DiscoveredTool[];
  /** Approved tools the server no longer offers. */
  readonly missingApprovedTools: readonly string[];
  readonly discoveredAt: string;
}

/** Approved tool as last seen on the server, with compiled validators. */
export interface ApprovedToolSnapshot {
  readonly definition: Tool;
  readonly validateInput: (input: unknown) => { valid: boolean; errorMessage?: string };
}

interface CachedSnapshot {
  readonly expiresAt: number;
  readonly tools: ReadonlyMap<string, ApprovedToolSnapshot>;
}

export interface McpToolDiscoveryOptions {
  readonly registry: McpRegistry;
  readonly clients: McpClientManager;
  readonly schemas: ToolSchemaValidator;
  readonly audit: McpAuditSink;
  readonly now?: () => number;
}

/**
 * Tool discovery (§16). Lists what an approved server offers and classifies it
 * against the registry. Discovery never approves anything: unknown tools stay
 * PENDING_REVIEW, and a changed schema blocks the tool until re-approved.
 */
export class McpToolDiscovery {
  private readonly snapshots = new Map<string, CachedSnapshot>();
  private readonly now: () => number;

  constructor(private readonly options: McpToolDiscoveryOptions) {
    this.now = options.now ?? Date.now;
  }

  /** Full discovery, recorded in the audit log. */
  async discover(organizationId: string, serverId: string): Promise<DiscoveryReport> {
    const { report } = await this.list(organizationId, serverId);
    const count = (status: DiscoveredToolStatus) =>
      report.tools.filter((tool) => tool.status === status).length;
    await this.options.audit.record({
      type: 'mcp.tools.discovered',
      serverId,
      organizationId,
      ...(report.protocolVersion ? { protocolVersion: report.protocolVersion } : {}),
      approved: count('APPROVED'),
      pendingReview: count('PENDING_REVIEW'),
      schemaChanged: count('SCHEMA_CHANGED'),
      invalid: count('INVALID_SCHEMA'),
      missing: report.missingApprovedTools.length,
      occurredAt: new Date(this.now()).toISOString(),
    });
    return report;
  }

  /**
   * The approved, schema-matching definition of one tool, from a short-lived
   * cache. Throws `schema_changed` or `tool_not_approved` otherwise.
   */
  async getApprovedSnapshot(
    organizationId: string,
    serverId: string,
    externalName: string,
  ): Promise<ApprovedToolSnapshot> {
    const server = this.options.registry.findServer(serverId);
    const key = `${organizationId}:${serverId}:${server?.configurationVersion ?? 0}`;
    let cached = this.snapshots.get(key);
    if (!cached || cached.expiresAt <= this.now()) {
      const { tools } = await this.list(organizationId, serverId);
      cached = { expiresAt: this.now() + DISCOVERY_LIMITS.snapshotTtlMs, tools };
      this.snapshots.set(key, cached);
    }
    const snapshot = cached.tools.get(externalName);
    if (!snapshot) {
      throw new McpError(
        'schema_changed',
        'The server no longer offers the approved definition of this tool.',
      );
    }
    return snapshot;
  }

  /** Drops cached snapshots, e.g. after a `tools/list_changed` notification or reconfiguration. */
  invalidate(organizationId: string, serverId: string): void {
    const prefix = `${organizationId}:${serverId}:`;
    for (const key of this.snapshots.keys()) if (key.startsWith(prefix)) this.snapshots.delete(key);
  }

  private async list(
    organizationId: string,
    serverId: string,
  ): Promise<{ report: DiscoveryReport; tools: Map<string, ApprovedToolSnapshot> }> {
    const session = await this.options.clients.getSession(organizationId, serverId);
    const server = this.options.registry.findServer(serverId);
    if (!server) throw new McpError('server_not_approved', 'MCP server is not registered.');

    let listed: Tool[];
    try {
      listed = (await session.client.listTools()).tools;
    } catch (cause) {
      const inner = findMcpError(cause);
      if (inner) throw inner;
      throw new McpError('protocol', 'The MCP server returned an invalid tool list.', { cause });
    }
    if (listed.length > DISCOVERY_LIMITS.maxTools) {
      throw new McpError(
        'too_large',
        'The MCP server offers more tools than the platform accepts.',
      );
    }

    const approvedByExternalName = new Map(server.tools.map((tool) => [tool.externalName, tool]));
    const discovered: DiscoveredTool[] = [];
    const snapshots = new Map<string, ApprovedToolSnapshot>();
    const seen = new Set<string>();

    for (const tool of listed) {
      if (seen.has(tool.name)) continue; // A duplicated name is ambiguous: keep the first.
      seen.add(tool.name);
      const schemaHash = computeToolSchemaHash(tool);
      const approved = approvedByExternalName.get(tool.name);
      const base = {
        externalName: tool.name.slice(0, 128),
        schemaHash,
        ...(approved ? { name: approved.name } : {}),
        ...(tool.description
          ? { description: tool.description.slice(0, DISCOVERY_LIMITS.maxDescriptionChars) }
          : {}),
        ...(typeof tool.annotations?.readOnlyHint === 'boolean'
          ? { readOnlyHint: tool.annotations.readOnlyHint }
          : {}),
      };

      let validateInput: ApprovedToolSnapshot['validateInput'];
      try {
        validateInput = this.options.schemas.compile(tool.inputSchema, 'input');
        if (tool.outputSchema) this.options.schemas.compile(tool.outputSchema, 'output');
      } catch (error) {
        if (!isMcpError(error) || error.kind !== 'invalid_schema') throw error;
        discovered.push({ ...base, status: 'INVALID_SCHEMA' });
        continue;
      }

      if (!approved) {
        discovered.push({ ...base, status: 'PENDING_REVIEW' });
      } else if (approved.schemaHash !== schemaHash) {
        discovered.push({ ...base, status: 'SCHEMA_CHANGED' });
      } else if (!approved.enabled) {
        discovered.push({ ...base, status: 'DISABLED' });
      } else {
        discovered.push({ ...base, status: 'APPROVED' });
        snapshots.set(tool.name, { definition: tool, validateInput });
      }
    }

    const missingApprovedTools = server.tools
      .filter((tool) => !seen.has(tool.externalName))
      .map((tool) => tool.name);

    return {
      report: {
        serverId,
        ...(session.protocolVersion ? { protocolVersion: session.protocolVersion } : {}),
        tools: discovered,
        missingApprovedTools,
        discoveredAt: new Date(this.now()).toISOString(),
      },
      tools: snapshots,
    };
  }
}
