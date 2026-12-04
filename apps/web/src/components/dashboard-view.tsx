'use client';

import { AgentCard } from '@/components/agents/agent-card';
import { ChatPanel } from '@/components/chat/chat-panel';
import { IntegrationsPanel } from '@/components/integrations/integrations-panel';
import { KnowledgeSummaryPanel } from '@/components/knowledge/knowledge-summary-panel';
import { NotificationsButton } from '@/components/layout/notifications-button';
import { ProjectSelector } from '@/components/layout/project-selector';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveProject, useAgents, useCurrentUser } from '@/hooks/use-api';
import { firstNameOf } from '@/lib/format';
import { useWorkspaceStore } from '@/stores/workspace-store';

const AGENT_SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5'] as const;

/** Main dashboard — layout follows docs/assets/interface-reference.png. */
export function DashboardView() {
  const user = useCurrentUser();
  const agents = useAgents();
  const { project } = useActiveProject();
  const selectedAgentId = useWorkspaceStore((state) => state.selectedAgentId);
  const selectAgent = useWorkspaceStore((state) => state.selectAgent);
  const agentItems = agents.data?.items ?? [];
  const selectedAgent = agentItems.find((agent) => agent.id === selectedAgentId) ?? agentItems[0];

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">
            {user.data ? `Olá, ${firstNameOf(user.data.name)}` : 'Olá'}{' '}
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-muted-foreground">Como posso ajudar na engenharia de software hoje?</p>
        </div>
        <div className="flex items-center gap-3">
          <ProjectSelector />
          <NotificationsButton />
        </div>
      </header>

      <section aria-label="Agentes">
        {agents.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {AGENT_SKELETON_KEYS.map((key) => (
              <Skeleton key={key} className="h-40" />
            ))}
          </div>
        ) : agents.isError ? (
          <ErrorState error={agents.error} onRetry={() => agents.refetch()} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {agentItems.map((agent) => (
              <li key={agent.id}>
                <AgentCard
                  agent={agent}
                  selected={agent.id === selectedAgent?.id}
                  onSelect={(selected) => selectAgent(selected.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {selectedAgent ? (
          <ChatPanel agent={selectedAgent} project={project} userName={user.data?.name ?? ''} />
        ) : (
          <Skeleton className="h-[32rem]" />
        )}
        <aside className="space-y-6" aria-label="Contexto do projeto">
          <IntegrationsPanel projectId={project?.id} />
          <KnowledgeSummaryPanel projectId={project?.id} />
        </aside>
      </div>
    </div>
  );
}
