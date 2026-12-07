'use client';

import type { SyncType } from '@eah/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { History, RefreshCw, Search } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { queryKeys } from '@/hooks/use-api';
import {
  connectionKeys,
  isRunActive,
  useStartSync,
  useSyncRuns,
} from '@/hooks/use-integration-connections';
import { ApiError } from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/format';
import { useNotify } from '@/stores/notification-store';
import {
  describeErrorCode,
  SYNC_STATUS_PRESENTATION,
  SYNC_TYPE_LABELS,
} from './connection-presentation';
import { PermissionButton } from './permission-button';

/** How many past runs are listed; the API returns the most recent first. */
const VISIBLE_RUNS = 10;

interface SyncRunsPanelProps {
  readonly projectId: string;
  readonly connectionId: string;
  /** Null when synchronization may start; otherwise the reason it cannot. */
  readonly unavailableReason: string | null;
  readonly hasSelectedRepositories: boolean;
}

export function SyncRunsPanel({
  projectId,
  connectionId,
  unavailableReason,
  hasSelectedRepositories,
}: SyncRunsPanelProps) {
  const runs = useSyncRuns(projectId, connectionId);
  const start = useStartSync(projectId, connectionId);
  const notify = useNotify();
  const items = runs.data?.items ?? [];
  const activeRun = items.find(isRunActive);
  useRefreshWhenRunsFinish(projectId, connectionId, Boolean(activeRun), runs.isSuccess);

  const startRun = async (type: SyncType) => {
    try {
      await start.mutateAsync(type);
      notify({ tone: 'neutral', title: `${SYNC_TYPE_LABELS[type]} enfileirada` });
    } catch (error) {
      notify({
        tone: 'danger',
        title: 'Não foi possível iniciar a sincronização',
        description: error instanceof ApiError ? error.message : undefined,
      });
    }
  };

  const busyReason = activeRun ? 'Aguarde a execução em andamento terminar.' : null;
  const runReason = unavailableReason ?? busyReason ?? (start.isPending ? 'Enviando…' : null);
  const incrementalReason =
    runReason ?? (hasSelectedRepositories ? null : 'Selecione ao menos um repositório.');

  return (
    <Card aria-labelledby="sync-runs-title">
      <CardHeader className="flex-wrap">
        <CardTitle id="sync-runs-title">
          <History aria-hidden="true" className="size-5 text-primary" /> Sincronização
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          <PermissionButton
            variant="secondary"
            size="sm"
            unavailableReason={runReason}
            onClick={() => startRun('DISCOVERY')}
          >
            <Search aria-hidden="true" /> Descobrir repositórios
          </PermissionButton>
          <PermissionButton
            size="sm"
            unavailableReason={incrementalReason}
            onClick={() => startRun('INCREMENTAL')}
          >
            <RefreshCw aria-hidden="true" /> Sincronizar
          </PermissionButton>
        </div>
      </CardHeader>
      <CardContent>
        {runs.isLoading ? (
          <Skeleton className="h-24" />
        ) : runs.isError ? (
          <ErrorState error={runs.error} onRetry={() => runs.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={History}
            title="Nenhuma execução"
            description="Comece pela descoberta para listar os repositórios que a credencial enxerga."
            className="py-8"
          />
        ) : (
          <ol className="divide-y divide-border/60" aria-live="polite">
            {items.slice(0, VISIBLE_RUNS).map((run) => {
              const status = SYNC_STATUS_PRESENTATION[run.status];
              return (
                <li key={run.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 py-3">
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{SYNC_TYPE_LABELS[run.type]}</p>
                    <p className="text-xs text-subtle-foreground">
                      {formatRelativeTime(run.createdAt)} · {run.processedItems} processado(s)
                      {run.failedItems > 0 ? ` · ${run.failedItems} com falha` : ''}
                    </p>
                    {run.errorCode ? (
                      <p className="mt-1 text-xs text-danger">{describeErrorCode(run.errorCode)}</p>
                    ) : null}
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * When the last active run finishes, the worker has changed the connection status, the
 * discovered repositories and the branches: refresh them and the catalog.
 */
function useRefreshWhenRunsFinish(
  projectId: string,
  connectionId: string,
  hasActiveRun: boolean,
  loaded: boolean,
) {
  const queryClient = useQueryClient();
  const wasActive = useRef(false);
  useEffect(() => {
    if (!loaded) return;
    if (wasActive.current && !hasActiveRun) {
      void queryClient.invalidateQueries({
        queryKey: connectionKeys.detail(projectId, connectionId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.integrations(projectId) });
    }
    wasActive.current = hasActiveRun;
  }, [queryClient, projectId, connectionId, hasActiveRun, loaded]);
}
