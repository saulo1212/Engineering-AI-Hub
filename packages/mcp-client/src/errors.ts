/**
 * Failure categories of the MCP governance layer. Callers map them to execution
 * statuses and user-facing messages; server-provided text never goes into them.
 */
export type McpErrorKind =
  | 'configuration'
  | 'server_not_approved'
  | 'tool_not_approved'
  | 'schema_changed'
  | 'invalid_schema'
  | 'invalid_input'
  | 'invalid_output'
  | 'denied'
  | 'authentication'
  | 'timeout'
  | 'too_large'
  | 'forbidden_destination'
  | 'unavailable'
  | 'protocol'
  | 'audit_unavailable'
  | 'cancelled';

const RETRYABLE: ReadonlySet<McpErrorKind> = new Set(['timeout', 'unavailable']);

/**
 * Typed MCP failure. Messages must never contain credentials, tool arguments or
 * tool output: they may reach logs and audit metadata.
 */
export class McpError extends Error {
  override readonly name = 'McpError';

  constructor(
    readonly kind: McpErrorKind,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
  }

  get retryable(): boolean {
    return RETRYABLE.has(this.kind);
  }
}

export function isMcpError(error: unknown): error is McpError {
  return error instanceof McpError;
}
