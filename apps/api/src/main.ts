import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap/configure-app.js';
import { loadAppConfig } from './config/app-config.js';

/** Loads the monorepo root `.env` for local development only. */
function loadLocalEnvFile(): void {
  if (process.env.NODE_ENV === 'production') {
    return;
  }
  const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

async function bootstrap(): Promise<void> {
  loadLocalEnvFile();
  const config = loadAppConfig(); // Fail fast on invalid configuration.
  const app = await NestFactory.create<NestExpressApplication>(AppModule.forRoot(config), {
    bufferLogs: true,
    bodyParser: false,
  });
  app.useLogger(app.get(Logger));
  configureApp(app, config);
  await app.listen(config.env.API_PORT, config.env.API_HOST);
  app
    .get(Logger)
    .log(`API listening on http://${config.env.API_HOST}:${config.env.API_PORT}`, 'Bootstrap');
}

bootstrap().catch((error: unknown) => {
  // The structured logger may not exist yet (e.g. invalid configuration).
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
