'use client';

import {
  CONNECTION_PROVIDERS,
  type ConnectionProvider,
  INTEGRATION_CATALOG,
  type IntegrationProvider,
} from '@eah/contracts';
import { ChevronRight, Plug, Settings2 } from 'lucide-react';
import Link from 'next/link';
import { DemoBadge } from '@/components/shared/demo-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveProject, useIntegrations } from '@/hooks/use-api';
import { useConnections } from '@/hooks/use-integration-connections';
import { formatRelativeTime } from '@/lib/format';
import { CONNECTION_STATUS_PRESENTATION } from './connection-presentation';
import { CreateConnectionDialog } from './create-connection-dialog';
import { PROVIDER_ICONS, STATUS_PRESENTATION } from './integration-visuals';
import { PermissionButton } from './permission-button';

const CATEGORY_LABELS = {
  SOURCE_CODE: 'Código-fonte',
  WORK_TRACKING: 'Demandas',
  DOCUMENTATION: 'Documentação',
  OPERATIONS: 'Operações',
} as const;

const CONFIGURE_PERMISSION_REASON = 'Requer a permissão de configurar integrações.';

function isConfigurable(provider: IntegrationProvider): provider is ConnectionProvider {
  return (CONNECTION_PROVIDERS as readonly string[]).includes(provider);
}

export function IntegrationCatalog() {
  const { project } = useActiveProject();
  const integrations = useIntegrations(project?.id);
  const byProvider = new Map((integrations.data?.items ?? []).map((item) => [item.provider, item]));
  const canConfigure = project?.permissions.includes('integration.configure') ?? false;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Integrações</h1>
          <p className="text-muted-foreground">
            Integrações corporativas{project ? ` de ${project.name}` : ''}. Todo acesso é somente
            leitura e as credenciais ficam no servidor.
          </p>
        </div>
        {integrations.data?.mode === 'demo' ? <DemoBadge label="Status simulados" /> : null}
      </header>
      {project ? <ConnectionList projectId={project.id} /> : null}
      {integrations.isLoading || !project ? (
        <Skeleton className="h-64" />
      ) : integrations.isError ? (
        <ErrorState error={integrations.error} onRetry={() => integrations.refetch()} />
      ) : (
        <section aria-labelledby="catalog-title" className="space-y-3">
          <h2 id="catalog-title" className="text-lg font-semibold">
            Catálogo
          </h2>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {INTEGRATION_CATALOG.map((definition) => {
              const Icon = PROVIDER_ICONS[definition.provider];
              const status =
                STATUS_PRESENTATION[
                  byProvider.get(definition.provider)?.status ?? 'NOT_CONFIGURED'
                ];
              return (
                <li
                  key={definition.provider}
                  className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5"
                >
                  <div className="flex items-center justify-between">
                    <Icon aria-hidden="true" className="size-6 text-muted-foreground" />
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold">{definition.name}</h3>
                    <p className="text-xs text-subtle-foreground">
                      {CATEGORY_LABELS[definition.category]}
                    </p>
                  </div>
                  <p className="flex-1 text-sm text-muted-foreground">{definition.description}</p>
                  {isConfigurable(definition.provider) && canConfigure ? (
                    <CreateConnectionDialog
                      projectId={project.id}
                      trigger={
                        <DialogTrigger asChild>
                          <Button variant="secondary" size="sm" className="w-full">
                            <Settings2 aria-hidden="true" /> Configurar
                          </Button>
                        </DialogTrigger>
                      }
                    />
                  ) : (
                    <PermissionButton
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      unavailableReason={
                        isConfigurable(definition.provider)
                          ? CONFIGURE_PERMISSION_REASON
                          : `Configuração prevista para a Fase ${String(definition.plannedPhase).padStart(2, '0')}`
                      }
                    >
                      <Settings2 aria-hidden="true" /> Configurar
                    </PermissionButton>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function ConnectionList({ projectId }: { readonly projectId: string }) {
  const connections = useConnections(projectId);
  const items = connections.data?.items ?? [];
  return (
    <Card aria-labelledby="connections-title">
      <CardHeader>
        <CardTitle id="connections-title">
          <Plug aria-hidden="true" className="size-5 text-primary" /> Conexões configuradas
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        {connections.isLoading ? (
          <Skeleton className="h-16" />
        ) : connections.isError ? (
          <ErrorState error={connections.error} onRetry={() => connections.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Plug}
            title="Nenhuma conexão configurada"
            description="Configure o GitHub no catálogo abaixo para conectar repositórios a este projeto."
            className="py-6"
          />
        ) : (
          <ul className="divide-y divide-border/60">
            {items.map((connection) => {
              const Icon = PROVIDER_ICONS[connection.provider];
              const status = CONNECTION_STATUS_PRESENTATION[connection.status];
              return (
                <li key={connection.id}>
                  <Link
                    href={`/integrations/connections/${connection.id}`}
                    className="flex items-center gap-3 rounded-control px-2 py-3 hover:bg-surface-elevated"
                  >
                    <Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block truncate font-medium">{connection.name}</span>
                      <span className="block text-xs text-subtle-foreground">
                        {connection.lastHealthCheckAt
                          ? `Verificada ${formatRelativeTime(connection.lastHealthCheckAt)}`
                          : 'Ainda não testada'}
                      </span>
                    </span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
