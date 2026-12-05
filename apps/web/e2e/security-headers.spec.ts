import { expect, test } from '@playwright/test';
import { mockApi } from './support/mock-api';

declare global {
  interface Window {
    __cspViolations?: string[];
  }
}

test.describe('security headers (P01-144)', () => {
  test('serves a Content Security Policy and the hardening headers', async ({ request }) => {
    const response = await request.get('/login');
    const headers = response.headers();
    const csp = headers['content-security-policy'] ?? '';

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("connect-src 'self'");
    // Production build: React Refresh's eval allowance must not leak into it.
    expect(csp).not.toContain("'unsafe-eval'");
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
  });

  test('renders the dashboard, chat and Mermaid diagram without CSP violations', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        window.__cspViolations?.push(`${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    await mockApi(page);

    await page.goto('/dashboard');
    await page.getByRole('textbox', { name: 'Mensagem' }).fill('Mostre o fluxo');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByRole('img', { name: 'Diagrama' })).toBeVisible({ timeout: 20_000 });

    expect(await page.evaluate(() => window.__cspViolations)).toEqual([]);
  });
});
