import { defineConfig } from 'vitest/config';

/**
 * Integration tests against real Redis (Docker Compose).
 * Run with `pnpm test:integration` after `pnpm infra:up`. See docs/TESTING.md.
 */
export default defineConfig({
  test: {
    globals: true,
    include: ['test/integration/**/*.integration.spec.ts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
