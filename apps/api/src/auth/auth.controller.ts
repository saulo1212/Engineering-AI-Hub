import { Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AuditSink } from '../audit/audit.service.js';
import type { Principal } from '../common/http/request-context.js';
import { type AppRequest, getCorrelationId } from '../common/http/request-context.js';
import { AppConfig } from '../config/app-config.js';
import { CurrentPrincipal } from './current-principal.decorator.js';
import { SessionService } from './session.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly config: AppConfig,
    private readonly sessions: SessionService,
    private readonly audit: AuditSink,
  ) {}

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Sessão revogada' })
  async logout(
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const cookieName = this.config.env.SESSION_COOKIE_NAME;
    const token: unknown = request.cookies?.[cookieName];
    await this.sessions.revoke(typeof token === 'string' ? token : undefined);
    const { maxAge: _maxAge, ...clearOptions } = this.sessions.cookieOptions();
    response.clearCookie(cookieName, clearOptions);
    await this.audit.record({
      action: 'auth.logout',
      result: 'SUCCESS',
      resourceType: 'session',
      resourceId: principal.sessionId,
      userId: principal.userId,
      correlationId: getCorrelationId(request),
    });
  }
}
