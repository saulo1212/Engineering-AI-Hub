import { z } from 'zod';

export const AGENT_IDS = ['knowledge', 'onboarding', 'planning', 'impact', 'devops'] as const;
export const agentIdSchema = z.enum(AGENT_IDS);
export type AgentId = z.infer<typeof agentIdSchema>;

/**
 * Agent availability.
 * - `PLANNED`: not implemented yet; the UI must indicate unavailability.
 * - `DEMO`: only a scripted demonstration is available (no AI execution).
 * - `AVAILABLE`: functional agent.
 */
export const agentAvailabilitySchema = z.enum(['PLANNED', 'DEMO', 'AVAILABLE']);
export type AgentAvailability = z.infer<typeof agentAvailabilitySchema>;

export const agentSchema = z.object({
  id: agentIdSchema,
  name: z.string(),
  description: z.string(),
  availability: agentAvailabilitySchema,
  plannedPhase: z.number().int().min(1).max(10),
});
export type Agent = z.infer<typeof agentSchema>;

export const agentListResponseSchema = z.object({
  items: z.array(agentSchema),
});
export type AgentListResponse = z.infer<typeof agentListResponseSchema>;

export interface AgentDefinition {
  readonly id: AgentId;
  readonly name: string;
  readonly description: string;
  readonly plannedPhase: number;
}

/** Static agent catalog (PROJECT_SPEC.md §6, docs/ROADMAP.md). */
export const AGENT_CATALOG: readonly AgentDefinition[] = [
  {
    id: 'knowledge',
    name: 'Project Knowledge',
    description: 'Consultas sobre código, regras de negócio e arquitetura',
    plannedPhase: 4,
  },
  {
    id: 'onboarding',
    name: 'Onboarding Agent',
    description: 'Acelera a jornada de novos desenvolvedores',
    plannedPhase: 5,
  },
  {
    id: 'planning',
    name: 'Planning Agent',
    description: 'Refina demandas e gera planos técnicos',
    plannedPhase: 6,
  },
  {
    id: 'impact',
    name: 'Impact Analyzer',
    description: 'Analisa impactos de alterações entre aplicações',
    plannedPhase: 7,
  },
  {
    id: 'devops',
    name: 'DevOps Agent',
    description: 'Investiga falhas em pipelines, deploys e ambientes',
    plannedPhase: 8,
  },
];
