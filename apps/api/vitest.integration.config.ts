import { defineConfig } from 'vitest/config';

/**
 * Integration tests against real PostgreSQL and Redis (Docker Compose).
 * Run with `pnpm test:integration` after `pnpm infra:up`. See docs/TESTING.md.
 */
export default defineConfig({
  test: {
    globals: true,
    include: ['test/integration/**/*.integration.spec.ts'],
    globalSetup: ['test/integration/global-setup.ts'],
    // Files share one database; serial execution keeps failures easy to diagnose.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 180_000,
  },
});
