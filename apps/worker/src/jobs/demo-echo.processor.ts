import { type DemoEchoJobResult, demoEchoJobPayloadSchema } from '@eah/contracts';

export class InvalidJobPayloadError extends Error {
  constructor(jobName: string) {
    super(`Invalid payload for job ${jobName}`);
    this.name = 'InvalidJobPayloadError';
  }
}

/**
 * Demonstration job (docs/ROADMAP.md Epic 08). Validates its untrusted payload and
 * returns a deterministic result; it has no side effects, so retries are idempotent.
 */
export function processDemoEcho(data: unknown, now: Date = new Date()): DemoEchoJobResult {
  const payload = demoEchoJobPayloadSchema.safeParse(data);
  if (!payload.success) {
    throw new InvalidJobPayloadError('demo.echo');
  }
  return { echoed: payload.data.message, processedAt: now.toISOString() };
}

/** Extracts the correlation ID for logging without trusting the rest of the payload. */
export function correlationIdOf(data: unknown): string | undefined {
  const parsed = demoEchoJobPayloadSchema.pick({ correlationId: true }).safeParse(data);
  return parsed.success ? parsed.data.correlationId : undefined;
}
