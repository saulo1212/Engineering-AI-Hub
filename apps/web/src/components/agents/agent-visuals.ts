import type { AgentId } from '@eah/contracts';
import {
  BookOpen,
  GitFork,
  Infinity as InfinityIcon,
  Layers,
  type LucideIcon,
  Users,
} from 'lucide-react';

export interface AgentVisual {
  readonly icon: LucideIcon;
  /** Tailwind text color class bound to the agent's design token. */
  readonly textClass: string;
  readonly ringClass: string;
  readonly softBgClass: string;
}

export const AGENT_VISUALS: Readonly<Record<AgentId, AgentVisual>> = {
  knowledge: {
    icon: BookOpen,
    textClass: 'text-agent-knowledge',
    ringClass: 'ring-agent-knowledge/60',
    softBgClass: 'bg-agent-knowledge/15',
  },
  onboarding: {
    icon: Users,
    textClass: 'text-agent-onboarding',
    ringClass: 'ring-agent-onboarding/60',
    softBgClass: 'bg-agent-onboarding/15',
  },
  planning: {
    icon: Layers,
    textClass: 'text-agent-planning',
    ringClass: 'ring-agent-planning/60',
    softBgClass: 'bg-agent-planning/15',
  },
  impact: {
    icon: GitFork,
    textClass: 'text-agent-impact',
    ringClass: 'ring-agent-impact/60',
    softBgClass: 'bg-agent-impact/15',
  },
  devops: {
    icon: InfinityIcon,
    textClass: 'text-agent-devops',
    ringClass: 'ring-agent-devops/60',
    softBgClass: 'bg-agent-devops/15',
  },
};

export const AVAILABILITY_LABELS = {
  AVAILABLE: 'Disponível',
  DEMO: 'Demonstração',
  PLANNED: 'Planejado',
} as const;
