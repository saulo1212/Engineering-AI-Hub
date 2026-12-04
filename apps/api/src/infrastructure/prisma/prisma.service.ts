import { createPrismaClient, type PrismaClient } from '@eah/database';
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { AppConfig } from '../../config/app-config.js';

/**
 * Owns the Prisma client lifecycle. Connections are opened lazily so the API can
 * start (and report not-ready) while the database is unavailable.
 */
@Injectable()
export class PrismaService implements OnApplicationShutdown {
  readonly client: PrismaClient;

  constructor(config: AppConfig) {
    this.client = createPrismaClient({ connectionString: config.env.DATABASE_URL });
  }

  async ping(): Promise<void> {
    await this.client.$queryRaw`SELECT 1`;
  }

  async onApplicationShutdown(): Promise<void> {
    await this.client.$disconnect();
  }
}
