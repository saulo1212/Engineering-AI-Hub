import type { AgentId, ChatStreamEvent } from '@eah/contracts';
import { AGENT_CATALOG } from '@eah/contracts';

/**
 * Scripted demonstration answer. It exercises the streaming UI (Markdown, tables,
 * code, Mermaid, tool indicators, citations) WITHOUT calling any AI model and makes
 * that explicit in the text. Content is generic and does not describe a real system.
 */
export function buildDemoScript(agentId: AgentId, projectName: string): ChatStreamEvent[] {
  const agentName = AGENT_CATALOG.find((agent) => agent.id === agentId)?.name ?? agentId;
  const markdown = [
    `> **Modo demonstração** — resposta roteirizada do **${agentName}** para o projeto **${projectName}**. `,
    'Nenhum modelo de IA foi executado e nenhuma fonte real foi consultada.\n\n',
    '### Visão geral do fluxo (exemplo)\n\n',
    '1. O usuário informa os filtros na interface.\n',
    '2. O frontend chama a API do projeto.\n',
    '3. A API aplica as regras de negócio e consulta os dados sincronizados.\n',
    '4. Os resultados são retornados e exibidos.\n\n',
    '```mermaid\nflowchart LR\n  A[Frontend] --> B[API]\n  B --> C[Data Sync]\n  D[CMS] --> C\n```\n\n',
    '### Componentes de exemplo\n\n',
    '| Componente | Responsabilidade |\n|---|---|\n',
    '| `web` | Interface e experiência de busca |\n',
    '| `api` | Exposição de dados e regras de negócio |\n',
    '| `data-sync` | Sincronização de dados |\n\n',
    '```ts\n// Trecho ilustrativo — não extraído de um repositório real\nexport async function search(filters: SearchFilters) {\n  return api.get("/units", { params: filters });\n}\n```\n\n',
    'Respostas reais, com fontes verificáveis, serão habilitadas na **Fase 04 — Project Knowledge Agent**.',
  ];

  return [
    { type: 'tool.status', label: 'Consultando contexto do projeto (simulado)', status: 'running' },
    {
      type: 'tool.status',
      label: 'Consultando contexto do projeto (simulado)',
      status: 'completed',
    },
    ...markdown.map((delta): ChatStreamEvent => ({ type: 'message.delta', delta })),
    {
      type: 'citation',
      citation: {
        title: 'Exemplo de fonte (demonstração)',
        path: 'docs/exemplo-arquitetura.md',
        startLine: null,
        endLine: null,
      },
    },
  ];
}
