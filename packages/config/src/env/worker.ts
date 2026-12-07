import { z } from 'zod';
import {
  hostListSchema,
  logLevelSchema,
  nodeEnvSchema,
  postgresUrlSchema,
  redisUrlSchema,
} from './common.js';

const MAX_WORKER_CONCURRENCY = 32;

export const workerEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  LOG_LEVEL: logLevelSchema,
  REDIS_URL: redisUrlSchema,
  /** Synchronization jobs persist their state in PostgreSQL (ADR-0027). */
  DATABASE_URL: postgresUrlSchema,
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(MAX_WORKER_CONCURRENCY).default(2),
  WORKER_SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(15_000),
  /** Same SSRF allowlist as the API (ADR-0025): sync jobs only call these hosts. */
  INTEGRATION_ALLOWED_HOSTS: hostListSchema.default(['api.github.com']),
});

export type WorkerEnv = z.output<typeof workerEnvSchema>;
