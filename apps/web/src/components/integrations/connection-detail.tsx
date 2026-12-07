'use client';

import type { IntegrationConnection, PermissionCode, Project } from '@eah/contracts';
import {
  ArrowLeft,
  CircleAlert,
  KeyRound,
  PlugZap,
  Power,
  PowerOff,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveProject } from '@/hooks/use-api';
import {
  useConnection,
  useProjectRepositories,
  useSetConnectionEnabled,
  useTestConnection,
} from '@/hooks/use-integration-connections';
import { ApiError } from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/format';
import { useNotify } from '@/stores/notification-store';
import { CONNECTION_STATUS_PRESENTATION, describeErrorCode } from './connection-presentation';
import { RevokeCredentialDialog, RotateCredentialDialog } from './credential-dialogs';
import { PROVIDER_ICONS } from './integration-visuals';
import { PermissionButton } from './permission-button';
import { RepositorySelection } from './repository-selection';
import { SyncRunsPanel } from './sync-runs-panel';

const PERMISSION_LABELS: Readonly<Partial<Record<PermissionCode, string>>> = {
  'integration.configure': 'Requer a permissão de configurar integrações.',
  'integration.synchronize': 'Requer a permissão de sincronizar integrações.',
};

function missingPermission(project: Project, permission: PermissionCode): string | null {
  return project.permissions.includes(permission)
    ? null
    : (PERMISSION_LABELS[permission] ?? 'Permissão insuficiente.');
}

/** Why the connection cannot reach the provider right now, if it cannot. */
function connectionBlocker(connection: IntegrationConnection): string | null {
  if (!connection.enabled) return 'A integração está desabilitada.';
  if (!connection.credential) return 'Configure uma credencial antes.';
  return null;
}

export function ConnectionDetail({ connectionId }: { readonly connectionId: string }) {
  const { project, isLoading: projectLoading } = useActiveProject();
  const connection = useConnection(project?.id, connectionId);

  if (projectLoading || !project || connection.isLoading) return <Skeleton className="h-96" />;
  if (connection.isError || !connection.data) {
    return (
      <div className="space-y-6">
        <BackLink />
        <ErrorState
          error={connection.error}
          title="Integração não encontrada ou sem acesso neste projeto"
        />
      </div>
    );
  }
  return <ConnectionDetailView project={project} connection={connection.data} />;
}

function BackLink() {
  return (
    <Link
      href="/integrations"
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden="true" className="size-4" /> Integrações
    </Link>
  );
}

