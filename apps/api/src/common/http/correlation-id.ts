import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { CORRELATION_ID_HEADER, isValidCorrelationId } from '@eah/contracts';

/**
 * Reuses a client-supplied correlation ID only when it is safe and bounded;
 * otherwise generates a new one. The value is echoed in the response header.
 */
export function resolveCorrelationId(request: IncomingMessage, response: ServerResponse): string {
  const header = request.headers[CORRELATION_ID_HEADER];
  const candidate = Array.isArray(header) ? header[0] : header;
  const correlationId = isValidCorrelationId(candidate) ? candidate : randomUUID();
  response.setHeader(CORRELATION_ID_HEADER, correlationId);
  return correlationId;
}
