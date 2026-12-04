import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Integration tests run against the local Docker Compose services, but never against
 * the development database or the default Redis database:
 * - PostgreSQL: a dedicated database whose name must end in `_test`
 *   (default: `<DATABASE_URL database>_test`).
 * - Redis: a non-zero logical database (default: 15).
 * Override with TEST_DATABASE_URL / TEST_REDIS_URL.
 */
export interface IntegrationEnv {
  readonly databaseUrl: string;
  readonly databaseName: string;
  /** Same server, `postgres` maintenance database: used only to create the test database. */
  readonly maintenanceDatabaseUrl: string;
  readonly redisUrl: string;
}

const TEST_DATABASE_NAME = /^[a-z][a-z0-9_]{0,50}_test$/;
const DEFAULT_TEST_REDIS_DB = 15;
const MAX_REDIS_DB = 15;

function loadRootEnvFile(): void {
  const envFile = fileURLToPath(new URL('../../../../../.env', import.meta.url));
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile); // Never overrides variables already set.
  }
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for integration tests (see .env.example)`);
  }
  return value;
}

function databaseNameOf(url: URL): string {
  return decodeURIComponent(url.pathname.replace(/^\//, ''));
}

function deriveTestDatabaseUrl(databaseUrl: string): string {
  const url = new URL(databaseUrl);
  url.pathname = `/${databaseNameOf(url)}_test`;
  return url.toString();
}

function deriveTestRedisUrl(redisUrl: string): string {
  const url = new URL(redisUrl);
  url.pathname = `/${DEFAULT_TEST_REDIS_DB}`;
  return url.toString();
}

export function resolveIntegrationEnv(): IntegrationEnv {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Integration tests must never run with NODE_ENV=production');
  }
  loadRootEnvFile();

  const databaseUrl =
    process.env.TEST_DATABASE_URL ?? deriveTestDatabaseUrl(required('DATABASE_URL'));
  const parsedDatabaseUrl = new URL(databaseUrl);
  const databaseName = databaseNameOf(parsedDatabaseUrl);
  if (!TEST_DATABASE_NAME.test(databaseName)) {
    throw new Error(
      `Refusing to use database "${databaseName}" for integration tests: the name must match ${TEST_DATABASE_NAME}`,
    );
  }
  const maintenance = new URL(databaseUrl);
  maintenance.pathname = '/postgres';

  const redisUrl = process.env.TEST_REDIS_URL ?? deriveTestRedisUrl(required('REDIS_URL'));
  const redisDb = Number(new URL(redisUrl).pathname.replace(/^\//, ''));
  if (!Number.isInteger(redisDb) || redisDb < 1 || redisDb > MAX_REDIS_DB) {
    throw new Error(
      `Refusing to use Redis database "${redisDb}" for integration tests: use 1-${MAX_REDIS_DB}`,
    );
  }

  return {
    databaseUrl,
    databaseName,
    maintenanceDatabaseUrl: maintenance.toString(),
    redisUrl,
  };
}
