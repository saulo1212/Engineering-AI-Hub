'use client';

import { INTEGRATION_CATALOG } from '@eah/contracts';
import { Settings2 } from 'lucide-react';
import { DemoBadge } from '@/components/shared/demo-badge';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip } from '@/components/ui/tooltip';
import { useActiveProject, useIntegrations } from '@/hooks/use-api';
import { PROVIDER_ICONS, STATUS_PRESENTATION } from './integration-visuals';

const CATEGORY_LABELS = {
  SOURCE_CODE: 'Código-fonte',
  WORK_TRACKING: 'Demandas',
  DOCUMENTATION: 'Documentação',
  OPERATIONS: 'Operações',
} as const;

export function IntegrationCatalog() {
  const { project } = useActiveProject();
  const integrations = useIntegrations(project?.id);
  const byProvider = new Map((integrations.data?.items ?? []).map((item) => [item.provider, item]));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Integrações</h1>
          <p className="text-muted-foreground">
            Catálogo de integrações corporativas{project ? ` para ${project.name}` : ''}. Conectores
            reais serão implementados a partir da Fase 02.
          </p>
        </div>
        {integrations.data?.mode === 'demo' ? <DemoBadge label="Status simulados" /> : null}
      </header>
      {integrations.isLoading || !project ? (
        <Skeleton className="h-64" />
      ) : integrations.isError ? (
        <ErrorState error={integrations.error} onRetry={() => integrations.refetch()} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {INTEGRATION_CATALOG.map((definition) => {
            const Icon = PROVIDER_ICONS[definition.provider];
            const status =
              STATUS_PRESENTATION[byProvider.get(definition.provider)?.status ?? 'NOT_CONFIGURED'];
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
                  <h2 className="font-semibold">{definition.name}</h2>
                  <p className="text-xs text-subtle-foreground">
                    {CATEGORY_LABELS[definition.category]}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">{definition.description}</p>
                <Tooltip
                  content={`Configuração disponível na Fase ${String(definition.plannedPhase).padStart(2, '0')}`}
                >
                  <Button variant="secondary" size="sm" aria-disabled="true" className="w-full">
                    <Settings2 aria-hidden="true" /> Configurar
                  </Button>
                </Tooltip>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
