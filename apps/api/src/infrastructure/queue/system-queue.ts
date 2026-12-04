import { DEFAULT_JOB_OPTIONS, QUEUE_NAMES } from '@eah/contracts';
import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { AppConfig } from '../../config/app-config.js';

/** Producer side of the `system` BullMQ queue. Jobs are processed by apps/worker. */
@Injectable()
export class SystemQueue implements OnApplicationShutdown {
  readonly queue: Queue;
  private readonly connection: Redis;
  private readonly logger = new Logger(SystemQueue.name);

  constructor(config: AppConfig) {
    this.connection = new Redis(config.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
    this.queue = new Queue(QUEUE_NAMES.system, {
      connection: this.connection,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    });
    this.connection.on('error', (error: Error) =>
      this.logger.warn({ err: error }, 'Queue Redis connection error'),
    );
  }

  async onApplicationShutdown(): Promise<void> {
    await this.queue.close();
    if (this.connection.status !== 'end') {
      this.connection.disconnect();
    }
  }
}
