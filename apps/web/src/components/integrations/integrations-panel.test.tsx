import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, renderWithProviders } from '@/test/render';
import { IntegrationsPanel } from './integrations-panel';

const PROJECT_ID = '0190a000-0000-7000-8000-000000000021';

function mockIntegrations(body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse(body)),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('IntegrationsPanel', () => {
  it('labels demonstration integrations as simulated and never as connected', async () => {
    mockIntegrations({
      mode: 'demo',
      items: [
        {
          provider: 'GITHUB',
          name: 'GitHub',
          category: 'SOURCE_CODE',
          description: 'x',
          status: 'SIMULATED',
          lastSyncAt: new Date().toISOString(),
          plannedPhase: 2,
        },
        {
          provider: 'OPENOBSERVE',
          name: 'OpenObserve',
          category: 'OPERATIONS',
          description: 'x',
          status: 'NOT_CONFIGURED',
          lastSyncAt: null,
          plannedPhase: 8,
        },
      ],
    });
    renderWithProviders(<IntegrationsPanel projectId={PROJECT_ID} />);
    expect(await screen.findByText('GitHub')).toBeInTheDocument();
    expect(screen.getByText('Simulada')).toBeInTheDocument();
    expect(screen.getByText('Simuladas')).toBeInTheDocument();
    expect(screen.queryByText('Conectada')).not.toBeInTheDocument();
  });

  it('shows live catalog entries as not configured', async () => {
    mockIntegrations({
      mode: 'live',
      items: [
        {
          provider: 'OPENOBSERVE',
          name: 'OpenObserve',
          category: 'OPERATIONS',
          description: 'x',
          status: 'NOT_CONFIGURED',
          lastSyncAt: null,
          plannedPhase: 8,
        },
      ],
    });
    renderWithProviders(<IntegrationsPanel projectId={PROJECT_ID} />);
    expect(await screen.findByText('OpenObserve')).toBeInTheDocument();
    expect(screen.getByText('Não configurada')).toBeInTheDocument();
    expect(screen.queryByText('Simuladas')).not.toBeInTheDocument();
  });

  it('shows a safe error with the correlation ID when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(
          {
            error: {
              code: 'INTERNAL_ERROR',
              message: 'Erro interno.',
              correlationId: 'corr-12345678',
            },
          },
          500,
        ),
      ),
    );
    renderWithProviders(<IntegrationsPanel projectId={PROJECT_ID} />);
    expect(await screen.findByText('Erro interno.')).toBeInTheDocument();
    expect(screen.getByText(/corr-12345678/)).toBeInTheDocument();
  });
});
