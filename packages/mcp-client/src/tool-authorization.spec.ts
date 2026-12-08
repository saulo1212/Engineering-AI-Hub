import type { ApprovedTool } from './contracts.js';
import { McpRegistry } from './registry.js';
import {
  approvedTool,
  executionContext,
  mockRegistryConfig,
  OTHER_ORG_ID,
} from './testing/fixtures.js';
import { ToolAuthorizationEngine } from './tool-authorization.js';

const HOSTS = { allowedHosts: ['mcp.mock.internal'] };

function engineWith(
  tool: Partial<ApprovedTool>,
  serverStatus: 'APPROVED' | 'DISABLED' = 'APPROVED',
) {
  const config = mockRegistryConfig();
  const server = config.servers[0];
  if (!server) throw new Error('fixture');
  const tools = [approvedTool({ name: 'mock.probe', externalName: 'probe', ...tool })];
  return new ToolAuthorizationEngine(
    new McpRegistry({ ...config, servers: [{ ...server, status: serverStatus, tools }] }, HOSTS),
  );
}

function reasonOf(engine: ToolAuthorizationEngine, context = executionContext()): string {
  const decision = engine.authorize(context, 'mock.probe');
  return decision.allowed ? 'ALLOWED' : decision.reasonCode;
}

describe('ToolAuthorizationEngine', () => {
  it('allows an enabled LOW-risk read tool for an allowed agent with the permissions', () => {
    const decision = engineWith({}).authorize(executionContext(), 'mock.probe');
    expect(decision.allowed).toBe(true);
    expect(decision.policyVersion).toBe('test-1');
  });

  it('denies unknown tools and servers of other organizations', () => {
    expect(engineWith({}).authorize(executionContext(), 'mock.nope')).toMatchObject({
      allowed: false,
      reasonCode: 'TOOL_NOT_APPROVED',
    });
    expect(reasonOf(engineWith({}), executionContext({ organizationId: OTHER_ORG_ID }))).toBe(
      'ORGANIZATION_MISMATCH',
    );
  });

  it.each([
    ['SERVER_NOT_APPROVED', engineWith({}, 'DISABLED'), executionContext()],
    ['TOOL_DISABLED', engineWith({ enabled: false }), executionContext()],
    ['AGENT_NOT_ALLOWED', engineWith({}), executionContext({ agentId: 'knowledge' })],
    [
      'MISSING_PERMISSION',
      engineWith({}),
      executionContext({ actorPermissions: ['project.read'] }),
    ],
    [
      'ENVIRONMENT_NOT_ALLOWED',
      engineWith({ allowedEnvironments: ['staging'] }),
      executionContext(),
    ],
    [
      'ENVIRONMENT_NOT_ALLOWED',
      engineWith({ allowedEnvironments: ['staging'] }),
      executionContext({ environment: 'production' }),
    ],
    ['RISK_BLOCKED', engineWith({ riskLevel: 'CRITICAL' }), executionContext()],
    ['OPERATION_NOT_ALLOWED', engineWith({ operationType: 'WRITE' }), executionContext()],
    ['APPROVAL_UNAVAILABLE', engineWith({ riskLevel: 'HIGH' }), executionContext()],
    ['APPROVAL_UNAVAILABLE', engineWith({ requiresApproval: true }), executionContext()],
    ['SCOPED_POLICY_REQUIRED', engineWith({ riskLevel: 'MEDIUM' }), executionContext()],
  ])('denies with %s', (reason, engine, context) => {
    expect(reasonOf(engine, context)).toBe(reason);
  });

  it('allows MEDIUM risk only with an explicit scoped policy and the right environment', () => {
    const engine = engineWith({
      riskLevel: 'MEDIUM',
      scopedPolicy: true,
      allowedEnvironments: ['staging'],
    });
    expect(reasonOf(engine, executionContext({ environment: 'staging' }))).toBe('ALLOWED');
  });

  it('offers an agent only the tools it could execute', () => {
    const engine = new ToolAuthorizationEngine(new McpRegistry(mockRegistryConfig(), HOSTS));
    const names = engine.listAuthorizedTools(executionContext()).map(({ tool }) => tool.name);
    expect(names).toContain('mock.get_build_status');
    expect(names).not.toContain('mock.delete_resource');
    expect(engine.listAuthorizedTools(executionContext({ agentId: 'knowledge' }))).toHaveLength(0);
    expect(
      engine.listAuthorizedTools(executionContext({ organizationId: OTHER_ORG_ID })),
    ).toHaveLength(0);
  });
});
