import { type JWTVerifyGetKey, jwtVerify } from 'jose';
import { OidcValidationError, type VerifiedOidcIdentity } from './oidc-client.js';

/** Asymmetric algorithms only: "none" and HMAC (shared-secret) are never accepted. */
export const ID_TOKEN_ALGORITHMS = ['RS256', 'PS256', 'ES256'] as const;

export interface IdTokenExpectations {
  readonly issuer: string;
  readonly audience: string;
}

/**
 * Verifies the ID token signature against the provider keys (docs/SECURITY.md §6), plus
 * issuer, audience and expiry. openid-client already checks the claims, but it does not
 * verify the signature of tokens received from the token endpoint.
 */
export async function verifyIdToken(
  idToken: string,
  keys: JWTVerifyGetKey,
  expected: IdTokenExpectations,
): Promise<VerifiedOidcIdentity> {
  let subject: unknown;
  try {
    const { payload } = await jwtVerify(idToken, keys, {
      issuer: expected.issuer,
      audience: expected.audience,
      algorithms: [...ID_TOKEN_ALGORITHMS],
      requiredClaims: ['sub', 'exp', 'iat'],
    });
    subject = payload.sub;
  } catch (error) {
    throw new OidcValidationError('ID token verification failed', { cause: error });
  }
  if (typeof subject !== 'string' || subject.length === 0) {
    throw new OidcValidationError('The ID token has no subject');
  }
  return { issuer: expected.issuer, subject };
}
