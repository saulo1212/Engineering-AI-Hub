import { createPrismaClient } from '@eah/database';
import { migrateDeploy, seed } from './support/database-commands.js';
import { resolveIntegrationEnv } from './support/integration-env.js';

/**
 * Prepares the dedicated test database without destroying anything: creates it when
 * missing, applies pending migrations and runs the idempotent synthetic seed. Tests
 * create their own rows with unique suffixes instead of truncating tables.
 */
export default async function setup(): Promise<void> {
  const env = resolveIntegrationEnv();
  const maintenance = createPrismaClient({
    connectionString: env.maintenanceDatabaseUrl,
    maxConnections: 1,
  });
  try {
    const rows = await maintenance.$queryRaw<{ exists: boolean }[]>`
      SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = ${env.databaseName}) AS "exists"`;
    if (!rows[0]?.exists) {
      // Identifiers cannot be bound as parameters; the name was validated against
      // /^[a-z][a-z0-9_]{0,50}_test$/ in resolveIntegrationEnv().
      await maintenance.$executeRawUnsafe(`CREATE DATABASE "${env.databaseName}"`);
    }
  } finally {
    await maintenance.$disconnect();
  }

  migrateDeploy(env.databaseUrl);
  seed(env.databaseUrl);
}
