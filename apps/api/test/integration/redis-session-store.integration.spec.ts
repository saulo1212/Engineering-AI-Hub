import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RedisSessionStore } from '../../src/auth/redis-session.store.js';
import type { SessionRecord } from '../../src/auth/session.store.js';
import { RedisService } from '../../src/infrastructure/redis/redis.service.js';
import { integrationConfig } from './support/integration-context.js';

const TTL_SECONDS = 60;

function sessionRecord(): SessionRecord {
  const now = new Date();
  return {
    sessionId: randomUUID(),
    userId: randomUUID(),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + TTL_SECONDS * 1000).toISOString(),
  };
}

describe('RedisSessionStore (integration)', () => {
  let redis: RedisService;
  let store: RedisSessionStore;

  beforeAll(() => {
    redis = new RedisService(integrationConfig());
    store = new RedisSessionStore(redis);
  });

  afterAll(async () => {
    await redis.onApplicationShutdown();
  });

  it('saves, finds and deletes a session with the configured TTL', async () => {
    const tokenHash = `it-${randomUUID()}`;
    const record = sessionRecord();

    await store.save(tokenHash, record, TTL_SECONDS);
    expect(await store.find(tokenHash)).toEqual(record);
    const ttl = await redis.client.ttl(`session:${tokenHash}`);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(TTL_SECONDS);

    await store.delete(tokenHash);
    expect(await store.find(tokenHash)).toBeNull();
  });

  it('returns null for unknown sessions', async () => {
    expect(await store.find(`it-${randomUUID()}`)).toBeNull();
  });

  it('rejects stored records that do not match the session schema', async () => {
    const tokenHash = `it-${randomUUID()}`;
    await redis.client.set(
      `session:${tokenHash}`,
      JSON.stringify({ sessionId: 'x', userId: 'not-a-uuid' }),
      'EX',
      TTL_SECONDS,
    );
    expect(await store.find(tokenHash)).toBeNull();
    await store.delete(tokenHash);
  });
});
