import { agentIdSchema } from '@eah/contracts';
import { notFound } from 'next/navigation';
import { AgentWorkspace } from '@/components/agents/agent-workspace';

export default async function AgentPage({ params }: PageProps<'/agents/[agentId]'>) {
  const { agentId } = await params;
  const parsed = agentIdSchema.safeParse(agentId);
  if (!parsed.success) notFound();
  return <AgentWorkspace agentId={parsed.data} />;
}
