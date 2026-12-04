import type { Agent } from '@eah/contracts';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgentCard } from './agent-card';

const agent: Agent = {
  id: 'planning',
  name: 'Planning Agent',
  description: 'Refina demandas e gera planos técnicos',
  availability: 'PLANNED',
  plannedPhase: 6,
};

describe('AgentCard', () => {
  it('shows the agent identity and explicit unavailability', () => {
    render(<AgentCard agent={agent} selected={false} onSelect={() => {}} />);
    expect(screen.getByText('Planning Agent')).toBeInTheDocument();
    expect(screen.getByText('Refina demandas e gera planos técnicos')).toBeInTheDocument();
    expect(screen.getByText('Planejado · Fase 06')).toBeInTheDocument();
  });

  it('selects the agent and exposes the pressed state', async () => {
    const onSelect = vi.fn();
    render(<AgentCard agent={agent} selected onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /Planning Agent/ });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledWith(agent);
  });
});
