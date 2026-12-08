import type { CredentialResolver } from '@eah/connectors';
import type { McpAuditSink } from './audit.js';
import { McpClientManager } from './client-manager.js';
import type { McpRegistryConfig } from './contracts.js';
import type { FetchFunction } from './guarded-fetch.js';
import { ToolSchemaValidator } from './json-schema.js';
import { McpRegistry, type McpRegistryOptions } from './registry.js';
import { ToolAuthorizationEngine } from './tool-authorization.js';
import { McpToolDiscovery } from './tool-discovery.js';
import { McpToolExecutor } from './tool-executor.js';

export interface McpGatewayOptions extends McpRegistryOptions {
  readonly config: McpRegistryConfig;
  readonly resolvers: readonly CredentialResolver[];
  readonly audit: McpAuditSink;
  readonly fetch?: FetchFunction;
  readonly connectTimeoutMs?: number;
  readonly maxResponseBytes?: number;
  readonly now?: () => number;
}

/** The governed entry point (§10): one object per process, shared by every caller. */
export interface McpGateway {
  readonly registry: McpRegistry;
  readonly clients: McpClientManager;
  readonly discovery: McpToolDiscovery;
  readonly authorization: ToolAuthorizationEngine;
  readonly executor: McpToolExecutor;
  close(): Promise<void>;
}

export function createMcpGateway(options: McpGatewayOptions): McpGateway {
  const registry = new McpRegistry(options.config, {
    allowedHosts: options.allowedHosts,
    ...(options.allowInsecureLoopback === undefined
      ? {}
      : { allowInsecureLoopback: options.allowInsecureLoopback }),
  });
  const clients = new McpClientManager({
    registry,
    resolvers: options.resolvers,
    ...(options.fetch ? { fetch: options.fetch } : {}),
    ...(options.connectTimeoutMs === undefined
      ? {}
      : { connectTimeoutMs: options.connectTimeoutMs }),
    ...(options.maxResponseBytes === undefined
      ? {}
      : { maxResponseBytes: options.maxResponseBytes }),
  });
  const now = options.now ?? Date.now;
  const discovery = new McpToolDiscovery({
    registry,
    clients,
    schemas: new ToolSchemaValidator(),
    audit: options.audit,
    now,
  });
  const authorization = new ToolAuthorizationEngine(registry);
  const executor = new McpToolExecutor({
    authorization,
    discovery,
    clients,
    audit: options.audit,
    now,
  });
  return {
    registry,
    clients,
    discovery,
    authorization,
    executor,
    close: () => clients.closeAll(),
  };
}
