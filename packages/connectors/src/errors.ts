/**
 * Failure categories shared by every connector. Callers map them to integration
 * status (ERROR, DEGRADED…) and user-facing messages; provider details stay internal.
 */
export type ConnectorErrorKind =
  | 'configuration'
  | 'authentication'
  | 'authorization'
  | 'not_found'
  | 'rate_limited'
  | 'timeout'
  | 'unavailable'
  | 'invalid_request'
  | 'invalid_response'
  | 'too_large'
  | 'forbidden_path'
  | 'cancelled';

const RETRYABLE: ReadonlySet<ConnectorErrorKind> = new Set([
  'rate_limited',
  'timeout',
  'unavailable',
]);

export interface ConnectorErrorOptions {
  /** HTTP status from the provider, when there was a response. */
  readonly status?: number;
  /** Earliest moment a retry makes sense (rate limits). */
  readonly retryAfterMs?: number;
  readonly cause?: unknown;
}

/**
 * Typed connector failure. Messages must never contain credentials, response
 * bodies or file contents: they may reach logs and audit metadata.
 */
export class ConnectorError extends Error {
  override readonly name = 'ConnectorError';
  readonly status?: number;
  readonly retryAfterMs?: number;

  constructor(
    readonly kind: ConnectorErrorKind,
    message: string,
    options: ConnectorErrorOptions = {},
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    if (options.status !== undefined) this.status = options.status;
    if (options.retryAfterMs !== undefined) this.retryAfterMs = options.retryAfterMs;
  }

  get retryable(): boolean {
    return RETRYABLE.has(this.kind);
  }
}

export function isConnectorError(error: unknown): error is ConnectorError {
  return error instanceof ConnectorError;
}
