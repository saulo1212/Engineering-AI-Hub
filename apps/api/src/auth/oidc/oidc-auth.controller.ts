import { Controller, Get, Logger, Query, Req, Res } from '@nestjs/common';
import { ApiFoundResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import { AppError } from '../../common/errors/app-error.js';
import { type AppRequest, getCorrelationId } from '../../common/http/request-context.js';
import { AppConfig } from '../../config/app-config.js';
import { Public } from '../public.decorator.js';
import { SessionService } from '../session.service.js';
import { OIDC_TRANSACTION_TTL_SECONDS, OidcLoginService } from './oidc-login.service.js';

const OIDC_RATE_LIMIT = { default: { limit: 20, ttl: 60_000 } };
/** Same path through the web proxy and on the API, so the cookie reaches the callback. */
const TRANSACTION_COOKIE_PATH = '/api/v1/auth/oidc';

/**
 * Browser-facing OIDC endpoints (Authorization Code + PKCE). Both are top-level
 * navigations, so every outcome is a redirect: to the provider, to the requested page,
 * or to /login?error=<code> without internal details.
 */
@ApiTags('auth')
@Controller('auth/oidc')
export class OidcAuthController {
  private readonly logger = new Logger(OidcAuthController.name);

  constructor(
    private readonly config: AppConfig,
    private readonly login: OidcLoginService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @Get('login')
  @Throttle(OIDC_RATE_LIMIT)
  @ApiQuery({ name: 'returnTo', required: false, description: 'Caminho relativo pós-login' })
  @ApiFoundResponse({ description: 'Redireciona ao provedor de identidade' })
  async start(
    @Query('returnTo') returnTo: unknown,
    @Req() request: AppRequest,
    @Res() response: Response,
  ): Promise<void> {
    const redirectUri = this.redirectUri();
    try {
      const { authorizationUrl, transactionId } = await this.login.begin(returnTo);
      response.cookie(this.transactionCookieName(), transactionId, this.transactionCookieOptions());
      response.redirect(302, authorizationUrl.toString());
    } catch (error) {
      this.logger.error(
        {
          correlationId: getCorrelationId(request),
          error: error instanceof Error ? error.name : 'unknown',
        },
        'OIDC login could not start',
      );
      response.redirect(302, loginErrorUrl(redirectUri, 'oidc_failed'));
    }
  }

  @Public()
  @Get('callback')
  @Throttle(OIDC_RATE_LIMIT)
  @ApiFoundResponse({ description: 'Cria a sessão e redireciona à aplicação ou ao login' })
  async callback(@Req() request: AppRequest, @Res() response: Response): Promise<void> {
    const redirectUri = this.redirectUri();
    const transactionCookie = this.transactionCookieName();
    const transactionId: unknown = request.cookies?.[transactionCookie];
    const sessionCookie = this.config.env.SESSION_COOKIE_NAME;
    const previousSession: unknown = request.cookies?.[sessionCookie];
    const { maxAge: _ttl, ...clearTransaction } = this.transactionCookieOptions();
    response.clearCookie(transactionCookie, clearTransaction);

    // The callback URL is rebuilt from configuration: Host and scheme headers are not trusted.
    const callbackUrl = new URL(redirectUri);
    callbackUrl.search = new URL(request.originalUrl, 'http://callback.invalid').search;

    const result = await this.login.complete({
      transactionId: typeof transactionId === 'string' ? transactionId : undefined,
      callbackUrl,
      previousSessionToken: typeof previousSession === 'string' ? previousSession : undefined,
      correlationId: getCorrelationId(request),
    });
    if (!result.ok) {
      response.redirect(302, loginErrorUrl(redirectUri, result.error));
      return;
    }
    response.cookie(sessionCookie, result.session.token, this.sessions.cookieOptions());
    response.redirect(302, new URL(result.returnTo, redirectUri).toString());
  }

  /** Validated at startup to be present (and same-origin with the web) when AUTH_MODE=oidc. */
  private redirectUri(): string {
    const { AUTH_MODE, OIDC_REDIRECT_URI } = this.config.env;
    if (AUTH_MODE !== 'oidc' || !OIDC_REDIRECT_URI) {
      throw AppError.featureUnavailable('Autenticação OIDC desabilitada.');
    }
    return OIDC_REDIRECT_URI;
  }

  private transactionCookieName(): string {
    return `${this.config.env.SESSION_COOKIE_NAME}_oidc_tx`;
  }

  private transactionCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.env.NODE_ENV === 'production',
      // Lax: sent on the top-level GET redirect back from the provider.
      sameSite: 'lax',
      path: TRANSACTION_COOKIE_PATH,
      maxAge: OIDC_TRANSACTION_TTL_SECONDS * 1000,
    };
  }
}

function loginErrorUrl(redirectUri: string, error: string): string {
  const url = new URL('/login', redirectUri);
  url.searchParams.set('error', error);
  return url.toString();
}
