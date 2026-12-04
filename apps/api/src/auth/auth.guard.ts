import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppError } from '../common/errors/app-error.js';
import type { AppRequest } from '../common/http/request-context.js';
import { AppConfig } from '../config/app-config.js';
import { IdentityRepository } from './identity.repository.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';
import { SessionService } from './session.service.js';

/**
 * Global authentication guard (secure by default): every route requires a valid
 * session unless explicitly marked `@Public()`. The user is re-validated on each
 * request so that suspended users lose access immediately.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    private readonly identities: IdentityRepository,
    private readonly config: AppConfig,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AppRequest>();
    const cookies: Record<string, unknown> = request.cookies ?? {};
    const token = cookies[this.config.env.SESSION_COOKIE_NAME];
    const session = await this.sessions.resolve(typeof token === 'string' ? token : undefined);
    if (!session) {
      throw AppError.unauthenticated();
    }
    const user = await this.identities.findActiveUserById(session.userId);
    if (!user) {
      await this.sessions.revoke(typeof token === 'string' ? token : undefined);
      throw AppError.unauthenticated();
    }
    request.principal = { userId: user.id, sessionId: session.sessionId };
    return true;
  }
}
