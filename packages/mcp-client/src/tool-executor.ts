import { createHash } from 'node:crypto';
import {
  type CallToolResult,
  ProtocolError,
  SdkError,
  SdkErrorCode,
} from '@modelcontextprotocol/client';
import type { McpAuditSink } from './audit.js';
import { findMcpError, type McpClientManager, type McpSession } from './client-manager.js';
import type {
  CorporateToolExecutor,
  ToolExecutionRequest,
  ToolExecutionResult,
  ToolExecutionStatus,
} from './contracts.js';
import { McpError, type McpErrorKind } from './errors.js';
import { canonicalJson } from './json-schema.js';
import { sanitizeToolResult } from './result-sanitizer.js';
import type { ToolAuthorizationEngine } from './tool-authorization.js';
import type { McpToolDiscovery } from './tool-discovery.js';

export interface McpToolExecutorOptions {
  readonly authorization: ToolAuthorizationEngine;
  readonly discovery: McpToolDiscovery;
  readonly clients: McpClientManager;
  readonly audit: McpAuditSink;
  readonly now?: () => number;
}

interface Failure {
  readonly status: ToolExecutionStatus;
  readonly code: string;
  readonly message: string;
  readonly retryable: boolean;
}

/** User-safe messages per failure; server text never reaches them. */
const FAILURES: Record<McpErrorKind, Failure> = {
  configuration: fail('FAILED', 'CONFIGURATION_ERROR', 'The tool is misconfigured.'),
  server_not_approved: fail('DENIED', 'SERVER_NOT_APPROVED', 'The tool server is not approved.'),
  tool_not_approved: fail('DENIED', 'TOOL_NOT_APPROVED', 'The tool is not approved.'),
  schema_changed: fail('DENIED', 'SCHEMA_CHANGED', 'The tool definition changed and needs review.'),
  invalid_schema: fail('DENIED', 'INVALID_SCHEMA', 'The tool definition is not supported.'),
  invalid_input: fail('FAILED', 'INVALID_INPUT', 'The tool input is invalid.'),
  invalid_output: fail('FAILED', 'INVALID_OUTPUT', 'The tool returned an invalid result.'),
  denied: fail('DENIED', 'DENIED', 'The tool execution is not authorized.'),
  authentication: fail(
    'FAILED',
    'AUTHENTICATION_FAILED',
    'The tool server rejected the credential.',
  ),
  timeout: fail('TIMED_OUT', 'TIMEOUT', 'The tool did not answer in time.', true),
  too_large: fail('FAILED', 'RESULT_TOO_LARGE', 'The tool result exceeds the size limit.'),
  forbidden_destination: fail('FAILED', 'FORBIDDEN_DESTINATION', 'The tool server is misbehaving.'),
  unavailable: fail('FAILED', 'UNAVAILABLE', 'The tool server is unavailable.', true),
  protocol: fail('FAILED', 'PROTOCOL_ERROR', 'The tool server returned an invalid response.'),
  audit_unavailable: fail('FAILED', 'AUDIT_UNAVAILABLE', 'The execution could not be audited.'),
  cancelled: fail('CANCELLED', 'CANCELLED', 'The tool execution was cancelled.'),
};

function fail(
  status: ToolExecutionStatus,
  code: string,
  message: string,
  retryable = false,
): Failure {
  return { status, code, message, retryable };
}

/**
 * MCP tool execution engine (§23). Every call goes through, in order:
 * authorization → approved snapshot (schema pin) → input validation → audit of
 * the start (fail-closed) → bounded call → sanitization → audit of the outcome.
 * Agents never reach the SDK client directly.
 */
export class McpToolExecutor implements CorporateToolExecutor {
  private readonly now: () => number;

  constructor(private readonly options: McpToolExecutorOptions) {
    this.now = options.now ?? Date.now;
  }

