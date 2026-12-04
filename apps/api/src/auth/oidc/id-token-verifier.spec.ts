import {
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  type JWK,
  type JWTVerifyGetKey,
  SignJWT,
  UnsecuredJWT,
} from 'jose';
import { beforeAll, describe, expect, it } from 'vitest';
import { verifyIdToken } from './id-token-verifier.js';
import { OidcValidationError } from './oidc-client.js';

const ISSUER = 'https://idp.test/realms/eah';
const AUDIENCE = 'eah-web';
const KEY_ID = 'provider-key';

type SigningKey = Awaited<ReturnType<typeof generateKeyPair>>['privateKey'];

describe('verifyIdToken', () => {
  let providerKey: SigningKey;
  let attackerKey: SigningKey;
  let providerKeys: JWTVerifyGetKey;

  beforeAll(async () => {
    const provider = await generateKeyPair('RS256');
    providerKey = provider.privateKey;
    attackerKey = (await generateKeyPair('RS256')).privateKey;
    const jwk: JWK = { ...(await exportJWK(provider.publicKey)), kid: KEY_ID, alg: 'RS256' };
    providerKeys = createLocalJWKSet({ keys: [jwk] });
  });

  function token(overrides: { issuer?: string; audience?: string; expiresIn?: string } = {}) {
    return new SignJWT({})
      .setProtectedHeader({ alg: 'RS256', kid: KEY_ID })
      .setSubject('subject-123')
      .setIssuer(overrides.issuer ?? ISSUER)
      .setAudience(overrides.audience ?? AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(overrides.expiresIn ?? '5m');
  }

  const verify = (idToken: string) =>
    verifyIdToken(idToken, providerKeys, { issuer: ISSUER, audience: AUDIENCE });

  it('returns issuer and subject for a token signed by the provider', async () => {
    await expect(verify(await token().sign(providerKey))).resolves.toEqual({
      issuer: ISSUER,
      subject: 'subject-123',
    });
  });

  it('rejects a token signed with a key the provider does not publish', async () => {
    await expect(verify(await token().sign(attackerKey))).rejects.toBeInstanceOf(
      OidcValidationError,
    );
  });

  it('rejects an unsigned token (alg "none")', async () => {
    const unsigned = new UnsecuredJWT({ sub: 'subject-123' })
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime('5m')
      .encode();
    await expect(verify(unsigned)).rejects.toBeInstanceOf(OidcValidationError);
  });

  it('rejects an HMAC-signed token even if the secret were known', async () => {
    const hmac = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256', kid: KEY_ID })
      .setSubject('subject-123')
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(new TextEncoder().encode('a-shared-secret-that-is-long-enough!'));
    await expect(verify(hmac)).rejects.toBeInstanceOf(OidcValidationError);
  });

  it.each([
    ['another issuer', { issuer: 'https://evil.test/realms/eah' }],
    ['another audience', { audience: 'another-client' }],
    ['an expired token', { expiresIn: '-1m' }],
  ])('rejects %s', async (_, overrides) => {
    await expect(verify(await token(overrides).sign(providerKey))).rejects.toBeInstanceOf(
      OidcValidationError,
    );
  });

  it('rejects a token without subject', async () => {
    const withoutSubject = await new SignJWT({})
      .setProtectedHeader({ alg: 'RS256', kid: KEY_ID })
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(providerKey);
    await expect(verify(withoutSubject)).rejects.toBeInstanceOf(OidcValidationError);
  });
});
