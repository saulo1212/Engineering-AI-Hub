import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'prisma/config';

// Prisma 7 does not load .env files automatically: load the monorepo root .env for
// local development. Variables already set in the environment take precedence.
const rootEnvFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (process.env.NODE_ENV !== 'production' && existsSync(rootEnvFile)) {
  process.loadEnvFile(rootEnvFile);
}

// A placeholder is used only so that `prisma generate` works without a database;
// commands that connect (migrate, seed) fail when DATABASE_URL is not configured.
const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://unset:unset@localhost:5432/unset';

export default defineConfig({
  schema: 'prisma/schema',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl,
  },
});
