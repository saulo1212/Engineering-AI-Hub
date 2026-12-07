import { defineConfig } from 'vitest/config';

/**
 * Integration tests against real Redis and PostgreSQL (Docker Compose).
 * Run with `pnpm test:integration` after `pnpm infra:up`. See docs/TESTING.md.
 */
export default defineConfig({
  test: {
    globals: true,
    include: ['test/integration/**/*.integration.spec.ts'],
    globalSetup: ['test/integration/global-setup.ts'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 180_000,
  },
});
