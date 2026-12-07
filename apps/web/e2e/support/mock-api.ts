import type { Page } from '@playwright/test';

/** MOCKED API DATA for browser-level E2E tests — synthetic, mirrors the API contracts. */
export const PROJECT_ID = '0190a000-0000-7000-8000-000000000021';

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const MEMBER_PERMISSIONS = [
  'agent.execute',
  'conversation.create',
  'conversation.read',
  'integration.read',
  'knowledge.read',
  'project.read',
  'repository.read',
];

/** The synthetic project, with the member permissions plus any extra ones. */
export function mockProject(extraPermissions: readonly string[] = []) {
  return {
    id: PROJECT_ID,
    organizationId: '0190a000-0000-7000-8000-000000000001',
    name: 'Sites Diag',
    slug: 'sites-diag',
    description: 'Projeto de demonstração (dados sintéticos)',
    status: 'ACTIVE',
    defaultBranch: 'main',
    permissions: [...MEMBER_PERMISSIONS, ...extraPermissions],
  };
}

const responses: Record<string, unknown> = {
  '/api/v1/system/info': {
    name: 'Engineering AI Hub',
    version: '0.1.0',
    environment: 'test',
    demoMode: true,
    authMode: 'dev',
  },
  '/api/v1/me': {
    id: '0190a000-0000-7000-8000-000000000012',
    name: 'Rodrigo Souza',
    email: 'dev@demo.example.com',
    avatarUrl: null,
    organizations: [
      {
        id: '0190a000-0000-7000-8000-000000000001',
        name: 'Organização Demonstração',
        slug: 'demo',
        roles: [],
        permissions: [],
      },
    ],
  },
  '/api/v1/agents': {
    items: [
      {
        id: 'knowledge',
        name: 'Project Knowledge',
        description: 'Consultas sobre código, regras de negócio e arquitetura',
        availability: 'DEMO',
        plannedPhase: 4,
      },
      {
        id: 'onboarding',
        name: 'Onboarding Agent',
        description: 'Acelera a jornada de novos desenvolvedores',
        availability: 'DEMO',
        plannedPhase: 5,
      },
      {
        id: 'planning',
        name: 'Planning Agent',
        description: 'Refina demandas e gera planos técnicos',
        availability: 'DEMO',
        plannedPhase: 6,
      },
      {
        id: 'impact',
        name: 'Impact Analyzer',
        description: 'Analisa impactos de alterações entre aplicações',
        availability: 'DEMO',
        plannedPhase: 7,
      },
      {
        id: 'devops',
        name: 'DevOps Agent',
        description: 'Investiga falhas em pipelines, deploys e ambientes',
        availability: 'DEMO',
        plannedPhase: 8,
      },
    ],
  },
  '/api/v1/projects': { items: [mockProject()] },
  [`/api/v1/projects/${PROJECT_ID}/integrations`]: {
    mode: 'demo',
    items: [
      ['GITHUB', 'GitHub', 'SOURCE_CODE', 'SIMULATED'],
      ['GITLAB', 'GitLab', 'SOURCE_CODE', 'NOT_CONFIGURED'],
      ['AZURE_DEVOPS', 'Azure DevOps', 'SOURCE_CODE', 'SIMULATED'],
      ['JIRA', 'Jira', 'WORK_TRACKING', 'SIMULATED'],
      ['CONFLUENCE', 'Confluence', 'DOCUMENTATION', 'SIMULATED'],
      ['KUBERNETES', 'Kubernetes', 'OPERATIONS', 'SIMULATED'],
      ['JENKINS', 'Jenkins', 'OPERATIONS', 'SIMULATED'],
      ['OPENOBSERVE', 'OpenObserve', 'OPERATIONS', 'NOT_CONFIGURED'],
    ].map(([provider, name, category, status]) => ({
      provider,
      name,
      category,
      description: `${name} (demonstração)`,
      status,
      lastSyncAt: status === 'SIMULATED' ? minutesAgo(18) : null,
      plannedPhase: 2,
    })),
  },
  [`/api/v1/projects/${PROJECT_ID}/integrations/connections`]: { items: [] },
  [`/api/v1/projects/${PROJECT_ID}/knowledge/summary`]: {
    mode: 'demo',
    projectId: PROJECT_ID,
    repositories: 12,
    documents: 3400,
    chunks: 1_200_000,
    lastIndexedAt: minutesAgo(18),
  },
};

const sse = (events: object[]) =>
  events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');

const demoStream = sse([
  { type: 'message.started', messageId: 'm1', mode: 'demo' },
  { type: 'tool.status', label: 'Consultando contexto do projeto (simulado)', status: 'completed' },
  {
    type: 'message.delta',
    delta:
      '> **Modo demonstração** — resposta roteirizada.\n\n### Visão geral do fluxo (exemplo)\n\n',
  },
  {
    type: 'message.delta',
    delta:
      '1. O usuário informa os filtros.\n2. O frontend chama a API.\n\n```mermaid\nflowchart LR\n  A[Frontend] --> B[API]\n```\n',
  },
  {
    type: 'citation',
    citation: {
      title: 'Exemplo de fonte (demonstração)',
      path: 'docs/exemplo-arquitetura.md',
      startLine: null,
      endLine: null,
    },
  },
  { type: 'message.completed', messageId: 'm1' },
]);

export async function mockApi(page: Page): Promise<void> {
  await page
    .context()
    .addCookies([{ name: 'eah_session', value: 'e2e-mock-session', url: 'http://127.0.0.1:3100' }]);
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/v1/demo/chat' && route.request().method() === 'POST') {
      await route.fulfill({ status: 200, contentType: 'text/event-stream', body: demoStream });
      return;
    }
    const body = responses[url.pathname];
    await route.fulfill(
      body
        ? { status: 200, contentType: 'application/json', json: body }
        : {
            status: 404,
            contentType: 'application/json',
            json: {
              error: {
                code: 'NOT_FOUND',
                message: 'Recurso não encontrado.',
                correlationId: 'e2e-not-found',
              },
            },
          },
    );
  });
}
