'use client';

import type { AgentId } from '@eah/contracts';
import { ChatPanel } from '@/components/chat/chat-panel';
import { ProjectSelector } from '@/components/layout/project-selector';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveProject, useAgents, useCurrentUser } from '@/hooks/use-api';

export function AgentWorkspace({ agentId }: { readonly agentId: AgentId }) {
  const agents = useAgents();
  const user = useCurrentUser();
  const { project } = useActiveProject();
  const agent = agents.data?.items.find((candidate) => candidate.id === agentId);

  if (agents.isLoading) return <Skeleton className="h-[36rem]" />;
  if (agents.isError || !agent)
    return <ErrorState error={agents.error} onRetry={() => agents.refetch()} />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{agent.name}</h1>
          <p className="text-muted-foreground">{agent.description}</p>
        </div>
        <ProjectSelector />
      </header>
      <ChatPanel
        agent={agent}
        project={project}
        userName={user.data?.name ?? ''}
        className="min-h-[36rem]"
      />
    </div>
  );
}