  async execute(request: ToolExecutionRequest, signal?: AbortSignal): Promise<ToolExecutionResult> {
    const startedAt = this.now();
    const { context } = request;
    const decision = this.options.authorization.authorize(context, request.tool);
    const policyVersion = decision.policyVersion;

    const finish = async (
      result: Omit<ToolExecutionResult, 'executionId' | 'tool' | 'durationMs'>,
      details: { serverId?: string; reasonCode?: string },
    ): Promise<ToolExecutionResult> => {
      const durationMs = Math.max(0, this.now() - startedAt);
      const complete: ToolExecutionResult = {
        executionId: context.executionId,
        tool: request.tool,
        durationMs,
        ...result,
      };
      try {
        await this.options.audit.record({
          type: 'mcp.tool.execution.finished',
          executionId: context.executionId,
          agentExecutionId: context.agentExecutionId,
          correlationId: context.correlationId,
          organizationId: context.organizationId,
          projectId: context.projectId,
          actorId: context.actorId,
          agentId: context.agentId,
          tool: request.tool,
          ...(details.serverId ? { serverId: details.serverId } : {}),
          policyVersion,
          status: complete.status,
          ...(details.reasonCode ? { reasonCode: details.reasonCode } : {}),
          durationMs,
          ...(complete.resultBytes === undefined ? {} : { resultBytes: complete.resultBytes }),
          truncated: complete.truncated,
          occurredAt: new Date(this.now()).toISOString(),
        });
        return complete;
      } catch {
        // The call already happened: return its result, flagged, rather than lose it.
        return { ...complete, warnings: [...complete.warnings, 'AUDIT_OUTCOME_NOT_RECORDED'] };
      }
    };
    const failWith = (failure: Failure, details: { serverId?: string; reasonCode?: string }) =>
      finish(
        {
          status: failure.status,
          truncated: false,
          warnings: [],
          error: { code: failure.code, message: failure.message, retryable: failure.retryable },
        },
        { ...details, reasonCode: details.reasonCode ?? failure.code },
      );

    if (!decision.allowed) {
      return failWith({ ...FAILURES.denied, code: decision.reasonCode }, {});
    }
    const { server, tool } = decision.resolved;
    const serverId = server.id;
    let session: McpSession | undefined;

    try {
      if (signal?.aborted) throw new McpError('cancelled', 'Cancelled before execution.');

      const snapshot = await this.options.discovery.getApprovedSnapshot(
        context.organizationId,
        serverId,
        tool.externalName,
      );
      const validation = snapshot.validateInput(request.input);
      if (!validation.valid) throw new McpError('invalid_input', 'Tool input failed validation.');
      const input = request.input as Record<string, unknown>;

      try {
        await this.options.audit.record({
          type: 'mcp.tool.execution.started',
          executionId: context.executionId,
          agentExecutionId: context.agentExecutionId,
          correlationId: context.correlationId,
          organizationId: context.organizationId,
          projectId: context.projectId,
          actorId: context.actorId,
          agentId: context.agentId,
          tool: request.tool,
          serverId,
          policyVersion,
          inputSha256: createHash('sha256').update(canonicalJson(input)).digest('hex'),
          occurredAt: new Date(this.now()).toISOString(),
        });
      } catch (cause) {
        throw new McpError('audit_unavailable', 'Tool execution start could not be audited.', {
          cause,
        });
      }

      session = await this.options.clients.getSession(context.organizationId, serverId);
      session.takeLimitViolation();
      const raw = (await session.client.callTool(
        { name: tool.externalName, arguments: input },
        {
          timeout: tool.timeoutMs,
          maxTotalTimeout: tool.timeoutMs,
          toolDefinition: snapshot.definition,
          ...(signal ? { signal } : {}),
        },
      )) as CallToolResult;

      const sanitized = sanitizeToolResult(raw, tool.maxResultBytes);
      if (sanitized.oversized)
        throw new McpError('too_large', 'Structured result exceeds the limit.');

      if (raw.isError === true) {
        return finish(
          {
            status: 'FAILED',
            output: sanitized.output,
            resultBytes: sanitized.resultBytes,
            truncated: sanitized.truncated,
            warnings: sanitized.warnings,
            error: { code: 'TOOL_ERROR', message: 'The tool reported an error.', retryable: false },
          },
          { serverId, reasonCode: 'TOOL_ERROR' },
        );
      }
      return finish(
        {
          status: 'COMPLETED',
          output: sanitized.output,
          resultBytes: sanitized.resultBytes,
          truncated: sanitized.truncated,
          warnings: sanitized.warnings,
        },
        { serverId },
      );
    } catch (error) {
      // An oversized SSE answer surfaces as a timeout or closed stream; report the real cause.
      const kind = session?.takeLimitViolation() ? 'too_large' : classify(error, signal);
      if (kind === 'unavailable' || kind === 'authentication' || kind === 'protocol') {
        // Drop the pooled session: the next call reconnects instead of reusing a broken one.
        await this.options.clients.close(context.organizationId, serverId);
      }
      return failWith(FAILURES[kind], { serverId });
    }
  }
}

function classify(error: unknown, signal: AbortSignal | undefined): McpErrorKind {
  const own = findMcpError(error);
  if (own) return own.kind;
  if (signal?.aborted) return 'cancelled';
  if (error instanceof SdkError) {
    switch (error.code) {
      case SdkErrorCode.RequestTimeout:
        return 'timeout';
      case SdkErrorCode.InvalidResult:
        return 'invalid_output';
      case SdkErrorCode.ConnectionClosed:
      case SdkErrorCode.NotConnected:
      case SdkErrorCode.SendFailed:
        return 'unavailable';
      default:
        return 'protocol';
    }
  }
  if (error instanceof ProtocolError) {
    // JSON-RPC -32602: the server rejected the arguments despite our validation.
    return error.code === -32602 ? 'invalid_input' : 'protocol';
  }
  if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
  return 'unavailable';
}
