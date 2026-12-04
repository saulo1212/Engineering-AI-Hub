import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AgentsModule } from './agents/agents.module.js';
import { AuditModule } from './audit/audit.module.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AuthModule } from './auth/auth.module.js';
import { OriginGuard } from './auth/origin.guard.js';
import { AuthorizationModule } from './authorization/authorization.module.js';
import { AllExceptionsFilter } from './common/errors/all-exceptions.filter.js';
import { resolveCorrelationId } from './common/http/correlation-id.js';
import { redactQuery, redactUrl } from './common/logging/redact-url.js';
import type { AppConfig } from './config/app-config.js';
import { AppConfigModule } from './config/config.module.js';
import { DemoModule } from './demo/demo.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './infrastructure/prisma/prisma.module.js';
import { RedisModule } from './infrastructure/redis/redis.module.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { JobsModule } from './jobs/jobs.module.js';
import { KnowledgeModule } from './knowledge/knowledge.module.js';
import { OrganizationsModule } from './organizations/organizations.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { SystemModule } from './system/system.module.js';
import { UsersModule } from './users/users.module.js';

const DEFAULT_RATE_LIMIT = { ttl: 60_000, limit: 120 };

/** Headers and fields that must never reach the logs. */
const LOG_REDACT_PATHS = [
  'req.headers.cookie',
  'req.headers.authorization',
  'res.headers["set-cookie"]',
  'req.body',
];

@Module({})
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    const { env } = config;
    return {
      module: AppModule,
      imports: [
        AppConfigModule.forRoot(config),
        LoggerModule.forRoot({
          pinoHttp: {
            level: env.LOG_LEVEL,
            genReqId: resolveCorrelationId,
            customAttributeKeys: { reqId: 'correlationId' },
            redact: { paths: LOG_REDACT_PATHS, censor: '[REDACTED]' },
            // Applied on top of the default serializer (wrapSerializers): OIDC callback
            // codes and state must not be logged through the URL or the parsed query.
            serializers: {
              req: (request: { url?: string; query?: unknown }) => ({
                ...request,
                url: redactUrl(request.url),
                query: redactQuery(request.query),
              }),
            },
            autoLogging: { ignore: (request) => request.url?.startsWith('/health') ?? false },
            ...(env.NODE_ENV === 'development'
              ? {
                  transport: {
                    target: 'pino-pretty',
                    options: { singleLine: true, translateTime: 'SYS:standard' },
                  },
                }
              : {}),
          },
          exclude: [],
          forRoutes: ['*path'],
        }),
        ThrottlerModule.forRoot([DEFAULT_RATE_LIMIT]),
        PrismaModule,
        RedisModule,
        AuditModule,
        AuthorizationModule,
        AuthModule,
        HealthModule,
        SystemModule,
        UsersModule,
        OrganizationsModule,
        ProjectsModule,
        AgentsModule,
        IntegrationsModule,
        KnowledgeModule,
        DemoModule,
        JobsModule,
      ],
      providers: [
        // Order matters: rate limiting → CSRF origin check → authentication.
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        { provide: APP_GUARD, useClass: OriginGuard },
        { provide: APP_GUARD, useExisting: AuthGuard },
        AuthGuard,
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
      ],
    };
  }
}
