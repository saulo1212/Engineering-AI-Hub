import type { ApprovedTool, McpRegistryConfig, ToolExecutionContext } from '../contracts.js';

export const ORG_ID = '11111111-1111-4111-8111-111111111111';
export const OTHER_ORG_ID = '22222222-2222-4222-8222-222222222222';
export const PLACEHOLDER_HASH = '0'.repeat(64);
export const MOCK_ENDPOINT = 'https://mcp.mock.internal/mcp';

type ToolOverrides = Partial<ApprovedTool> & Pick<ApprovedTool, 'name' | 'externalName'>;

export function approvedTool(overrides: ToolOverrides): ApprovedTool {
  return {
    schemaHash: PLACEHOLDER_HASH,
    operationType: 'READ',
    riskLevel: 'LOW',
    requiredPermissions: ['integration.read'],
    allowedAgents: ['devops'],
    allowedEnvironments: [],
    scopedPolicy: false,
    requiresApproval: false,
    timeoutMs: 2_000,
    maxResultBytes: 4_096,
    enabled: true,
    ...overrides,
  };
}

/** Registry with the mock server; hashes come from the caller (see `withHashes`). */
export function mockRegistryConfig(
  hashes: Readonly<Record<string, string>> = {},
  endpoint = MOCK_ENDPOINT,
): McpRegistryConfig {
  const tool = (overrides: ToolOverrides) =>
    approvedTool({ schemaHash: hashes[overrides.externalName] ?? PLACEHOLDER_HASH, ...overrides });
  return {
    policyVersion: 'test-1',
    servers: [
      {
        id: 'mock',
        organizationId: ORG_ID,
        name: 'Mock MCP',
        provider: 'mock',
        transport: 'STREAMABLE_HTTP',
        endpoint,
        credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_MOCK_MCP' },
        status: 'APPROVED',
        configurationVersion: 1,
        tools: [
          tool({ name: 'mock.get_build_status', externalName: 'get_build_status' }),
          tool({ name: 'mock.search_docs', externalName: 'search_docs', maxResultBytes: 4_096 }),
          tool({ name: 'mock.slow_operation', externalName: 'slow_operation', timeoutMs: 300 }),
          tool({ name: 'mock.large_output', externalName: 'large_output', maxResultBytes: 1_000 }),
          tool({ name: 'mock.failing_tool', externalName: 'failing_tool' }),
          tool({
            name: 'mock.delete_resource',
            externalName: 'delete_resource',
            operationType: 'DELETE',
            riskLevel: 'HIGH',
            requiresApproval: true,
          }),
        ],
      },
    ],
  };
}

export function executionContext(
  overrides: Partial<ToolExecutionContext> = {},
): ToolExecutionContext {
  return {
    executionId: 'exec-1',
    agentExecutionId: 'agent-exec-1',
    correlationId: 'corr-1',
    organizationId: ORG_ID,
    projectId: 'project-1',
    actorId: 'user-1',
    agentId: 'devops',
    actorPermissions: ['integration.read', 'project.read'],
    ...overrides,
  };
}
