import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv, workerEnvSchema } from '@eah/config';
import { ConnectorRegistry, EnvCredentialResolver } from '@eah/connectors';
import { QUEUE_NAMES } from '@eah/contracts';
import { createPrismaClient } from '@eah/database';
import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { correlationIdOf } from './jobs/demo-echo.processor.js';
import { createJobHandler } from './jobs/job-handler.js';
import { createLogger } from './logger.js';
import { createGracefulShutdown } from './shutdown.js';
import { PrismaSyncStore } from './sync/prisma-sync-store.js';
import { createSyncJobHandler } from './sync/sync-job-handler.js';
import { IntegrationSyncProcessor } from './sync/sync-processor.js';

/** Sync jobs run one repository at a time; a small pool is enough. */
const WORKER_DATABASE_MAX_CONNECTIONS = 5;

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

// Connections are opened lazily; the credential is resolved per job from its reference.
const prisma = createPrismaClient({
  connectionString: env.DATABASE_URL,
  maxConnections: WORKER_DATABASE_MAX_CONNECTIONS,
});
const connectors = new ConnectorRegistry({
  resolvers: [new EnvCredentialResolver(process.env)],
  allowedHosts: env.INTEGRATION_ALLOWED_HOSTS,
});
const syncProcessor = new IntegrationSyncProcessor({
  store: new PrismaSyncStore(prisma),
  createConnector: (target) => connectors.create(target),
  logger,
});

const workers = [
  new Worker(QUEUE_NAMES.system, createJobHandler(logger), {
    connection,
    concurrency: env.WORKER_CONCURRENCY,
  }),
  new Worker(QUEUE_NAMES.integrationSync, createSyncJobHandler(syncProcessor, logger), {
    connection,
    concurrency: env.WORKER_CONCURRENCY,
  }),
];

for (const worker of workers) {
  worker.on('ready', () =>
    logger.info({ queue: worker.name, concurrency: env.WORKER_CONCURRENCY }, 'Worker ready'),
  );
  worker.on('failed', (job, error) => {
    logger.error(
      { jobId: job?.id, jobName: job?.name, correlationId: correlationIdOf(job?.data), err: error },
      'Job failed',
    );
  });
  worker.on('error', (error) => logger.error({ err: error }, 'Worker error'));
}

const shutdown = createGracefulShutdown({
  worker: {
    close: async () => {
      await Promise.all(workers.map((worker) => worker.close()));
    },
  },
  connection: {
    quit: async () => {
      await connection.quit();
      await prisma.$disconnect();
    },
  },
  logger,
  timeoutMs: env.WORKER_SHUTDOWN_TIMEOUT_MS,
  exit: (code) => process.exit(code),
});

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
