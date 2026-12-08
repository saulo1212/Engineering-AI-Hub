import type { ToolExecutionContext } from './contracts.js';
import type { McpRegistry, ResolvedTool } from './registry.js';

export type ToolDenialReason =
  | 'TOOL_NOT_APPROVED'
  | 'SERVER_NOT_APPROVED'
  | 'TOOL_DISABLED'
  | 'ORGANIZATION_MISMATCH'
  | 'AGENT_NOT_ALLOWED'
  | 'MISSING_PERMISSION'
  | 'ENVIRONMENT_NOT_ALLOWED'
  | 'RISK_BLOCKED'
  | 'SCOPED_POLICY_REQUIRED'
  | 'OPERATION_NOT_ALLOWED'
  | 'APPROVAL_UNAVAILABLE';

export type ToolAuthorizationDecision =
  | {
      readonly allowed: true;
      readonly policyVersion: string;
      readonly resolved: ResolvedTool;
    }
  | {
      readonly allowed: false;
      readonly policyVersion: string;
      readonly reasonCode: ToolDenialReason;
    };

/**
 * Deterministic tool authorization (§19–21), evaluated in code before any request
 * leaves the platform; the model cannot influence it. Checks run in a fixed order
 * and the first failure denies.
 *
 * Phase 02 policy: only READ operations run. There is no Human Approval Manager
 * yet, so anything that would need approval (WRITE and above, HIGH risk, tools
 * flagged `requiresApproval`) is denied with `APPROVAL_UNAVAILABLE`; CRITICAL is
 * always blocked.
 */
export class ToolAuthorizationEngine {
  constructor(private readonly registry: McpRegistry) {}

  /**
   * Tools the agent may be offered in this context: exactly those `authorize`
   * would allow. Agents never receive the full catalog or tools that would be denied.
   */
  listAuthorizedTools(context: ToolExecutionContext): readonly ResolvedTool[] {
    return this.registry
      .listTools()
      .filter(({ tool }) => this.authorize(context, tool.name).allowed);
  }

  authorize(context: ToolExecutionContext, toolName: string): ToolAuthorizationDecision {
    const policyVersion = this.registry.policyVersion;
    const deny = (reasonCode: ToolDenialReason): ToolAuthorizationDecision => ({
      allowed: false,
      policyVersion,
      reasonCode,
    });

    const resolved = this.registry.findTool(toolName);
    if (!resolved) return deny('TOOL_NOT_APPROVED');
    const { server, tool } = resolved;

    if (server.organizationId !== context.organizationId) return deny('ORGANIZATION_MISMATCH');
    if (server.status !== 'APPROVED') return deny('SERVER_NOT_APPROVED');
    if (!tool.enabled) return deny('TOOL_DISABLED');
    if (!(tool.allowedAgents as readonly string[]).includes(context.agentId)) {
      return deny('AGENT_NOT_ALLOWED');
    }
    const permissions = new Set(context.actorPermissions);
    if (!tool.requiredPermissions.every((permission) => permissions.has(permission))) {
      return deny('MISSING_PERMISSION');
    }
    if (
      tool.allowedEnvironments.length > 0 &&
      (context.environment === undefined || !tool.allowedEnvironments.includes(context.environment))
    ) {
      return deny('ENVIRONMENT_NOT_ALLOWED');
    }
    if (tool.riskLevel === 'CRITICAL') return deny('RISK_BLOCKED');
    if (tool.operationType !== 'READ') return deny('OPERATION_NOT_ALLOWED');
    if (tool.riskLevel === 'HIGH' || tool.requiresApproval) return deny('APPROVAL_UNAVAILABLE');
    if (tool.riskLevel === 'MEDIUM' && !tool.scopedPolicy) return deny('SCOPED_POLICY_REQUIRED');

    return { allowed: true, policyVersion, resolved };
  }
}
