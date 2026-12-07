import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { respond, stubApi } from '@/test/fetch-routes';
import {
  CONNECTION_API,
  CONNECTION_ID,
  connection,
  discoveredRepository,
  MANAGER_PERMISSIONS,
  NOW_ISO,
  project,
  VIEWER_PERMISSIONS,
} from '@/test/integration-fixtures';
import { renderWithProviders } from '@/test/render';
import { ConnectionDetail } from './connection-detail';

beforeEach(() => {
  useWorkspaceStore.setState({ selectedProjectId: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function baseRoutes(permissions = MANAGER_PERMISSIONS, current = connection()) {
  return {
    'GET /api/v1/projects': respond({ items: [project(permissions)] }),
    [`GET ${CONNECTION_API}`]: respond(current),
    [`GET ${CONNECTION_API}/repositories`]: respond({ items: [] }),
    [`GET ${CONNECTION_API}/sync-runs`]: respond({ items: [] }),
    [`GET ${CONNECTION_API}/discovered-repositories`]: respond({
      items: [
        discoveredRepository('101', 'acme/sites-api', true),
        discoveredRepository('102', 'acme/sites-web', false),
      ],
    }),
  };
}

describe('ConnectionDetail', () => {
  it('explains the last connector error without exposing provider details', async () => {
    stubApi(
      baseRoutes(
        MANAGER_PERMISSIONS,
        connection({ status: 'ERROR', lastErrorCode: 'authentication' }),
      ),
    );
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Última verificação falhou');
    expect(alert).toHaveTextContent(/recusou a credencial/);
    expect(screen.getByText('EAH_SECRET_GITHUB_SANDBOX')).toBeInTheDocument();
  });

  it('keeps write actions visible but unavailable for read-only members', async () => {
    const { requests } = stubApi(baseRoutes(VIEWER_PERMISSIONS));
    const user = userEvent.setup();
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    const testButton = await screen.findByRole('button', { name: /Testar conexão/ });
    expect(testButton).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: /Descobrir repositórios/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(await screen.findByRole('checkbox', { name: /acme\/sites-web/ })).toBeDisabled();

    await user.click(testButton);
    expect(requests.filter((request) => request.method !== 'GET')).toHaveLength(0);
  });

  it('tests the connection and reports the authenticated account', async () => {
    const { requests } = stubApi({
      ...baseRoutes(),
      [`POST ${CONNECTION_API}/test`]: respond({
        connection: connection(),
        succeeded: true,
        accountLogin: 'sandbox-bot',
        checkedAt: NOW_ISO,
      }),
    });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    await user.click(await screen.findByRole('button', { name: /Testar conexão/ }));
    expect(await screen.findByText('Conexão validada')).toBeInTheDocument();
    expect(screen.getByText('Autenticada como sandbox-bot.')).toBeInTheDocument();
    expect(requests).toContainEqual({
      method: 'POST',
      path: `${CONNECTION_API}/test`,
      body: undefined,
    });
  });

  it('saves the repository selection as the full list of external ids', async () => {
    const { requests } = stubApi({
      ...baseRoutes(),
      [`PUT ${CONNECTION_API}/repositories`]: respond({ items: [] }),
    });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    const save = await screen.findByRole('button', { name: /Salvar seleção/ });
    expect(save).toHaveAttribute('aria-disabled', 'true');
    await user.click(await screen.findByRole('checkbox', { name: /acme\/sites-web/ }));
    expect(save).not.toHaveAttribute('aria-disabled');
    await user.click(save);

    await waitFor(() =>
      expect(requests).toContainEqual({
        method: 'PUT',
        path: `${CONNECTION_API}/repositories`,
        body: { externalIds: ['101', '102'] },
      }),
    );
    expect(await screen.findByText('Seleção de repositórios salva')).toBeInTheDocument();
  });

  it('requires a selection before incremental sync and starts discovery', async () => {
    const { requests } = stubApi({
      ...baseRoutes(),
      [`POST ${CONNECTION_API}/sync`]: respond(
        {
          id: '0190a000-0000-7000-8000-0000000000e1',
          connectionId: CONNECTION_ID,
          type: 'DISCOVERY',
          status: 'PENDING',
          processedItems: 0,
          failedItems: 0,
          errorCode: null,
          startedAt: null,
          completedAt: null,
          createdAt: NOW_ISO,
        },
        202,
      ),
    });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    const sync = await screen.findByRole('button', { name: /^Sincronizar$/ });
    expect(sync).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('button', { name: /Descobrir repositórios/ }));

    await waitFor(() =>
      expect(requests).toContainEqual({
        method: 'POST',
        path: `${CONNECTION_API}/sync`,
        body: { type: 'DISCOVERY' },
      }),
    );
  });

  it('confirms before revoking the credential', async () => {
    const { requests } = stubApi({
      ...baseRoutes(),
      [`DELETE ${CONNECTION_API}/credential`]: respond(connection({ credential: null })),
    });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);

    await user.click(await screen.findByRole('button', { name: 'Revogar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Revogar credencial?' });
    expect(requests.some((request) => request.method === 'DELETE')).toBe(false);
    await user.click(within(dialog).getByRole('button', { name: 'Revogar credencial' }));

    expect(await screen.findByText('Credencial revogada')).toBeInTheDocument();
    expect(requests).toContainEqual({
      method: 'DELETE',
      path: `${CONNECTION_API}/credential`,
      body: undefined,
    });
  });

  it('shows a not-found state for connections outside the project', async () => {
    stubApi({ 'GET /api/v1/projects': respond({ items: [project(MANAGER_PERMISSIONS)] }) });
    renderWithProviders(<ConnectionDetail connectionId={CONNECTION_ID} />);
    expect(
      await screen.findByText('Integração não encontrada ou sem acesso neste projeto'),
    ).toBeInTheDocument();
  });
});
