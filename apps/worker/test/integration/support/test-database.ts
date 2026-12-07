import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * PostgreSQL for the worker's integration tests: same rules as the API suite
 * (ADR-0022): a dedicated database whose name ends in `_test` — TEST_DATABASE_URL,
 * or DATABASE_URL with `_test` appended. Never the development database.
 */
const TEST_DATABASE_NAME = /^[a-z][a-z0-9_]{0,50}_test$/;
const DATABASE_PACKAGE_DIR = fileURLToPath(
  new URL('../../../../../packages/database/', import.meta.url),
);
const PRISMA_CLI = fileURLToPath(
  new URL('../../../../../packages/database/node_modules/prisma/build/index.js', import.meta.url),
);
const COMMAND_TIMEOUT_MS = 120_000;

export interface TestDatabase {
  readonly url: string;
  readonly name: string;
  /** Same server, `postgres` database: only used to create the test database. */
  readonly maintenanceUrl: string;
}

export function resolveTestDatabase(): TestDatabase {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Integration tests must never run with NODE_ENV=production');
  }
  const envFile = fileURLToPath(new URL('../../../../../.env', import.meta.url));
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile); // Never overrides variables already set.
  }
  const explicit = process.env.TEST_DATABASE_URL;
  const base = process.env.DATABASE_URL;
  if (!explicit && !base) {
    throw new Error('DATABASE_URL or TEST_DATABASE_URL is required for integration tests');
  }
  const url = new URL(explicit ?? base ?? '');
  if (!explicit) {
    url.pathname = `${url.pathname}_test`;
  }
  const name = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!TEST_DATABASE_NAME.test(name)) {
    throw new Error(`Refusing to use database "${name}" for integration tests`);
  }
  const maintenance = new URL(url);
  maintenance.pathname = '/postgres';
  return { url: url.toString(), name, maintenanceUrl: maintenance.toString() };
}

/** Runs the Prisma CLI of packages/database without a shell. */
export function runPrisma(args: readonly string[], databaseUrl: string): void {
  if (!existsSync(PRISMA_CLI)) {
    throw new Error(`Prisma CLI not found at ${PRISMA_CLI}; run pnpm install`);
  }
  execFileSync(process.execPath, [PRISMA_CLI, ...args], {
    cwd: DATABASE_PACKAGE_DIR,
    env: { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'test' },
    encoding: 'utf8',
    timeout: COMMAND_TIMEOUT_MS,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}
