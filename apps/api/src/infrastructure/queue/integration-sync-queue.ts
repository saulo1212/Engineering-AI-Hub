import {
  INTEGRATION_SYNC_JOB_OPTIONS,
  type IntegrationSyncJobPayload,
  JOB_NAMES,
  QUEUE_NAMES,
} from '@eah/contracts';
import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { AppConfig } from '../../config/app-config.js';

/** Producer port of the `integration-sync` queue, replaceable in tests. */
export abstract class IntegrationSyncQueue {
  /** The run id is the job id: enqueuing the same run twice adds a single job. */
  abstract enqueue(payload: IntegrationSyncJobPayload): Promise<void>;
}

/** BullMQ producer. Jobs are processed by apps/worker (`integration.sync`). */
@Injectable()
export class BullIntegrationSyncQueue
  extends IntegrationSyncQueue
  implements OnApplicationShutdown
{
  private readonly queue: Queue;
  private readonly connection: Redis;
  private readonly logger = new Logger(BullIntegrationSyncQueue.name);

  constructor(config: AppConfig) {
    super();
    this.connection = new Redis(config.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
    this.queue = new Queue(QUEUE_NAMES.integrationSync, {
      connection: this.connection,
      defaultJobOptions: INTEGRATION_SYNC_JOB_OPTIONS,
    });
    this.connection.on('error', (error: Error) =>
      this.logger.warn({ err: error }, 'Integration sync queue Redis connection error'),
    );
  }

  async enqueue(payload: IntegrationSyncJobPayload): Promise<void> {
    await this.queue.add(JOB_NAMES.integrationSync, payload, { jobId: payload.syncRunId });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.queue.close();
    if (this.connection.status !== 'end') {
      this.connection.disconnect();
    }
  }
}
