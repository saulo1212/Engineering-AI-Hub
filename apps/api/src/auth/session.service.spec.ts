import { beforeEach, describe, expect, it } from 'vitest';
import { InMemorySessionStore } from '../../test/support/fakes.js';
import type { AppConfig } from '../config/app-config.js';
import { hashSessionToken, SessionService } from './session.service.js';

const USER_ID = '0190a000-0000-7000-8000-000000000012';
const TTL_SECONDS = 3600;

function configFor(nodeEnv: 'development' | 'production'): AppConfig {
  return { env: { NODE_ENV: nodeEnv, SESSION_TTL_SECONDS: TTL_SECONDS } } as unknown as AppConfig;
}

describe('SessionService', () => {
  let store: InMemorySessionStore;
  let service: SessionService;

  beforeEach(() => {
    store = new InMemorySessionStore();
    service = new SessionService(store, configFor('development'));
  });

  it('stores only the hash of the opaque token', async () => {
    const { token } = await service.issue(USER_ID);
    expect(store.records.has(token)).toBe(false);
    expect(store.records.has(hashSessionToken(token))).toBe(true);
  });

  it('issues a different token on every login', async () => {
    const first = await service.issue(USER_ID);
    const second = await service.issue(USER_ID);
    expect(first.token).not.toBe(second.token);
  });

  it('resolves valid sessions and rejects malformed or unknown tokens', async () => {
    const { token } = await service.issue(USER_ID);
    expect((await service.resolve(token))?.userId).toBe(USER_ID);
    expect(await service.resolve('not-a-token')).toBeNull();
    expect(await service.resolve(undefined)).toBeNull();
    expect(await service.resolve('A'.repeat(43))).toBeNull();
  });

  it('rejects and deletes expired sessions', async () => {
    const issuedAt = new Date('2026-01-01T00:00:00Z');
    const { token } = await service.issue(USER_ID, issuedAt);
    const afterExpiry = new Date(issuedAt.getTime() + (TTL_SECONDS + 1) * 1000);
    expect(await service.resolve(token, afterExpiry)).toBeNull();
    expect(store.records.size).toBe(0);
  });

  it('revokes sessions', async () => {
    const { token } = await service.issue(USER_ID);
    await service.revoke(token);
    expect(await service.resolve(token)).toBeNull();
  });

  it('uses HttpOnly, SameSite=Lax cookies and Secure in production', () => {
    expect(service.cookieOptions()).toMatchObject({
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
    });
    const production = new SessionService(store, configFor('production'));
    expect(production.cookieOptions().secure).toBe(true);
  });
});
