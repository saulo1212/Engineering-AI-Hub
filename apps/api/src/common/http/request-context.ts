import type { Request } from 'express';

export interface Principal {
  readonly userId: string;
  readonly sessionId: string;
}

/**
 * Express request enriched by pino-http (`id`, the correlation ID) and by the
 * authentication guard (`principal`).
 */
export interface AppRequest extends Request {
  principal?: Principal;
}

export function getCorrelationId(request: Request): string {
  return typeof request.id === 'string' ? request.id : 'unknown';
}
