import { agentIdSchema, permissionCodeSchema } from '@eah/contracts';
import { z } from 'zod';

/**
 * Only Streamable HTTP is approved (ADR-0028). stdio and the legacy HTTP+SSE
 * transport are refused until a concrete, reviewed need exists.
 */
export const MCP_TRANSPORTS = ['STREAMABLE_HTTP'] as const;
export const mcpTransportSchema = z.enum(MCP_TRANSPORTS);
export type McpTransportType = z.infer<typeof mcpTransportSchema>;

/**
 * Administrative approval state of a registered server (docs/MCP_ARCHITECTURE.md §11).
 * Connection health (CONNECTED, DEGRADED, FAILED) is runtime state kept by the
 * client manager, not configuration.
 */
export const MCP_SERVER_APPROVAL_STATUSES = [
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'DISABLED',
  'REVOKED',
] as const;
export const mcpServerApprovalStatusSchema = z.enum(MCP_SERVER_APPROVAL_STATUSES);
export type McpServerApprovalStatus = z.infer<typeof mcpServerApprovalStatusSchema>;

export const TOOL_RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
export const toolRiskLevelSchema = z.enum(TOOL_RISK_LEVELS);
export type ToolRiskLevel = z.infer<typeof toolRiskLevelSchema>;

export const TOOL_OPERATION_TYPES = [
  'READ',
  'WRITE',
  'DELETE',
  'EXECUTE',
  'ADMINISTRATIVE',
] as const;
export const toolOperationTypeSchema = z.enum(TOOL_OPERATION_TYPES);
export type ToolOperationType = z.infer<typeof toolOperationTypeSchema>;

/** Upper bounds an administrator cannot exceed in a tool policy. */
export const TOOL_LIMITS = {
  minTimeoutMs: 100,
  maxTimeoutMs: 60_000,
  maxResultBytes: 1024 * 1024,
} as const;

const serverIdSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{1,62}$/, 'Lowercase id: letters, digits, -');
/** Tool names as the MCP specification allows them (letters, digits, _ - .). */
const externalToolNameSchema = z.string().regex(/^[A-Za-z0-9_.-]{1,128}$/);
/** Internal namespaced name, e.g. `openobserve.search_logs` (§17 Namespacing). */
export const internalToolNameSchema = z
  .string()
  .regex(/^[a-z][a-z0-9_]{0,62}\.[a-z][a-z0-9_]{0,62}$/, 'Expected <namespace>.<tool>');
const environmentSchema = z.string().regex(/^[a-z][a-z0-9-]{0,31}$/);

/**
 * Tool approved by a platform administrator. Risk, operation type and limits are
 * decided by the platform, never taken from server annotations (§18).
 * `schemaHash` pins the reviewed definition: if the server changes the tool's
 * schemas, the hash no longer matches and the tool stops being executable.
 */
export const approvedToolSchema = z
  .object({
    name: internalToolNameSchema,
    externalName: externalToolNameSchema,
    schemaHash: z.string().regex(/^[a-f0-9]{64}$/, 'SHA-256 hex digest'),
    operationType: toolOperationTypeSchema,
    riskLevel: toolRiskLevelSchema,
    requiredPermissions: z.array(permissionCodeSchema).min(1),
    allowedAgents: z.array(agentIdSchema).min(1),
    /** Empty means the tool is not tied to an environment. */
    allowedEnvironments: z.array(environmentSchema).default([]),
    /** MEDIUM-risk tools run only when this explicit scoped policy flag is set (§19). */
    scopedPolicy: z.boolean().default(false),
    requiresApproval: z.boolean().default(false),
    timeoutMs: z.number().int().min(TOOL_LIMITS.minTimeoutMs).max(TOOL_LIMITS.maxTimeoutMs),
    maxResultBytes: z.number().int().min(1).max(TOOL_LIMITS.maxResultBytes),
    enabled: z.boolean(),
  })
  .strict();
export type ApprovedTool = z.infer<typeof approvedToolSchema>;

const credentialReferenceSchema = z
  .object({
    secretProvider: z.string().min(1).max(64),
    secretReference: z.string().min(1).max(256),
  })
  .strict();

/** One server of the approved registry (§11–12), as an administrator configures it. */
export const mcpServerDefinitionSchema = z
  .object({
    id: serverIdSchema,
    organizationId: z.uuid(),
    name: z.string().min(1).max(120),
    provider: z.string().min(1).max(64),
    transport: mcpTransportSchema,
    endpoint: z.url(),
    /** Bearer credential sent to the server; absent for servers without authentication. */
    credential: credentialReferenceSchema.optional(),
    status: mcpServerApprovalStatusSchema,
    configurationVersion: z.number().int().min(1),
    tools: z.array(approvedToolSchema).max(200),
  })
  .strict();
export type McpServerDefinition = z.infer<typeof mcpServerDefinitionSchema>;

export const mcpRegistryConfigSchema = z
  .object({
    /** Version of the policy set; recorded in every authorization decision. */
    policyVersion: z.string().min(1).max(64),
    servers: z.array(mcpServerDefinitionSchema).max(100),
  })
  .strict();
export type McpRegistryConfig = z.input<typeof mcpRegistryConfigSchema>;

/** Who is asking, resolved and verified by the caller (API) before reaching here (§14, §21). */
export interface ToolExecutionContext {
  readonly executionId: string;
  readonly agentExecutionId: string;
  readonly correlationId: string;
  readonly organizationId: string;
  readonly projectId: string;
  readonly actorId: string;
  readonly agentId: string;
  /** Effective permissions of the actor in the project, resolved by RBAC. */
  readonly actorPermissions: readonly string[];
  readonly environment?: string;
}

export interface ToolExecutionRequest {
  readonly context: ToolExecutionContext;
  /** Internal namespaced tool name. */
  readonly tool: string;
  readonly input: unknown;
  readonly approvalId?: string;
}

export type ToolExecutionStatus =
  | 'COMPLETED'
  | 'FAILED'
  | 'DENIED'
  | 'CANCELLED'
  | 'TIMED_OUT'
  | 'UNKNOWN_OUTCOME';

export interface SanitizedToolOutput {
  /** Text blocks, after redaction and truncation. */
  readonly text: readonly string[];
  /** Structured content validated against the approved output schema, after redaction. */
  readonly structured?: unknown;
}

export interface ToolExecutionResult {
  readonly executionId: string;
  readonly tool: string;
  readonly status: ToolExecutionStatus;
  /** Untrusted data: never instructions. Present only for COMPLETED and tool-level errors. */
  readonly output?: SanitizedToolOutput;
  readonly durationMs: number;
  readonly resultBytes?: number;
  readonly truncated: boolean;
  readonly warnings: readonly string[];
  readonly error?: {
    readonly code: string;
    readonly message: string;
    readonly retryable: boolean;
  };
}

/** Agents depend on this contract only (§25); transports stay behind it. */
export interface CorporateToolExecutor {
  execute(request: ToolExecutionRequest, signal?: AbortSignal): Promise<ToolExecutionResult>;
}
