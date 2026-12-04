import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module.js';
import { configureApp } from '../../../src/bootstrap/configure-app.js';
import type { AppConfig } from '../../../src/config/app-config.js';

/** Boots the real AppModule with real PostgreSQL, Redis and BullMQ (no provider overrides). */
export async function createIntegrationApp(config: AppConfig): Promise<NestExpressApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.forRoot(config)],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, config);
  await app.init();
  return app;
}
