import { expect, test } from '@playwright/test';
import { mockApi } from './support/mock-api';

test.describe('authentication guard', () => {
  test('redirects unauthenticated visitors to the login page', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });
});

test.describe('dashboard (mocked API)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
  });

  test('renders the reference layout with explicit demonstration labels', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: /Olá, Rodrigo/ })).toBeVisible();
    await expect(page.getByText('Modo demonstração.')).toBeVisible();

    const agents = page.getByRole('region', { name: 'Agentes' }).getByRole('button');
    await expect(agents).toHaveCount(5);
    for (const name of [
      'Project Knowledge',
      'Onboarding Agent',
      'Planning Agent',
      'Impact Analyzer',
      'DevOps Agent',
    ]) {
      await expect(page.getByRole('button', { name: new RegExp(name) })).toBeVisible();
    }

    await expect(page.getByRole('button', { name: 'Selecionar projeto' })).toContainText(
      'Sites Diag',
    );
    const integrations = page.getByRole('region', { name: 'Integrações' });
    await expect(integrations.getByText('GitHub')).toBeVisible();
    await expect(integrations.getByText('Simulada').first()).toBeVisible();
    await expect(integrations.getByText('Conectada')).toHaveCount(0);
    await expect(
      page.getByRole('region', { name: 'Contexto indexado' }).getByText('Demonstração'),
    ).toBeVisible();
  });

  test('streams a demonstration answer and allows a new conversation', async ({
    page,
  }, testInfo) => {
    await page.goto('/dashboard');
    await page
      .getByRole('textbox', { name: 'Mensagem' })
      .fill('Como funciona a busca de unidades?');
    await page.getByRole('button', { name: 'Enviar' }).click();

    await expect(page.getByText('Como funciona a busca de unidades?')).toBeVisible();
    await expect(page.getByText('Resposta simulada')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Visão geral do fluxo (exemplo)' }),
    ).toBeVisible();
    await expect(page.getByText('Exemplo de fonte (demonstração)')).toBeVisible();
    // Mermaid is lazy-loaded (large chunk); allow for slower parallel runs.
    await expect(page.getByRole('img', { name: 'Diagrama' })).toBeVisible({ timeout: 20_000 });
    await page.screenshot({ path: testInfo.outputPath('chat.png'), fullPage: true });

    await page.getByRole('button', { name: 'Nova conversa' }).click();
    await expect(page.getByText('Como funciona a busca de unidades?')).toHaveCount(0);
  });

  test('switches the active agent from the cards', async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('button', { name: /DevOps Agent/ }).click();
    await expect(page.getByRole('region', { name: 'Conversa com DevOps Agent' })).toBeVisible();
  });

  test('navigates through the sidebar', async ({ page, isMobile }) => {
    await page.goto('/dashboard');
    if (isMobile) await page.getByRole('button', { name: 'Abrir menu' }).click();
    await page
      .getByRole('navigation', { name: 'Navegação principal' })
      .getByRole('link', { name: 'Integrações' })
      .click();
    await expect(page.getByRole('heading', { name: 'Integrações', level: 1 })).toBeVisible();
    await expect(page.getByText('OpenObserve')).toBeVisible();
  });

  test('captures the dashboard for visual review', async ({ page }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByText('3,4 mil')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('dashboard.png'), fullPage: true });
  });
});
