import { CORRELATION_ID_HEADER } from '@eah/contracts';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { WEB_ORIGIN } from '../support/create-test-app.js';
import { createIntegrationApp } from './support/integration-app.js';
import { integrationConfig, loadSeedIds, type SeedIds } from './support/integration-context.js';
import { assertLocalIssuer, signInAtLocalKeycloak } from './support/keycloak-login.js';

const SESSION_COOKIE = 'eah_session';
const TRANSACTION_COOKIE = 'eah_session_oidc_tx';

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for the OIDC integration tests (.env)`);
  return value;
}

function cookieFrom(response: request.Response, name: string): string | undefined {
  const setCookie = (response.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
  const cookie = setCookie.find(
    (value) => value.startsWith(`${name}=`) && !value.startsWith(`${name}=;`),
  );
  return cookie?.split(';')[0];
}

/**
 * Full Authorization Code + PKCE flow against the local Keycloak realm (docker-compose.yml):
 * API → Keycloak login form → API callback → session. Requires `pnpm infra:up`.
 */
describe('OIDC login with the local Keycloak (integration)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let ids: SeedIds;
  let password: string;
  const http = () => request(app.getHttpServer() as App);

  beforeAll(async () => {
    const config = integrationConfig({
      AUTH_MODE: 'oidc',
      OIDC_ISSUER_URL: requiredEnv('OIDC_ISSUER_URL'),
      OIDC_CLIENT_ID: requiredEnv('OIDC_CLIENT_ID'),
      OIDC_CLIENT_SECRET: requiredEnv('OIDC_CLIENT_SECRET'),
      OIDC_REDIRECT_URI: requiredEnv('OIDC_REDIRECT_URI'),
      OIDC_ALLOW_INSECURE_HTTP: 'true',
    });
    assertLocalIssuer(requiredEnv('OIDC_ISSUER_URL'));
    password = requiredEnv('KC_DEV_USERS_PASSWORD');
    app = await createIntegrationApp(config);
    prisma = app.get(PrismaService);
    ids = await loadSeedIds(prisma.client);
  });

  afterAll(async () => {
    await app?.close();
  });

  /** Starts a login and returns the provider URL plus the transaction cookie. */
  async function startLogin(returnTo = '/projects') {
    const response = await http().get('/api/v1/auth/oidc/login').query({ returnTo }).expect(302);
    const transactionCookie = cookieFrom(response, TRANSACTION_COOKIE);
    if (!transactionCookie) throw new Error('transaction cookie not set');
    return { authorizationUrl: response.headers.location as string, transactionCookie, response };
  }

  /** Calls the API callback with the query string Keycloak sent to the redirect URI. */
  function callback(redirect: URL, cookie?: string, correlationId?: string) {
    const call = http().get(`/api/v1/auth/oidc/callback${redirect.search}`);
    if (cookie) call.set('Cookie', cookie);
    if (correlationId) call.set(CORRELATION_ID_HEADER, correlationId);
    return call.expect(302);
  }

  it('redirects to the provider with PKCE (S256), state and nonce in an HttpOnly transaction', async () => {
    const { authorizationUrl, response } = await startLogin();
    const url = new URL(authorizationUrl);
    expect(url.origin + url.pathname).toBe(
      `${requiredEnv('OIDC_ISSUER_URL')}/protocol/openid-connect/auth`,
    );
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(url.searchParams.get('state')).toBeTruthy();
    expect(url.searchParams.get('nonce')).toBeTruthy();
    expect(url.searchParams.get('redirect_uri')).toBe(requiredEnv('OIDC_REDIRECT_URI'));

    const setCookie = (response.headers['set-cookie'] as unknown as string[]).join('\n');
    expect(setCookie).toMatch(/eah_session_oidc_tx=[^;]+;.*HttpOnly/);
    expect(setCookie).toMatch(/Path=\/api\/v1\/auth\/oidc/);
    expect(setCookie).toMatch(/SameSite=Lax/);
  });

  it('signs in a linked user, creates a session and audits the login', async () => {
    const { authorizationUrl, transactionCookie } = await startLogin('/projects');
    const redirect = await signInAtLocalKeycloak(authorizationUrl, 'dev', password);
    const correlationId = `it-oidc-ok-${Date.now()}`;

    const response = await callback(redirect, transactionCookie, correlationId);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/projects`);
    const session = cookieFrom(response, SESSION_COOKIE);
    if (!session) throw new Error('session cookie not set');

    const me = await http().get('/api/v1/me').set('Cookie', session).expect(200);
    expect(JSON.stringify(me.body)).toContain(ids.userDev);

    const audit = await prisma.client.auditEvent.findMany({ where: { correlationId } });
    expect(audit).toEqual([
      expect.objectContaining({
        action: 'auth.login',
        result: 'SUCCESS',
        userId: ids.userDev,
        metadata: { method: 'oidc', issuer: requiredEnv('OIDC_ISSUER_URL') },
      }),
    ]);

    // Single-use transaction: replaying the same callback is rejected.
    const replay = await callback(redirect, transactionCookie);
    expect(replay.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_expired`);
    expect(cookieFrom(replay, SESSION_COOKIE)).toBeUndefined();
  });

  it('denies a provider user that is not linked to a platform user', async () => {
    const { authorizationUrl, transactionCookie } = await startLogin();
    const redirect = await signInAtLocalKeycloak(authorizationUrl, 'unlinked', password);
    const correlationId = `it-oidc-unlinked-${Date.now()}`;

    const response = await callback(redirect, transactionCookie, correlationId);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_not_linked`);
    expect(cookieFrom(response, SESSION_COOKIE)).toBeUndefined();

    const audit = await prisma.client.auditEvent.findMany({ where: { correlationId } });
    expect(audit).toEqual([
      expect.objectContaining({
        result: 'DENIED',
        userId: null,
        metadata: expect.objectContaining({ reason: 'identity_not_linked' }),
      }),
    ]);
  });

  it('rejects a callback without the transaction cookie (login CSRF / code injection)', async () => {
    const { authorizationUrl } = await startLogin();
    const redirect = await signInAtLocalKeycloak(authorizationUrl, 'dev', password);

    const response = await callback(redirect);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_expired`);
    expect(cookieFrom(response, SESSION_COOKIE)).toBeUndefined();
  });

  it('rejects a code bound to another login transaction (state mismatch)', async () => {
    const victim = await startLogin();
    const attacker = await startLogin();
    const attackerRedirect = await signInAtLocalKeycloak(
      attacker.authorizationUrl,
      'outsider',
      password,
    );

    const response = await callback(attackerRedirect, victim.transactionCookie);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_failed`);
    expect(cookieFrom(response, SESSION_COOKIE)).toBeUndefined();
  });

  it('rejects a tampered state parameter', async () => {
    const { authorizationUrl, transactionCookie } = await startLogin();
    const redirect = await signInAtLocalKeycloak(authorizationUrl, 'dev', password);
    redirect.searchParams.set('state', 'tampered-state');

    const response = await callback(redirect, transactionCookie);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_failed`);
  });

  it('reports provider errors without details', async () => {
    const { transactionCookie } = await startLogin();
    const redirect = new URL(requiredEnv('OIDC_REDIRECT_URI'));
    redirect.searchParams.set('error', 'access_denied');
    redirect.searchParams.set('error_description', '<script>alert(1)</script>');

    const response = await callback(redirect, transactionCookie);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/login?error=oidc_failed`);
  });

  it('never redirects outside the web origin after login', async () => {
    const { authorizationUrl, transactionCookie } = await startLogin('//evil.example.com');
    const redirect = await signInAtLocalKeycloak(authorizationUrl, 'dev', password);

    const response = await callback(redirect, transactionCookie);
    expect(response.headers.location).toBe(`${WEB_ORIGIN}/dashboard`);
  });

  it('disables the development login when AUTH_MODE=oidc', async () => {
    await http()
      .post('/api/v1/auth/dev/login')
      .set('Origin', WEB_ORIGIN)
      .send({ email: 'dev@demo.example.com' })
      .expect(404);
  });
});