function ConnectionDetailView({
  project,
  connection,
}: {
  readonly project: Project;
  readonly connection: IntegrationConnection;
}) {
  const notify = useNotify();
  const test = useTestConnection(project.id, connection.id);
  const setEnabled = useSetConnectionEnabled(project.id, connection.id);
  const repositories = useProjectRepositories(project.id, connection.id);
  const Icon = PROVIDER_ICONS[connection.provider];
  const status = CONNECTION_STATUS_PRESENTATION[connection.status];
  const configureReason = missingPermission(project, 'integration.configure');
  const blocker = connectionBlocker(connection);
  const selectedRepositories = repositories.data?.items ?? [];

  const runTest = async () => {
    try {
      const result = await test.mutateAsync();
      notify(
        result.succeeded
          ? {
              tone: 'success',
              title: 'Conexão validada',
              ...(result.accountLogin
                ? { description: `Autenticada como ${result.accountLogin}.` }
                : {}),
            }
          : {
              tone: 'danger',
              title: 'Falha no teste de conexão',
              description: result.connection.lastErrorCode
                ? describeErrorCode(result.connection.lastErrorCode)
                : undefined,
            },
      );
    } catch (error) {
      notify({
        tone: 'danger',
        title: 'Não foi possível testar a conexão',
        description: error instanceof ApiError ? error.message : undefined,
      });
    }
  };

  const toggleEnabled = async () => {
    const enable = !connection.enabled;
    try {
      await setEnabled.mutateAsync(enable);
      notify({
        tone: 'success',
        title: enable ? 'Integração habilitada' : 'Integração desabilitada',
      });
    } catch (error) {
      notify({
        tone: 'danger',
        title: 'Não foi possível alterar a integração',
        description: error instanceof ApiError ? error.message : undefined,
      });
    }
  };

  return (
    <div className="space-y-6">
      <BackLink />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-card bg-surface-elevated ring-1 ring-border">
            <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
          </span>
          <div className="min-w-0 space-y-1">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{connection.name}</h1>
            <p className="text-muted-foreground">
              {connection.description ?? 'GitHub'} · {project.name}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Badge tone={status.tone}>{status.label}</Badge>
              <Badge>
                <ShieldCheck aria-hidden="true" className="size-3" /> Somente leitura
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <PermissionButton
            variant="secondary"
            unavailableReason={configureReason ?? blocker ?? (test.isPending ? 'Testando…' : null)}
            onClick={runTest}
          >
            <PlugZap aria-hidden="true" /> {test.isPending ? 'Testando…' : 'Testar conexão'}
          </PermissionButton>
          <PermissionButton
            variant="secondary"
            unavailableReason={configureReason ?? (setEnabled.isPending ? 'Salvando…' : null)}
            onClick={toggleEnabled}
          >
            {connection.enabled ? (
              <>
                <PowerOff aria-hidden="true" /> Desabilitar
              </>
            ) : (
              <>
                <Power aria-hidden="true" /> Habilitar
              </>
            )}
          </PermissionButton>
        </div>
      </header>

      {connection.lastErrorCode && connection.status === 'ERROR' ? (
        <div
          role="alert"
          className="flex gap-3 rounded-card bg-danger/10 p-4 text-sm text-danger ring-1 ring-danger/25"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Última verificação falhou</p>
            <p>{describeErrorCode(connection.lastErrorCode)}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card aria-labelledby="connection-details-title">
          <CardHeader>
            <CardTitle id="connection-details-title">Detalhes</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">URL da API</dt>
                <dd className="break-all font-mono">
                  {connection.baseUrl ?? 'https://api.github.com'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Última verificação</dt>
                <dd>
                  {connection.lastHealthCheckAt
                    ? formatRelativeTime(connection.lastHealthCheckAt)
                    : 'Nunca testada'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Criada</dt>
                <dd>{formatRelativeTime(connection.createdAt)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card aria-labelledby="credential-title">
          <CardHeader>
            <CardTitle id="credential-title">
              <KeyRound aria-hidden="true" className="size-5 text-primary" /> Credencial
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {connection.credential ? (
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Referência</dt>
                  <dd className="break-all font-mono">{connection.credential.secretReference}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Origem</dt>
                  <dd>Variável de ambiente do servidor</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Atualizada</dt>
                  <dd>
                    {formatRelativeTime(
                      connection.credential.rotatedAt ?? connection.credential.createdAt,
                    )}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-warning">
                Sem credencial ativa. Configure uma nova referência para voltar a sincronizar.
              </p>
            )}
            <p className="text-xs text-subtle-foreground">
              O valor do token nunca é exibido nem enviado ao navegador.
            </p>
            <div className="flex flex-wrap gap-2">
              {configureReason ? (
                <PermissionButton variant="secondary" size="sm" unavailableReason={configureReason}>
                  <KeyRound aria-hidden="true" /> Atualizar
                </PermissionButton>
              ) : (
                <RotateCredentialDialog
                  projectId={project.id}
                  connectionId={connection.id}
                  trigger={
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm">
                        <KeyRound aria-hidden="true" />{' '}
                        {connection.credential ? 'Atualizar' : 'Configurar'}
                      </Button>
                    </DialogTrigger>
                  }
                />
              )}
              {connection.credential ? (
                configureReason ? (
                  <PermissionButton variant="ghost" size="sm" unavailableReason={configureReason}>
                    <Trash2 aria-hidden="true" /> Revogar
                  </PermissionButton>
                ) : (
                  <RevokeCredentialDialog
                    projectId={project.id}
                    connectionId={connection.id}
                    trigger={
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 aria-hidden="true" /> Revogar
                        </Button>
                      </DialogTrigger>
                    }
                  />
                )
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card aria-labelledby="synced-repositories-title">
          <CardHeader>
            <CardTitle id="synced-repositories-title">Em uso pelo projeto</CardTitle>
          </CardHeader>
          <CardContent>
            {repositories.isLoading ? (
              <Skeleton className="h-20" />
            ) : repositories.isError ? (
              <ErrorState error={repositories.error} onRetry={() => repositories.refetch()} />
            ) : selectedRepositories.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum repositório selecionado.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {selectedRepositories.map((repository) => (
                  <li key={repository.id}>
                    <span className="block truncate font-medium">{repository.fullName}</span>
                    <span className="text-xs text-subtle-foreground">
                      {repository.branches.length > 0
                        ? `${repository.branches.length} branch(es) sincronizada(s)`
                        : 'Aguardando sincronização'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <RepositorySelection
          projectId={project.id}
          connectionId={connection.id}
          unavailableReason={configureReason}
        />
        <SyncRunsPanel
          projectId={project.id}
          connectionId={connection.id}
          unavailableReason={missingPermission(project, 'integration.synchronize') ?? blocker}
          hasSelectedRepositories={selectedRepositories.length > 0}
        />
      </div>
    </div>
  );
}
