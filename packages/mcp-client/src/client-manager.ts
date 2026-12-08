import type { CredentialResolver } from '@eah/connectors';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { McpServerDefinition } from './contracts.js';
import { McpError } from './errors.js';
import { createGuardedFetch, type FetchFunction } from './guarded-fetch.js';
import type { McpRegistry } from './registry.js';

export const CLIENT_DEFAULTS = {
  connectTimeoutMs: 10_000,
  requestTimeoutMs: 15_000,
  /** Transport-level cap per HTTP response; tool policies apply tighter limits on results. */
  maxResponseBytes: 2 * 1024 * 1024,
  /** Pages walked by `tools/list` before giving up on a non-converging cursor. */
  maxListPages: 10,
} as const;

export interface McpClientManagerOptions {
  readonly registry: McpRegistry;
  /** One resolver per secret provider, shared with the connectors (ADR-0026). */
  readonly resolvers: readonly CredentialResolver[];
  readonly clientInfo?: { readonly name: string; readonly version: string };
  readonly connectTimeoutMs?: number;
  readonly maxResponseBytes?: number;
  /** Underlying fetch for every MCP request; tests inject the mock server here. */
  readonly fetch?: FetchFunction;
}

/** An open, initialized connection to one approved server. */
export interface McpSession {
  readonly serverId: string;
  readonly organizationId: string;
  readonly client: Client;
  readonly protocolVersion: string | undefined;
  /** True once if a response broke the size cap since the last call (see guarded fetch). */
  takeLimitViolation(): boolean;
}

/**
 * MCP Client Manager (§14). Opens at most one connection per organization and
 * server: the identity on the wire is the server's service credential, the same
 * for every caller of that organization, so sessions are never shared across
 * organizations or credentials. Per-user identities (OAuth on behalf of the user)
 * would need a per-actor key and are out of scope (ADR-0028).
 *
 * The client advertises no capabilities: no sampling, elicitation or roots, so a
 * server cannot make requests to the platform (§15 Initial Restrictions).
 */
export class McpClientManager {
  private readonly sessions = new Map<string, Promise<McpSession>>();
  private readonly connectTimeoutMs: number;
  private readonly maxResponseBytes: number;
  private readonly clientInfo: { name: string; version: string };

  constructor(private readonly options: McpClientManagerOptions) {
    this.connectTimeoutMs = options.connectTimeoutMs ?? CLIENT_DEFAULTS.connectTimeoutMs;
    this.maxResponseBytes = options.maxResponseBytes ?? CLIENT_DEFAULTS.maxResponseBytes;
    this.clientInfo = {
      ...(options.clientInfo ?? { name: 'engineering-ai-hub', version: '0.1.0' }),
    };
  }

  /** Returns the pooled session, connecting on first use. */
  async getSession(organizationId: string, serverId: string): Promise<McpSession> {
    const server = this.requireApprovedServer(organizationId, serverId);
    const key = sessionKey(organizationId, serverId, server.configurationVersion);
    const existing = this.sessions.get(key);
    if (existing) return existing;

    const pending = this.connect(server);
    this.sessions.set(key, pending);
    pending.catch(() => {
      // A failed connection must not stay pooled: the next call retries.
      if (this.sessions.get(key) === pending) this.sessions.delete(key);
    });
    return pending;
  }

  /** Health check: `ping` on the pooled session. Never throws. */
  async healthCheck(
    organizationId: string,
    serverId: string,
  ): Promise<{
    readonly healthy: boolean;
    readonly latencyMs: number;
    readonly errorKind?: string;
  }> {
    const startedAt = performance.now();
    try {
      const session = await this.getSession(organizationId, serverId);
      await session.client.ping({ timeout: this.connectTimeoutMs });
      return { healthy: true, latencyMs: Math.round(performance.now() - startedAt) };
    } catch (error) {
      await this.close(organizationId, serverId);
      return {
        healthy: false,
        latencyMs: Math.round(performance.now() - startedAt),
        errorKind: error instanceof McpError ? error.kind : 'unavailable',
      };
    }
  }

  /** Closes every session of a server for an organization (revocation, disabling, errors). */
  async close(organizationId: string, serverId: string): Promise<void> {
    const prefix = `${organizationId}:${serverId}:`;
    const closing: Promise<void>[] = [];
    for (const [key, pending] of this.sessions) {
      if (!key.startsWith(prefix)) continue;
      this.sessions.delete(key);
      closing.push(closeQuietly(pending));
    }
    await Promise.all(closing);
  }

