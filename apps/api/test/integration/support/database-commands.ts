import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DATABASE_PACKAGE_DIR = fileURLToPath(
  new URL('../../../../../packages/database/', import.meta.url),
);
const PRISMA_CLI = fileURLToPath(
  new URL('../../../../../packages/database/node_modules/prisma/build/index.js', import.meta.url),
);
const COMMAND_TIMEOUT_MS = 120_000;

/**
 * Runs a Prisma CLI command from packages/database against the given database.
 * Uses the Node binary directly (no shell), so arguments are never interpreted.
 */
export function runPrisma(args: readonly string[], databaseUrl: string): string {
  if (!existsSync(PRISMA_CLI)) {
    throw new Error(`Prisma CLI not found at ${PRISMA_CLI}; run pnpm install`);
  }
  return execFileSync(process.execPath, [PRISMA_CLI, ...args], {
    cwd: DATABASE_PACKAGE_DIR,
    env: { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'test' },
    encoding: 'utf8',
    timeout: COMMAND_TIMEOUT_MS,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

export function migrateDeploy(databaseUrl: string): void {
  runPrisma(['migrate', 'deploy'], databaseUrl);
}

/** The development seed is idempotent and synthetic (packages/database/prisma/seed.ts). */
export function seed(databaseUrl: string): void {
  runPrisma(['db', 'seed'], databaseUrl);
}
