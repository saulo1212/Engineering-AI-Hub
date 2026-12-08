import {
  type ApprovedTool,
  type McpRegistryConfig,
  type McpServerDefinition,
  mcpRegistryConfigSchema,
} from './contracts.js';
import { McpError } from './errors.js';

export interface McpRegistryOptions {
  /** Hosts MCP endpoints may target (SSRF protection), e.g. `mcp.openobserve.internal`. */
  readonly allowedHosts: readonly string[];
  /**
   * Accept `http://` endpoints on loopback hosts. For local development and the
   * mock server only: never enable it in production configuration.
   */
  readonly allowInsecureLoopback?: boolean;
}

export interface ResolvedTool {
  readonly server: McpServerDefinition;
  readonly tool: ApprovedTool;
}

const LOOPBACK_HOSTS: ReadonlySet<string> = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Approved server and tool registry (§11, §17). Built from administrator-controlled
 * configuration, validated at load: anything not listed here does not exist for
 * the platform, so discovery can never make an unknown server or tool executable.
 */
export class McpRegistry {
  readonly policyVersion: string;
  private readonly servers: ReadonlyMap<string, McpServerDefinition>;
  private readonly tools: ReadonlyMap<string, ResolvedTool>;

  constructor(config: McpRegistryConfig, options: McpRegistryOptions) {
    const parsed = mcpRegistryConfigSchema.safeParse(config);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((issue) => issue.path.join('.') || '(root)');
      throw new McpError(
        'configuration',
        `Invalid MCP registry configuration at: ${paths.join(', ')}.`,
      );
    }
    const allowedHosts = new Set(options.allowedHosts.map((host) => host.toLowerCase()));
    const servers = new Map<string, McpServerDefinition>();
    const tools = new Map<string, ResolvedTool>();

    for (const server of parsed.data.servers) {
      if (servers.has(server.id)) {
        throw new McpError('configuration', `Duplicate MCP server id: ${server.id}.`);
      }
      assertAllowedEndpoint(server, allowedHosts, options.allowInsecureLoopback === true);
      servers.set(server.id, server);

      const externalNames = new Set<string>();
      for (const tool of server.tools) {
        if (tools.has(tool.name)) {
          throw new McpError('configuration', `Duplicate tool name: ${tool.name}.`);
        }
        if (externalNames.has(tool.externalName)) {
          throw new McpError(
            'configuration',
            `Tool ${tool.externalName} approved twice on ${server.id}.`,
          );
        }
        externalNames.add(tool.externalName);
        tools.set(tool.name, { server, tool });
      }
    }

    this.policyVersion = parsed.data.policyVersion;
    this.servers = servers;
    this.tools = tools;
  }

  listServers(): readonly McpServerDefinition[] {
    return [...this.servers.values()];
  }

  /** Server definition, or undefined. Approval status is checked by callers. */
  findServer(serverId: string): McpServerDefinition | undefined {
    return this.servers.get(serverId);
  }

  findTool(name: string): ResolvedTool | undefined {
    return this.tools.get(name);
  }

  listTools(): readonly ResolvedTool[] {
    return [...this.tools.values()];
  }
}

function assertAllowedEndpoint(
  server: McpServerDefinition,
  allowedHosts: ReadonlySet<string>,
  allowInsecureLoopback: boolean,
): void {
  const url = new URL(server.endpoint);
  const host = url.hostname.toLowerCase();
  if (url.username || url.password) {
    throw new McpError('configuration', `Endpoint of ${server.id} must not embed credentials.`);
  }
  const secure = url.protocol === 'https:';
  const loopbackHttp =
    url.protocol === 'http:' && allowInsecureLoopback && LOOPBACK_HOSTS.has(host);
  if (!secure && !loopbackHttp) {
    throw new McpError('configuration', `Endpoint of ${server.id} must use HTTPS.`);
  }
  if (!allowedHosts.has(host)) {
    throw new McpError(
      'configuration',
      `Endpoint host of ${server.id} is not in the approved list.`,
    );
  }
}
