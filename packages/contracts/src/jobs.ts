import { z } from 'zod';
import { uuidSchema } from './common.js';

export const QUEUE_NAMES = {
  system: 'system',
  /** Integration discovery and synchronization (docs/DATA_MODEL.md §31). */
  integrationSync: 'integration-sync',
} as const;

export const JOB_NAMES = {
  demoEcho: 'demo.echo',
  integrationSync: 'integration.sync',
} as const;

/** Every job carries the identity and correlation context it was created with. */
export const jobContextSchema = z.object({
  correlationId: z.string().min(8).max(128),
  requestedByUserId: uuidSchema,
});

export const demoEchoJobPayloadSchema = jobContextSchema.extend({
  message: z.string().trim().min(1).max(500),
});
export type DemoEchoJobPayload = z.infer<typeof demoEchoJobPayloadSchema>;

export const demoEchoJobResultSchema = z.object({
  echoed: z.string(),
  processedAt: z.iso.datetime({ offset: true }),
});
export type DemoEchoJobResult = z.infer<typeof demoEchoJobResultSchema>;

export const createDemoJobRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
});

export const jobStateSchema = z.enum([
  'waiting',
  'active',
  'completed',
  'failed',
  'delayed',
  'unknown',
]);

export const demoJobStatusResponseSchema = z.object({
  jobId: z.string(),
  state: jobStateSchema,
  attemptsMade: z.number().int().nonnegative(),
  result: demoEchoJobResultSchema.nullable(),
  failedReason: z.string().nullable(),
});
export type DemoJobStatusResponse = z.infer<typeof demoJobStatusResponseSchema>;

/**
 * Synchronization job. The payload only points to the persisted sync run: the worker
 * reloads and revalidates everything else (credentials never travel in jobs).
 */
export const integrationSyncJobPayloadSchema = jobContextSchema.extend({
  syncRunId: uuidSchema,
  organizationId: uuidSchema,
  projectId: uuidSchema,
  integrationId: uuidSchema,
});
export type IntegrationSyncJobPayload = z.infer<typeof integrationSyncJobPayloadSchema>;

/** Default retry policy for background jobs: bounded attempts with exponential backoff. */
export const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 1000 },
  removeOnComplete: { age: 24 * 3600, count: 1000 },
  removeOnFail: { age: 7 * 24 * 3600 },
} as const;

/** Sync jobs call rate-limited providers: fewer, slower retries. The job id is the run id. */
export const INTEGRATION_SYNC_JOB_OPTIONS = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 15_000 },
  removeOnComplete: { age: 24 * 3600, count: 1000 },
  removeOnFail: { age: 7 * 24 * 3600 },
} as const;
