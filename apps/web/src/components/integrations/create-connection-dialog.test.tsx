import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui/button';
import { DialogTrigger } from '@/components/ui/dialog';
import { respond, stubApi } from '@/test/fetch-routes';
import { API, connection, PROJECT_ID } from '@/test/integration-fixtures';
import { renderWithProviders } from '@/test/render';
import { CreateConnectionDialog } from './create-connection-dialog';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  vi.unstubAllGlobals();
  push.mockReset();
});

function renderDialog() {
  renderWithProviders(
    <CreateConnectionDialog
      projectId={PROJECT_ID}
      trigger={
        <DialogTrigger asChild>
          <Button>Configurar</Button>
        </DialogTrigger>
      }
    />,
  );
}

describe('CreateConnectionDialog', () => {
  it('sends only the credential reference and omits empty optional fields', async () => {
    const created = connection({ status: 'CONNECTING', lastHealthCheckAt: null });
    const { requests } = stubApi({ [`POST ${API}`]: respond(created, 201) });
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole('button', { name: 'Configurar' }));
    await user.type(screen.getByLabelText('Nome'), 'GitHub sandbox');
    const reference = screen.getByLabelText('Referência da credencial');
    await user.clear(reference);
    await user.type(reference, 'EAH_SECRET_GITHUB_SANDBOX');
    await user.click(screen.getByRole('button', { name: 'Criar integração' }));

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(`/integrations/connections/${created.id}`),
    );
    expect(requests).toContainEqual({
      method: 'POST',
      path: API,
      body: {
        provider: 'GITHUB',
        name: 'GitHub sandbox',
        credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
      },
    });
    expect(await screen.findByText('Integração criada')).toBeInTheDocument();
  });

  it('rejects a pasted token instead of a reference, without calling the API', async () => {
    const { requests } = stubApi({});
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole('button', { name: 'Configurar' }));
    await user.type(screen.getByLabelText('Nome'), 'GitHub sandbox');
    const reference = screen.getByLabelText('Referência da credencial');
    await user.clear(reference);
    await user.type(reference, 'github_pat_11ABCDEF');
    await user.type(screen.getByLabelText(/URL da API/), 'http://github.example.com');
    await user.click(screen.getByRole('button', { name: 'Criar integração' }));

    expect(await screen.findByText(/prefixo EAH_SECRET_/)).toBeInTheDocument();
    expect(screen.getByText(/URL HTTPS/)).toBeInTheDocument();
    expect(reference).toHaveAttribute('aria-invalid', 'true');
    expect(requests).toHaveLength(0);
  });

  it('shows the safe API message when creation is rejected', async () => {
    stubApi({
      [`POST ${API}`]: respond(
        {
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Host não permitido para integrações.',
            correlationId: 'corr-create-1',
          },
        },
        400,
      ),
    });
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole('button', { name: 'Configurar' }));
    await user.type(screen.getByLabelText('Nome'), 'GitHub Enterprise');
    await user.type(screen.getByLabelText(/URL da API/), 'https://ghe.example.com/api/v3');
    const reference = screen.getByLabelText('Referência da credencial');
    await user.clear(reference);
    await user.type(reference, 'EAH_SECRET_GHE');
    await user.click(screen.getByRole('button', { name: 'Criar integração' }));

    expect(await screen.findByText('Host não permitido para integrações.')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
