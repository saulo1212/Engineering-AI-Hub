'use client';

import Link from 'next/link';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAgents } from '@/hooks/use-api';
import { cn } from '@/lib/utils';
import { AGENT_VISUALS, AVAILABILITY_LABELS } from './agent-visuals';

export function AgentCatalog() {
  const agents = useAgents();
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Agentes</h1>
        <p className="text-muted-foreground">
          Agentes especializados do Engineering AI Hub e sua disponibilidade.
        </p>
      </header>
      {agents.isLoading ? (
        <Skeleton className="h-64" />
      ) : agents.isError ? (
        <ErrorState error={agents.error} onRetry={() => agents.refetch()} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(agents.data?.items ?? []).map((agent) => {
            const visual = AGENT_VISUALS[agent.id];
            const Icon = visual.icon;
            return (
              <li key={agent.id}>
                <Link
                  href={`/agents/${agent.id}`}
                  className="flex h-full flex-col gap-3 rounded-card border border-border bg-surface p-5 hover:border-border-strong hover:bg-surface-elevated"
                >
                  <Icon aria-hidden="true" className={cn('size-7', visual.textClass)} />
                  <span className="font-semibold">{agent.name}</span>
                  <span className="text-sm text-muted-foreground">{agent.description}</span>
                  <span className="mt-auto text-xs text-subtle-foreground">
                    {AVAILABILITY_LABELS[agent.availability]} · Implementação prevista na Fase{' '}
                    {String(agent.plannedPhase).padStart(2, '0')}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
