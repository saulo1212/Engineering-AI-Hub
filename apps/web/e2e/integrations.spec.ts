import { expect, type Page, test } from '@playwright/test';
import { mockApi, mockProject, PROJECT_ID } from './support/mock-api';

/** MOCKED API DATA — synthetic connection used by the configuration flow. */
const CONNECTION_ID = '0190a000-0000-7000-8000-0000000000c1';
const CONNECTIONS = `/api/v1/projects/${PROJECT_ID}/integrations/connections`;
const CONNECTION = `${CONNECTIONS}/${CONNECTION_ID}`;
const NOW = new Date().toISOString();

const createdConnection = {
  id: CONNECTION_ID,
  provider: 'GITHUB',
  name: 'GitHub sandbox',
  description: null,
  baseUrl: null,
  authenticationType: 'API_TOKEN',
  status: 'CONNECTING',
  accessMode: 'READ_ONLY',
  enabled: true,
  lastHealthCheckAt: null,
  lastErrorCode: null,
  credential: {
    secretProvider: 'env',
    secretReference: 'EAH_SECRET_GITHUB_SANDBOX',
    createdAt: NOW,
    rotatedAt: null,
  },
  createdAt: NOW,
  updatedAt: NOW,
};

/** Grants the integration-manager permissions and serves the connection routes. */
async function mockIntegrationManager(page: Page, createdBodies: unknown[]) {
  await mockApi(page);
  // Routes registered later take precedence over the generic mock.
  await page.route('**/api/v1/projects', (route) =>
    route.fulfill({
      json: { items: [mockProject(['integration.configure', 'integration.synchronize'])] },
    }),
  );
  await page.route(`**${CONNECTIONS}`, async (route) => {
    if (route.request().method() === 'POST') {
      createdBodies.push(route.request().postDataJSON());
      await route.fulfill({ status: 201, json: createdConnection });
      return;
    }
    await route.fulfill({ json: { items: [] } });
  });
  await page.route(`**${CONNECTION}`, (route) => route.fulfill({ json: createdConnection }));
  for (const path of ['sync-runs', 'repositories', 'discovered-repositories']) {
    await page.route(`**${CONNECTION}/${path}`, (route) => route.fulfill({ json: { items: [] } }));
  }
}

test.describe('integration configuration (mocked API)', () => {
  test('creates a GitHub connection from a credential reference and opens its details', async ({
    page,
  }) => {
    const createdBodies: unknown[] = [];
    await mockIntegrationManager(page, createdBodies);
    await page.goto('/integrations');

    await expect(page.getByText('Nenhuma conexão configurada')).toBeVisible();
    const github = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: 'GitHub' }) });
    await github.getByRole('button', { name: 'Configurar' }).click();

    const dialog = page.getByRole('dialog', { name: 'Conectar GitHub' });
    await dialog.getByLabel('Nome').fill('GitHub sandbox');
    await dialog.getByLabel('Referência da credencial').fill('EAH_SECRET_GITHUB_SANDBOX');
    await dialog.getByRole('button', { name: 'Criar integração' }).click();

    await expect(page).toHaveURL(new RegExp(`/integrations/connections/${CONNECTION_ID}$`));
    await expect(page.getByRole('heading', { name: 'GitHub sandbox' })).toBeVisible();
    await expect(page.getByText('Aguardando teste')).toBeVisible();
    await expect(page.getByText('EAH_SECRET_GITHUB_SANDBOX')).toBeVisible();
    await expect(page.getByText('Nenhum repositório descoberto')).toBeVisible();
    expect(createdBodies).toEqual([
      {
        provider: 'GITHUB',
        name: 'GitHub sandbox',
        credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
      },
    ]);
  });

  test('does not offer configuration to members without the permission', async ({ page }) => {
    await mockApi(page);
    await page.goto('/integrations');
    const github = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: 'GitHub' }) });
    const configure = github.getByRole('button', { name: 'Configurar' });
    await expect(configure).toHaveAttribute('aria-disabled', 'true');
    // Forced: the button is aria-disabled, and a click must still not open the dialog.
    await configure.click({ force: true });
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
