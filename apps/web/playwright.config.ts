import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

/**
 * E2E tests run against the production build with API responses mocked at the
 * browser network layer (see e2e/support). Full-stack E2E against PostgreSQL/Redis
 * requires Docker and is tracked separately.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1672, height: 941 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm exec next start --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/login`,
    reuseExistingServer: !process.env.CI,
    env: { API_INTERNAL_URL: 'http://127.0.0.1:9', NEXT_TELEMETRY_DISABLED: '1' },
    timeout: 120_000,
  },
});
