import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from '../common/errors/app-error.js';
import type { AppRequest } from '../common/http/request-context.js';
import { AppConfig } from '../config/app-config.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF defense for cookie-authenticated requests: state-changing methods must carry
 * an `Origin` header from the configured web origins (complements SameSite=Lax).
 */
@Injectable()
export class OriginGuard implements CanActivate {
  private readonly allowedOrigins: ReadonlySet<string>;

  constructor(config: AppConfig) {
    this.allowedOrigins = new Set(config.env.WEB_ORIGINS);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AppRequest>();
    if (SAFE_METHODS.has(request.method.toUpperCase())) {
      return true;
    }
    const origin = request.headers.origin;
    if (typeof origin === 'string' && this.allowedOrigins.has(origin)) {
      return true;
    }
    throw AppError.forbidden('Origem da requisição não autorizada.');
  }
}
