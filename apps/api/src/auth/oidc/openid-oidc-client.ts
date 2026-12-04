import { Injectable } from '@nestjs/common';
import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose';
import * as oidc from 'openid-client';
import { AppConfig } from '../../config/app-config.js';
import { verifyIdToken } from './id-token-verifier.js';
import {
  type OidcAuthorizationRequest,
  type OidcChecks,
  OidcClient,
  OidcProviderUnavailableError,
  OidcValidationError,
  type VerifiedOidcIdentity,
} from './oidc-client.js';

/** openid-client expresses this timeout in seconds. */
const PROVIDER_TIMEOUT_SECONDS = 10;
const JWKS_TIMEOUT_MS = PROVIDER_TIMEOUT_SECONDS * 1000;

interface OidcSettings {
  readonly issuer: URL;
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
  readonly scopes: string;
  readonly allowInsecureHttp: boolean;
}

interface ProviderContext {
  readonly configuration: oidc.Configuration;
  readonly jwks: JWTVerifyGetKey;
  readonly issuer: string;
}

/**
 * openid-client adapter. Discovery is lazy and cached, so the API starts (and the rest
 * of the platform works) while the identity provider is down; a failed discovery is retried
 * on the next login.
 *
 * openid-client validates iss, aud, exp, iat, nonce and azp of the ID token, but skips the
 * signature for tokens received directly from the token endpoint (OIDC Core 3.1.3.7, TLS).
 * docs/SECURITY.md §6 requires signature validation, so it is verified here against the
 * provider's JWKS with an asymmetric algorithm allowlist.
 */
@Injectable()
export class OpenIdOidcClient extends OidcClient {
  private provider: Promise<ProviderContext> | null = null;

  constructor(private readonly appConfig: AppConfig) {
    super();
  }

  async createAuthorizationRequest(): Promise<OidcAuthorizationRequest> {
    const settings = this.settings();
    const { configuration } = await this.loadProvider();
    const checks: OidcChecks = {
      state: oidc.randomState(),
      nonce: oidc.randomNonce(),
      codeVerifier: oidc.randomPKCECodeVerifier(),
    };
    const url = oidc.buildAuthorizationUrl(configuration, {
      redirect_uri: settings.redirectUri,
      scope: settings.scopes,
      code_challenge: await oidc.calculatePKCECodeChallenge(checks.codeVerifier),
      code_challenge_method: 'S256',
      state: checks.state,
      nonce: checks.nonce,
    });
    return { url, checks };
  }

  async completeAuthorization(callbackUrl: URL, checks: OidcChecks): Promise<VerifiedOidcIdentity> {
    const settings = this.settings();
    const { configuration, jwks, issuer } = await this.loadProvider();
    try {
      const tokens = await oidc.authorizationCodeGrant(configuration, callbackUrl, {
        pkceCodeVerifier: checks.codeVerifier,
        expectedState: checks.state,
        expectedNonce: checks.nonce,
        idTokenExpected: true,
      });
      if (!tokens.id_token) {
        throw new OidcValidationError('The token response has no ID token');
      }
      return await verifyIdToken(tokens.id_token, jwks, { issuer, audience: settings.clientId });
    } catch (error) {
      if (error instanceof OidcValidationError) {
        throw error;
      }
      throw new OidcValidationError('OIDC callback validation failed', { cause: error });
    }
  }

  private loadProvider(): Promise<ProviderContext> {
    if (!this.provider) {
      this.provider = this.discover().catch((error: unknown) => {
        this.provider = null; // Retry discovery on the next attempt.
        throw new OidcProviderUnavailableError('OIDC discovery failed', { cause: error });
      });
    }
    return this.provider;
  }

  private async discover(): Promise<ProviderContext> {
    const settings = this.settings();
    const configuration = await oidc.discovery(
      settings.issuer,
      settings.clientId,
      settings.clientSecret,
      undefined,
      {
        timeout: PROVIDER_TIMEOUT_SECONDS,
        // Configuration validation forbids plain HTTP in production.
        execute: settings.allowInsecureHttp ? [oidc.allowInsecureRequests] : [],
      },
    );
    const metadata = configuration.serverMetadata();
    if (!metadata.jwks_uri) {
      throw new Error('The provider metadata has no jwks_uri');
    }
    return {
      configuration,
      issuer: metadata.issuer,
      jwks: createRemoteJWKSet(new URL(metadata.jwks_uri), { timeoutDuration: JWKS_TIMEOUT_MS }),
    };
  }

  private settings(): OidcSettings {
    const env = this.appConfig.env;
    if (
      env.AUTH_MODE !== 'oidc' ||
      !env.OIDC_ISSUER_URL ||
      !env.OIDC_CLIENT_ID ||
      !env.OIDC_CLIENT_SECRET ||
      !env.OIDC_REDIRECT_URI
    ) {
      throw new OidcProviderUnavailableError('OIDC is not configured');
    }
    return {
      issuer: new URL(env.OIDC_ISSUER_URL),
      clientId: env.OIDC_CLIENT_ID,
      clientSecret: env.OIDC_CLIENT_SECRET,
      redirectUri: env.OIDC_REDIRECT_URI,
      scopes: env.OIDC_SCOPES,
      allowInsecureHttp: env.OIDC_ALLOW_INSECURE_HTTP,
    };
  }
}
