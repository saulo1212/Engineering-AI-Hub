import {
  type DevLoginRequest,
  type DevUserListResponse,
  devLoginRequestSchema,
  devUserListResponseSchema,
} from '@eah/contracts';
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ApiBody, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuditSink } from '../audit/audit.service.js';
import { AppError } from '../common/errors/app-error.js';
import { type AppRequest, getCorrelationId } from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe.js';
import { AppConfig } from '../config/app-config.js';
import { IdentityRepository } from './identity.repository.js';
import { Public } from './public.decorator.js';
import { SessionService } from './session.service.js';

const DEV_USER_LIST_LIMIT = 20;
const LOGIN_RATE_LIMIT = { default: { limit: 10, ttl: 60_000 } };

/**
 * Local development authentication (docs/ROADMAP.md Epic 07). Only usable when
 * AUTH_MODE=dev, which the configuration schema forbids in production. There is no
 * password: it selects a seeded synthetic user. Replaced by OIDC (P01-098).
 */
@ApiTags('auth')
@Controller('auth/dev')
export class DevAuthController {
  constructor(
    private readonly config: AppConfig,
    private readonly identities: IdentityRepository,
    private readonly sessions: SessionService,
    private readonly audit: AuditSink,
  ) {}

  @Public()
  @Get('users')
  @ApiOkResponse({ schema: toOpenApiSchema(devUserListResponseSchema) })
  async listUsers(): Promise<DevUserListResponse> {
    this.assertDevMode();
    return { items: await this.identities.listActiveUsers(DEV_USER_LIST_LIMIT) };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle(LOGIN_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(devLoginRequestSchema) })
  @ApiNoContentResponse({ description: 'Sessão criada (cookie HttpOnly)' })
  async login(
    @Body(new ZodValidationPipe(devLoginRequestSchema)) body: DevLoginRequest,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    this.assertDevMode();
    const correlationId = getCorrelationId(request);
    const user = await this.identities.findActiveUserByEmail(body.email);
    if (!user) {
      await this.audit.record({
        action: 'auth.login',
        result: 'DENIED',
        resourceType: 'session',
        correlationId,
        metadata: { method: 'dev' },
      });
      throw AppError.unauthenticated();
    }

    // Rotate: revoke any session presented with this request before issuing a new one.
    const cookieName = this.config.env.SESSION_COOKIE_NAME;
    const previous: unknown = request.cookies?.[cookieName];
    await this.sessions.revoke(typeof previous === 'string' ? previous : undefined);

    const now = new Date();
    const { token, record } = await this.sessions.issue(user.id, now);
    await this.identities.touchLastLogin(user.id, now);
    response.cookie(cookieName, token, this.sessions.cookieOptions());
    await this.audit.record({
      action: 'auth.login',
      result: 'SUCCESS',
      resourceType: 'session',
      resourceId: record.sessionId,
      userId: user.id,
      correlationId,
      metadata: { method: 'dev' },
    });
  }

  private assertDevMode(): void {
    if (this.config.env.AUTH_MODE !== 'dev') {
      throw AppError.featureUnavailable('Autenticação de desenvolvimento desabilitada.');
    }
  }
}
