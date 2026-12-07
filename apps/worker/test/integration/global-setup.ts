import { createPrismaClient } from '@eah/database';
import { resolveTestDatabase, runPrisma } from './support/test-database.js';

/**
 * Prepares the dedicated test database without destroying anything: creates it when
 * missing, applies pending migrations and runs the idempotent synthetic seed.
 */
export default async function setup(): Promise<void> {
  const database = resolveTestDatabase();
  const maintenance = createPrismaClient({
    connectionString: database.maintenanceUrl,
    maxConnections: 1,
  });
  try {
    const rows = await maintenance.$queryRaw<{ exists: boolean }[]>`
      SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = ${database.name}) AS "exists"`;
    if (!rows[0]?.exists) {
      // Identifiers cannot be bound; the name was validated in resolveTestDatabase().
      await maintenance.$executeRawUnsafe(`CREATE DATABASE "${database.name}"`);
    }
  } finally {
    await maintenance.$disconnect();
  }
  runPrisma(['migrate', 'deploy'], database.url);
  runPrisma(['db', 'seed'], database.url);
}
