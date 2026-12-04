'use client';

import type { Agent } from '@eah/contracts';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENT_VISUALS, AVAILABILITY_LABELS } from './agent-visuals';

interface AgentCardProps {
  readonly agent: Agent;
  readonly selected: boolean;
  readonly onSelect: (agent: Agent) => void;
}

export function AgentCard({ agent, selected, onSelect }: AgentCardProps) {
  const visual = AGENT_VISUALS[agent.id];
  const Icon = visual.icon;
  const phaseLabel = `Fase ${String(agent.plannedPhase).padStart(2, '0')}`;
  return (
    <button
      type="button"
      onClick={() => onSelect(agent)}
      aria-pressed={selected}
      aria-label={`${agent.name}: ${agent.description}. ${AVAILABILITY_LABELS[agent.availability]}. Iniciar conversa`}
      className={cn(
        'group relative flex h-full min-h-40 flex-col items-start gap-3 rounded-card border bg-surface p-5 text-left transition-all',
        'hover:border-border-strong hover:bg-surface-elevated',
        selected
          ? 'border-primary shadow-glow bg-gradient-to-b from-primary/10 to-surface'
          : 'border-border',
      )}
    >
      <Icon aria-hidden="true" className={cn('size-7', visual.textClass)} strokeWidth={1.75} />
      <span className="space-y-1">
        <span className="block font-semibold tracking-tight">{agent.name}</span>
        <span className="block text-sm leading-snug text-muted-foreground">
          {agent.description}
        </span>
      </span>
      <span className="mt-auto flex w-full items-center justify-between pt-1 text-xs text-subtle-foreground">
        <span>
          {agent.availability === 'PLANNED'
            ? `Planejado · ${phaseLabel}`
            : AVAILABILITY_LABELS[agent.availability]}
        </span>
        <ChevronRight
          aria-hidden="true"
          className={cn(
            'size-4 transition-transform group-hover:translate-x-0.5',
            selected ? 'text-foreground' : 'opacity-0 group-hover:opacity-100',
          )}
        />
      </span>
    </button>
  );
}
