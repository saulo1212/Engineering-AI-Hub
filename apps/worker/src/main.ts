import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv, workerEnvSchema } from '@eah/config';
import { QUEUE_NAMES } from '@eah/contracts';
import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { correlationIdOf } from './jobs/demo-echo.processor.js';
import { createJobHandler } from './jobs/job-handler.js';
import { createLogger } from './logger.js';
import { createGracefulShutdown } from './shutdown.js';

function loadLocalEnvFile(): void {
  if (process.env.NODE_ENV === 'production') {
    return;
  }
  const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

loadLocalEnvFile();
const env = parseEnv(workerEnvSchema, process.env);
const logger = createLogger(env);

// BullMQ workers require `maxRetriesPerRequest: null` on their blocking connection.
const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
connection.on('error', (error: Error) => logger.warn({ err: error }, 'Redis connection error'));

const worker = new Worker(QUEUE_NAMES.system, createJobHandler(logger), {
  connection,
  concurrency: env.WORKER_CONCURRENCY,
});

worker.on('ready', () =>
  logger.info({ queue: QUEUE_NAMES.system, concurrency: env.WORKER_CONCURRENCY }, 'Worker ready'),
);
worker.on('failed', (job, error) => {
  logger.error(
    { jobId: job?.id, jobName: job?.name, correlationId: correlationIdOf(job?.data), err: error },
    'Job failed',
  );
});
worker.on('error', (error) => logger.error({ err: error }, 'Worker error'));

const shutdown = createGracefulShutdown({
  worker,
  connection,
  logger,
  timeoutMs: env.WORKER_SHUTDOWN_TIMEOUT_MS,
  exit: (code) => process.exit(code),
});

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
