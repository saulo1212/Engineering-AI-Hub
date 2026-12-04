import type { IntegrationProvider, IntegrationStatus } from '@eah/contracts';
import {
  Activity,
  BookText,
  Boxes,
  GitBranch,
  GitPullRequest,
  type LucideIcon,
  SquareKanban,
  Workflow,
} from 'lucide-react';

/** Generic icons (no third-party logos) per provider. */
export const PROVIDER_ICONS: Readonly<Record<IntegrationProvider, LucideIcon>> = {
  GITHUB: GitBranch,
  GITLAB: GitPullRequest,
  AZURE_DEVOPS: Workflow,
  JIRA: SquareKanban,
  CONFLUENCE: BookText,
  KUBERNETES: Boxes,
  JENKINS: Workflow,
  OPENOBSERVE: Activity,
};

export const STATUS_PRESENTATION: Readonly<
  Record<IntegrationStatus, { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }>
> = {
  NOT_CONFIGURED: { label: 'Não configurada', tone: 'neutral' },
  SIMULATED: { label: 'Simulada', tone: 'warning' },
  CONNECTED: { label: 'Conectada', tone: 'success' },
  ERROR: { label: 'Erro', tone: 'danger' },
};
