import { z } from 'zod';
import { dataModeSchema, isoDateTimeSchema } from './common.js';

export const INTEGRATION_PROVIDERS = [
  'GITHUB',
  'GITLAB',
  'AZURE_DEVOPS',
  'JIRA',
  'CONFLUENCE',
  'KUBERNETES',
  'JENKINS',
  'OPENOBSERVE',
] as const;
export const integrationProviderSchema = z.enum(INTEGRATION_PROVIDERS);
export type IntegrationProvider = z.infer<typeof integrationProviderSchema>;

/**
 * - `NOT_CONFIGURED`: no connection exists.
 * - `SIMULATED`: demonstration entry; it is NOT a real connection.
 * - `CONNECTED` / `ERROR`: reserved for real connectors (Phase 02+).
 */
export const integrationStatusSchema = z.enum([
  'NOT_CONFIGURED',
  'SIMULATED',
  'CONNECTED',
  'ERROR',
]);
export type IntegrationStatus = z.infer<typeof integrationStatusSchema>;

export const integrationCategorySchema = z.enum([
  'SOURCE_CODE',
  'WORK_TRACKING',
  'DOCUMENTATION',
  'OPERATIONS',
]);

export const integrationSchema = z.object({
  provider: integrationProviderSchema,
  name: z.string(),
  category: integrationCategorySchema,
  description: z.string(),
  status: integrationStatusSchema,
  lastSyncAt: isoDateTimeSchema.nullable(),
  plannedPhase: z.number().int().min(1).max(10),
});
export type Integration = z.infer<typeof integrationSchema>;

export const integrationListResponseSchema = z.object({
  mode: dataModeSchema,
  items: z.array(integrationSchema),
});
export type IntegrationListResponse = z.infer<typeof integrationListResponseSchema>;

export interface IntegrationDefinition {
  readonly provider: IntegrationProvider;
  readonly name: string;
  readonly category: z.infer<typeof integrationCategorySchema>;
  readonly description: string;
  readonly plannedPhase: number;
}

/** Integration catalog (PROJECT_SPEC.md §9). Teams and Slack are planned for later phases. */
export const INTEGRATION_CATALOG: readonly IntegrationDefinition[] = [
  {
    provider: 'GITHUB',
    name: 'GitHub',
    category: 'SOURCE_CODE',
    description: 'Repositórios, commits e Pull Requests via GitHub App',
    plannedPhase: 2,
  },
  {
    provider: 'GITLAB',
    name: 'GitLab',
    category: 'SOURCE_CODE',
    description: 'Projetos, Merge Requests e pipelines',
    plannedPhase: 2,
  },
  {
    provider: 'AZURE_DEVOPS',
    name: 'Azure DevOps',
    category: 'SOURCE_CODE',
    description: 'Azure Repos, Boards, Work Items e Pipelines',
    plannedPhase: 2,
  },
  {
    provider: 'JIRA',
    name: 'Jira',
    category: 'WORK_TRACKING',
    description: 'Issues, épicos e critérios de aceite (somente leitura)',
    plannedPhase: 2,
  },
  {
    provider: 'CONFLUENCE',
    name: 'Confluence',
    category: 'DOCUMENTATION',
    description: 'Spaces, páginas, ADRs e regras de negócio',
    plannedPhase: 2,
  },
  {
    provider: 'KUBERNETES',
    name: 'Kubernetes',
    category: 'OPERATIONS',
    description: 'Status de workloads e eventos (somente leitura)',
    plannedPhase: 8,
  },
  {
    provider: 'JENKINS',
    name: 'Jenkins',
    category: 'OPERATIONS',
    description: 'Jobs, builds e logs de pipeline',
    plannedPhase: 8,
  },
  {
    provider: 'OPENOBSERVE',
    name: 'OpenObserve',
    category: 'OPERATIONS',
    description: 'Logs, métricas e traces para investigação de incidentes',
    plannedPhase: 8,
  },
];
