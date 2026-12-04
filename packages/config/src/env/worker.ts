import { z } from 'zod';
import { logLevelSchema, nodeEnvSchema, redisUrlSchema } from './common.js';

const MAX_WORKER_CONCURRENCY = 32;

export const workerEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  LOG_LEVEL: logLevelSchema,
  REDIS_URL: redisUrlSchema,
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(MAX_WORKER_CONCURRENCY).default(2),
  WORKER_SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(15_000),
});

export type WorkerEnv = z.output<typeof workerEnvSchema>;
