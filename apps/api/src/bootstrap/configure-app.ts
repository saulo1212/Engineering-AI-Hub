import { RequestMethod, VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { AppConfig } from '../config/app-config.js';
import { API_VERSION } from '../system/system.controller.js';

export const API_PREFIX = 'api';
const REQUEST_BODY_LIMIT = '100kb';

/**
 * Applies HTTP-level configuration shared by the running server and the HTTP tests:
 * security headers, cookies, route prefix (`/api/v1/...`) and Swagger.
 * Health probes stay unprefixed (`/health/live`, `/health/ready`).
 */
export function configureApp(app: NestExpressApplication, config: AppConfig): void {
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cookieParser());
  app.useBodyParser('json', { limit: REQUEST_BODY_LIMIT });

  app.setGlobalPrefix(API_PREFIX, {
    exclude: [
      { path: 'health/live', method: RequestMethod.GET },
      { path: 'health/ready', method: RequestMethod.GET },
    ],
  });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.enableShutdownHooks();

  if (config.env.SWAGGER_ENABLED) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('Engineering AI Hub API')
        .setDescription('API do Engineering AI Hub. Autenticação via cookie de sessão HttpOnly.')
        .setVersion(API_VERSION)
        .addCookieAuth(config.env.SESSION_COOKIE_NAME)
        .build(),
    );
    SwaggerModule.setup(`${API_PREFIX}/docs`, app, document);
  }
}
