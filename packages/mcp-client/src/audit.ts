import type { ToolExecutionStatus } from './contracts.js';

/**
 * Audit records of the MCP layer (§23 steps 15, docs/SECURITY.md). They carry
 * identifiers, decisions, sizes and an input hash, never tool arguments or
 * output: those may contain project code or personal data.
 */
export type McpAuditEvent =
  | {
      readonly type: 'mcp.tool.execution.started';
      readonly executionId: string;
      readonly agentExecutionId: string;
      readonly correlationId: string;
      readonly organizationId: string;
      readonly projectId: string;
      readonly actorId: string;
      readonly agentId: string;
      readonly tool: string;
      readonly serverId: string;
      readonly policyVersion: string;
      readonly inputSha256: string;
      readonly occurredAt: string;
    }
  | {
      readonly type: 'mcp.tool.execution.finished';
      readonly executionId: string;
      readonly agentExecutionId: string;
      readonly correlationId: string;
      readonly organizationId: string;
      readonly projectId: string;
      readonly actorId: string;
      readonly agentId: string;
      readonly tool: string;
      readonly serverId?: string;
      readonly policyVersion: string;
      readonly status: ToolExecutionStatus;
      readonly reasonCode?: string;
      readonly durationMs: number;
      readonly resultBytes?: number;
      readonly truncated: boolean;
      readonly occurredAt: string;
    }
  | {
      readonly type: 'mcp.tools.discovered';
      readonly serverId: string;
      readonly organizationId: string;
      readonly protocolVersion?: string;
      readonly approved: number;
      readonly pendingReview: number;
      readonly schemaChanged: number;
      readonly invalid: number;
      readonly missing: number;
      readonly occurredAt: string;
    };

/**
 * Port to the platform audit log. The API adapter writes to `audit_events`.
 * `record` must reject when the event could not be persisted: the executor
 * refuses to call a tool whose start was not recorded (fail-closed, ADR-0024).
 */
export interface McpAuditSink {
  record(event: McpAuditEvent): Promise<void>;
}

/** In-memory sink for tests and local tooling. */
export class InMemoryMcpAuditSink implements McpAuditSink {
  readonly events: McpAuditEvent[] = [];

  async record(event: McpAuditEvent): Promise<void> {
    this.events.push(event);
  }
}
