import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module.js';
import { AuditSink } from '../../src/audit/audit.service.js';
import { IdentityRepository } from '../../src/auth/identity.repository.js';
import { SessionStore } from '../../src/auth/session.store.js';
import { AccessRepository } from '../../src/authorization/access.repository.js';
import { configureApp } from '../../src/bootstrap/configure-app.js';
import { loadAppConfig } from '../../src/config/app-config.js';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { IntegrationSyncQueue } from '../../src/infrastructure/queue/integration-sync-queue.js';
import { SystemQueue } from '../../src/infrastructure/queue/system-queue.js';
import { RedisService } from '../../src/infrastructure/redis/redis.service.js';
import { ConnectionRepository } from '../../src/integrations/connections/connection.repository.js';
import { ConnectorFactory } from '../../src/integrations/connections/connector-factory.js';
import { SyncRepository } from '../../src/integrations/sync/sync.repository.js';
import {
  FakeConnectorFactory,
  InMemoryAccessRepository,
  InMemoryConnectionRepository,
  InMemoryIdentityRepository,
  InMemorySessionStore,
  RecordingAuditSink,
} from './fakes.js';
import { InMemorySyncRepository, RecordingSyncQueue } from './sync-fakes.js';

export const WEB_ORIGIN = 'http://localhost:3000';

export interface FakeQueueJob {
  id: string;
  name: string;
  data: { requestedByUserId: string };
}

export interface TestApp {
  readonly app: NestExpressApplication;
  readonly audit: RecordingAuditSink;
  readonly sessions: InMemorySessionStore;
  readonly jobs: FakeQueueJob[];
  readonly connections: InMemoryConnectionRepository;
  readonly connectors: FakeConnectorFactory;
  readonly sync: InMemorySyncRepository;
  readonly syncQueue: RecordingSyncQueue;
  setDependenciesHealthy(healthy: boolean): void;
}

/**
 * Boots the real AppModule (guards, filters, routing, validation) with in-memory
 * adapters instead of PostgreSQL/Redis/BullMQ. Database-backed behaviour is covered
 * separately by integration tests that require Docker.
 */
export async function createTestApp(overrides: Record<string, string> = {}): Promise<TestApp> {
  const config = loadAppConfig({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    WEB_ORIGINS: WEB_ORIGIN,
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    REDIS_URL: 'redis://localhost:6379',
    AUTH_MODE: 'dev',
    DEMO_MODE: 'true',
    ...overrides,
  });

  let healthy = true;
  const ping = async () => {
    if (!healthy) throw new Error('unavailable');
  };
  const audit = new RecordingAuditSink();
  const sessions = new InMemorySessionStore();
  const jobs: FakeQueueJob[] = [];
  const connections = new InMemoryConnectionRepository();
  const connectors = new FakeConnectorFactory();
  const sync = new InMemorySyncRepository(connections);
  const syncQueue = new RecordingSyncQueue();

  const moduleRef = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] })
    .overrideProvider(PrismaService)
    .useValue({ ping, client: {}, onApplicationShutdown: async () => {} })
    .overrideProvider(RedisService)
    .useValue({ ping, client: {}, onApplicationShutdown: async () => {} })
    .overrideProvider(SystemQueue)
    .useValue({
      queue: {
        add: async (name: string, data: FakeQueueJob['data'], options: { jobId: string }) => {
          jobs.push({ id: options.jobId, name, data });
        },
        getJob: async (id: string) => {
          const job = jobs.find((candidate) => candidate.id === id);
          return job
            ? {
                ...job,
                attemptsMade: 0,
                returnvalue: null,
                failedReason: undefined,
                getState: async () => 'waiting',
              }
            : undefined;
        },
      },
      onApplicationShutdown: async () => {},
    })
    .overrideProvider(SessionStore)
    .useValue(sessions)
    .overrideProvider(IdentityRepository)
    .useValue(new InMemoryIdentityRepository())
    .overrideProvider(AccessRepository)
    .useValue(new InMemoryAccessRepository())
    .overrideProvider(AuditSink)
    .useValue(audit)
    .overrideProvider(ConnectionRepository)
    .useValue(connections)
    .overrideProvider(ConnectorFactory)
    .useValue(connectors)
    .overrideProvider(SyncRepository)
    .useValue(sync)
    .overrideProvider(IntegrationSyncQueue)
    .useValue(syncQueue)
    .compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, config);
  await app.init();

  return {
    app,
    audit,
    sessions,
    jobs,
    connections,
    connectors,
    sync,
    syncQueue,
    setDependenciesHealthy: (value: boolean) => {
      healthy = value;
    },
  };
}
