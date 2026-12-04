'use client';

import { Blocks } from 'lucide-react';
import Link from 'next/link';
import { DemoBadge } from '@/components/shared/demo-badge';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useIntegrations } from '@/hooks/use-api';
import { formatRelativeTime } from '@/lib/format';
import { PROVIDER_ICONS, STATUS_PRESENTATION } from './integration-visuals';

const ROW_SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5'] as const;

export function IntegrationsPanel({ projectId }: { readonly projectId: string | undefined }) {
  const integrations = useIntegrations(projectId);
  const items = integrations.data?.items ?? [];
  const isDemo = integrations.data?.mode === 'demo';
  const visible = isDemo ? items.filter((item) => item.status !== 'NOT_CONFIGURED') : items;

  return (
    <Card aria-labelledby="integrations-title">
      <CardHeader>
        <CardTitle id="integrations-title">
          <Blocks aria-hidden="true" className="size-5 text-primary" /> Integrações
        </CardTitle>
        {isDemo ? <DemoBadge label="Simuladas" /> : null}
      </CardHeader>
      <CardContent className="pt-3">
        {integrations.isLoading || !projectId ? (
          <div className="space-y-3" aria-busy="true">
            {ROW_SKELETON_KEYS.map((key) => (
              <Skeleton key={key} className="h-8" />
            ))}
          </div>
        ) : integrations.isError ? (
          <ErrorState error={integrations.error} onRetry={() => integrations.refetch()} />
        ) : (
          <ul className="divide-y divide-border/60">
            {visible.map((integration) => {
              const Icon = PROVIDER_ICONS[integration.provider];
              const status = STATUS_PRESENTATION[integration.status];
              return (
                <li key={integration.provider} className="flex items-center gap-3 py-2.5">
                  <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
                  <span className="flex-1 text-sm">
                    {integration.name}
                    {integration.lastSyncAt ? (
                      <span className="block text-xs text-subtle-foreground">
                        Sincronização {formatRelativeTime(integration.lastSyncAt)}
                      </span>
                    ) : null}
                  </span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}
        <Link
          href="/integrations"
          className="mt-3 inline-block text-xs text-[#c4b5fd] hover:underline"
        >
          Ver catálogo de integrações
        </Link>
      </CardContent>
    </Card>
  );
}
