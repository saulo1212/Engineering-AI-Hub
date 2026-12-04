/** Values bound to one authorization request; kept server-side until the callback. */
export interface OidcChecks {
  readonly state: string;
  readonly nonce: string;
  readonly codeVerifier: string;
}

export interface OidcAuthorizationRequest {
  readonly url: URL;
  readonly checks: OidcChecks;
}

/** The only identity facts the platform trusts from the provider. */
export interface VerifiedOidcIdentity {
  readonly issuer: string;
  readonly subject: string;
}

/** The callback could not be validated (state, PKCE, code, ID token...). */
export class OidcValidationError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'OidcValidationError';
  }
}

/** Discovery or JWKS retrieval failed: the provider is unreachable or misconfigured. */
export class OidcProviderUnavailableError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'OidcProviderUnavailableError';
  }
}

/**
 * Port for the OpenID Connect relying party (Authorization Code + PKCE).
 * The adapter is provider-agnostic: Keycloak locally, Microsoft Entra ID in production.
 */
export abstract class OidcClient {
  abstract createAuthorizationRequest(): Promise<OidcAuthorizationRequest>;
  abstract completeAuthorization(
    callbackUrl: URL,
    checks: OidcChecks,
  ): Promise<VerifiedOidcIdentity>;
}
