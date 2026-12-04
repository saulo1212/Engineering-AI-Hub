'use client';

import { CircleCheck, Database, Info } from 'lucide-react';
import { DemoBadge } from '@/components/shared/demo-badge';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useKnowledgeSummary } from '@/hooks/use-api';
import { formatCompactNumber, formatRelativeTime } from '@/lib/format';

export function KnowledgeSummaryPanel({ projectId }: { readonly projectId: string | undefined }) {
  const summary = useKnowledgeSummary(projectId);
  const data = summary.data;
  const metrics = data
    ? [
        { label: 'Repositórios', value: data.repositories },
        { label: 'Documentos', value: data.documents },
        { label: 'Trechos de código', value: data.chunks },
      ]
    : [];

  return (
    <Card aria-labelledby="knowledge-title">
      <CardHeader>
        <CardTitle id="knowledge-title">
          <Database aria-hidden="true" className="size-5 text-primary" /> Contexto indexado
        </CardTitle>
        {data?.mode === 'demo' ? <DemoBadge /> : null}
      </CardHeader>
      <CardContent>
        {summary.isLoading || !projectId ? (
          <Skeleton className="h-20" />
        ) : summary.isError ? (
          <ErrorState error={summary.error} onRetry={() => summary.refetch()} />
        ) : (
          <>
            <dl className="grid grid-cols-3 divide-x divide-border text-center">
              {metrics.map((metric) => (
                <div key={metric.label} className="px-2">
                  <dd className="text-2xl font-semibold tracking-tight">
                    {formatCompactNumber(metric.value)}
                  </dd>
                  <dt className="mt-1 text-xs text-muted-foreground">{metric.label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              {data?.lastIndexedAt ? (
                <>
                  <CircleCheck aria-hidden="true" className="size-4 text-success" /> Base atualizada{' '}
                  {formatRelativeTime(data.lastIndexedAt)}
                </>
              ) : (
                <>
                  <Info aria-hidden="true" className="size-4" /> Nenhum conteúdo indexado. Indexação
                  disponível na Fase 03.
                </>
              )}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
