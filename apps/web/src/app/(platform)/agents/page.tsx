import type { Metadata } from 'next';
import { AgentCatalog } from '@/components/agents/agent-catalog';

export const metadata: Metadata = { title: 'Agentes' };

export default function AgentsPage() {
  return <AgentCatalog />;
}