  async closeAll(): Promise<void> {
    const pending = [...this.sessions.values()];
    this.sessions.clear();
    await Promise.all(pending.map(closeQuietly));
  }

  private requireApprovedServer(organizationId: string, serverId: string): McpServerDefinition {
    const server = this.options.registry.findServer(serverId);
    // Same error for "unknown" and "other organization": no cross-tenant probing.
    if (!server || server.organizationId !== organizationId) {
      throw new McpError(
        'server_not_approved',
        'MCP server is not registered for this organization.',
      );
    }
    if (server.status !== 'APPROVED') {
      throw new McpError('server_not_approved', 'MCP server is not approved.');
    }
    return server;
  }

  private async connect(server: McpServerDefinition): Promise<McpSession> {
    const token = server.credential ? await this.resolveCredential(server) : undefined;
    let limitViolated = false;
    const transport = new StreamableHTTPClientTransport(new URL(server.endpoint), {
      fetch: createGuardedFetch({
        endpoint: server.endpoint,
        maxResponseBytes: this.maxResponseBytes,
        onLimitExceeded: () => {
          limitViolated = true;
          // The transport would leave the request waiting for its timeout: closing
          // the session rejects it now, and the next call reconnects.
          queueMicrotask(() => void this.close(server.organizationId, server.id));
        },
        ...(this.options.fetch ? { fetch: this.options.fetch } : {}),
      }),
      ...(token ? { authProvider: { token: async () => token.reveal() } } : {}),
      redirectPolicy: 'same-origin',
      // Reconnection is the manager's decision (next getSession), not the transport's.
      reconnectionOptions: {
        maxRetries: 0,
        initialReconnectionDelay: 1_000,
        maxReconnectionDelay: 1_000,
        reconnectionDelayGrowFactor: 1,
      },
    });
    const client = new Client(this.clientInfo, {
      capabilities: {},
      inputRequired: { autoFulfill: false },
      listMaxPages: CLIENT_DEFAULTS.maxListPages,
    });
    try {
      await client.connect(transport, { timeout: this.connectTimeoutMs });
    } catch (cause) {
      await client.close().catch(() => undefined);
      throw toConnectionError(cause);
    }
    return {
      serverId: server.id,
      organizationId: server.organizationId,
      client,
      protocolVersion: client.getNegotiatedProtocolVersion(),
      takeLimitViolation: () => {
        const violated = limitViolated;
        limitViolated = false;
        return violated;
      },
    };
  }

  private async resolveCredential(server: McpServerDefinition) {
    const reference = server.credential;
    if (!reference) return undefined;
    const resolver = this.options.resolvers.find((candidate) =>
      candidate.providers.includes(reference.secretProvider),
    );
    if (!resolver) {
      throw new McpError('configuration', 'No resolver for the MCP server secret provider.');
    }
    try {
      return await resolver.resolve(reference);
    } catch (cause) {
      throw new McpError('configuration', 'MCP server credential could not be resolved.', {
        cause,
      });
    }
  }
}

function sessionKey(
  organizationId: string,
  serverId: string,
  configurationVersion: number,
): string {
  return `${organizationId}:${serverId}:${configurationVersion}`;
}

async function closeQuietly(pending: Promise<McpSession>): Promise<void> {
  try {
    const session = await pending;
    await session.client.close();
  } catch {
    // Already failed or closed: nothing left to release.
  }
}

/** Finds an McpError raised by the guarded fetch anywhere in the cause chain. */
export function findMcpError(error: unknown): McpError | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 8 && current; depth += 1) {
    if (current instanceof McpError) return current;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

function toConnectionError(cause: unknown): McpError {
  const inner = findMcpError(cause);
  if (inner) return inner;
  if (isUnauthorized(cause)) {
    return new McpError('authentication', 'MCP server rejected the credential.', { cause });
  }
  return new McpError('unavailable', 'Could not connect to the MCP server.', { cause });
}

function isUnauthorized(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 8 && current; depth += 1) {
    const candidate = current as {
      name?: unknown;
      code?: unknown;
      status?: unknown;
      data?: unknown;
    };
    if (candidate.name === 'UnauthorizedError') return true;
    const data = candidate.data as { status?: unknown } | undefined;
    if (candidate.status === 401 || data?.status === 401) return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}
