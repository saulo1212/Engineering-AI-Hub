import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Redis } from 'ioredis';

const DEFAULT_TEST_REDIS_DB = 15;
const MAX_REDIS_DB = 15;

/** Never the default Redis database: TEST_REDIS_URL, or REDIS_URL with database 15. */
export function resolveTestRedisUrl(): string {
  const envFile = fileURLToPath(new URL('../../../../../.env', import.meta.url));
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
  const explicit = process.env.TEST_REDIS_URL;
  const base = process.env.REDIS_URL;
  if (!explicit && !base) {
    throw new Error('REDIS_URL or TEST_REDIS_URL is required for integration tests');
  }
  const url = new URL(explicit ?? base ?? '');
  if (!explicit) {
    url.pathname = `/${DEFAULT_TEST_REDIS_DB}`;
  }
  const db = Number(url.pathname.replace(/^\//, ''));
  if (!Number.isInteger(db) || db < 1 || db > MAX_REDIS_DB) {
    throw new Error(`Refusing to use Redis database "${db}" for integration tests`);
  }
  return url.toString();
}

/** Tracks Redis connections so a test file can close all of them in `afterAll`. */
export class TestConnections {
  private readonly connections: Redis[] = [];

  constructor(private readonly url: string = resolveTestRedisUrl()) {}

  /** BullMQ requires `maxRetriesPerRequest: null` on worker and event connections. */
  create(): Redis {
    const connection = new Redis(this.url, { maxRetriesPerRequest: null });
    this.connections.push(connection);
    return connection;
  }

  async closeAll(): Promise<void> {
    await Promise.all(
      this.connections
        .filter((connection) => connection.status !== 'end')
        .map((connection) => connection.quit()),
    );
  }
}
