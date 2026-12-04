Vamos estruturar o Engineering AI Hub como uma plataforma corporativa de inteligência artificial aplicada à engenharia de software, com arquitetura modular, integração com ferramentas corporativas, RAG, MCP e agentes especializados.

Layout vamos usar este

C:\Engineering-AI-Hub\Imagem do ChatGPT 4 de dez. de 2026, 15_17_10.png

1. Stack tecnológica recomendada

Camada	Tecnologia
Frontend	Next.js + TypeScript
Interface	Tailwind CSS + shadcn/ui
Ícones	Lucide React
Gerenciamento de estado	Zustand
Server State	TanStack Query
Diagramas dinâmicos	React Flow + Mermaid
Gráficos	Recharts
Backend	NestJS + TypeScript
ORM	Prisma
Banco de dados	PostgreSQL
Banco vetorial	pgvector
Cache	Redis
Processamento assíncrono	BullMQ
Engenharia de IA	LangChain.js
Orquestração de agentes	LangGraph.js
Comunicação com ferramentas	MCP SDK
LLM	OpenAI / Azure OpenAI / Anthropic
Embeddings	Provedor configurável
Observabilidade de IA	Langfuse
Autenticação corporativa	Microsoft Entra ID / OIDC
Streaming de respostas	SSE
Armazenamento de arquivos	S3 / MinIO
Monorepo	Turborepo + pnpm
Infraestrutura	Docker + Kubernetes
Testes	Vitest + Jest + Playwright
Qualidade de código	Biome
Documentação de APIs	Swagger / OpenAPI



Não considero necessário utilizar Python inicialmente. É possível construir toda a primeira versão utilizando TypeScript, inclusive RAG, MCP e orquestração dos agentes.

2. Arquitetura geral da aplicação
C:\Engineering-AI-Hub\download.svg

3. Fases de desenvolvimento

Dividiria o projeto em 10 fases, cada uma com entregáveis funcionais e critérios de aceite.

01

Fundação e interface
Monorepo, autenticação, banco, dashboard e design system.
2 semanas

02

Integration Engine
GitHub, GitLab, Azure DevOps, Jira e Confluence.
2 semanas

03

Knowledge Engine
Indexação, chunking, embeddings, pgvector e RAG.
2 semanas

04

Project Knowledge Agent
Chat contextualizado, fontes, streaming e histórico.
1 semana

05

Onboarding Agent
Arquitetura, documentação e jornadas de aprendizado.
1 semana

06

Planning Agent
Refinamento técnico, tarefas e critérios de aceite.
2 semanas

07

Impact Analyzer
Dependências, análise estática e impacto entre projetos.
2 semanas

08

DevOps Agent
OpenObserve, Kubernetes, Jenkins e pipelines.
2 semanas

09

Orquestração multiagente
LangGraph, workflows e colaboração entre agentes.
2 semanas

10

Governança e produção
Segurança, avaliações, custos, testes e deploy.
2 semanas

POC inicial — fases 1 a 47 semanas

Plataforma completa18 semanas


Estimativa preliminar para planejamento, sujeita à disponibilidade, complexidade e aprovação das integrações.

4. Prompt mestre para desenvolvimento
Copie o prompt abaixo para o Claude Code ou Codex e anexe a imagem da interface como referência visual.

# ENGINEERING AI HUB — MASTER PROJECT PROMPT

## 1. Seu papel

Atue como um Principal Software Engineer, Software Architect, AI Systems Architect, especialista em engenharia de inteligência artificial, arquitetura distribuída, segurança corporativa e desenvolvimento full stack.

Sua responsabilidade será projetar e implementar uma plataforma corporativa denominada **Engineering AI Hub**.

O desenvolvimento deverá acontecer de maneira incremental, seguindo boas práticas de engenharia de software, arquitetura modular, segurança, escalabilidade, testes automatizados e documentação técnica.

Não implemente todas as funcionalidades de uma única vez. Divida o desenvolvimento em fases, respeitando os critérios de aceite definidos neste documento.

## 2. Contexto do projeto

O Engineering AI Hub é uma plataforma interna de inteligência artificial aplicada à engenharia de software.

Seu objetivo é conectar agentes inteligentes ao contexto técnico dos projetos da organização, permitindo que desenvolvedores, arquitetos, Tech Leads, Product Owners e profissionais de DevOps utilizem inteligência artificial para auxiliar suas atividades.

A plataforma deverá integrar informações provenientes de:

- Repositórios Git.
- Código-fonte.
- Documentações técnicas.
- Regras de negócio.
- Demandas e histórias de usuário.
- Pipelines CI/CD.
- Infraestrutura Kubernetes.
- Logs de aplicações.
- Métricas e traces.
- Histórico de commits.
- Pull Requests.
- Decisões arquiteturais.

O sistema não será inicialmente um produto comercial. Será uma plataforma de inovação interna, priorizando produtividade, segurança, governança e qualidade de engenharia.

## 3. Objetivos

- Centralizar o conhecimento técnico dos projetos.
- Reduzir o tempo necessário para compreender sistemas complexos.
- Auxiliar no refinamento técnico de demandas.
- Identificar possíveis impactos de alterações.
- Facilitar a investigação de incidentes.
- Acelerar o onboarding de desenvolvedores.
- Melhorar a documentação técnica.
- Integrar ferramentas corporativas em uma interface centralizada.
- Oferecer respostas fundamentadas em evidências.
- Monitorar custos e qualidade das operações de IA.

## 4. Stack tecnológica obrigatória

### Frontend

- Next.js com App Router.
- TypeScript em modo strict.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- Zustand.
- TanStack Query.
- React Hook Form.
- Zod.
- Recharts.
- React Flow.
- Mermaid.
- React Markdown.
- Streaming de respostas via SSE.
- Vitest.
- Playwright.

### Backend

- NestJS.
- TypeScript.
- Prisma ORM.
- PostgreSQL.
- Extensão pgvector.
- Redis.
- BullMQ.
- Swagger/OpenAPI.
- Pino para logs estruturados.
- Autenticação OIDC.
- Microsoft Entra ID como integração corporativa preferencial.
- RBAC.
- Jest.

### Inteligência artificial

- LangChain.js.
- LangGraph.js.
- MCP TypeScript SDK.
- RAG.
- Embeddings.
- Busca vetorial.
- Busca textual.
- Busca híbrida.
- Reranking.
- Tool Calling.
- Structured Outputs.
- LLM Router.
- Prompt Management.
- Langfuse.
- Avaliação automatizada de respostas.

### Provedores de IA

Implementar uma camada de abstração para permitir:

- OpenAI.
- Azure OpenAI.
- Anthropic.
- Google Gemini.
- Modelos locais compatíveis com APIs suportadas, quando necessário.

Não vincular a arquitetura exclusivamente a um único provedor.

Os modelos, limites e preços devem ser configuráveis.

### Infraestrutura

- Docker.
- Docker Compose.
- Kubernetes.
- Helm.
- S3 ou MinIO.
- GitHub Actions ou Azure DevOps Pipelines.
- OpenTelemetry.
- OpenObserve para observabilidade.

### Monorepo

- pnpm workspaces.
- Turborepo.
- Biome.
- Conventional Commits.

Utilizar versões estáveis e compatíveis entre as dependências. Validar a documentação oficial antes de instalar bibliotecas ou implementar integrações.

## 5. Estrutura do monorepo

```text
engineering-ai-hub/
├── apps/
│   ├── web/
│   ├── api/
│   └── worker/
├── packages/
│   ├── ui/
│   ├── database/
│   ├── contracts/
│   ├── config/
│   ├── ai-core/
│   ├── agents/
│   ├── connectors/
│   ├── knowledge-engine/
│   ├── mcp-client/
│   ├── observability/
│   └── security/
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── helm/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── integrations/
│   ├── agents/
│   ├── security/
│   └── roadmap/
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
├── biome.json
├── .env.example
├── AGENTS.md
├── CLAUDE.md
└── README.md
```

Manter responsabilidades bem definidas entre aplicações e bibliotecas.

Começar com um monólito modular e um worker separado. Não criar microsserviços desnecessariamente.

## 6. Design System e interface

Utilizar obrigatoriamente a imagem anexada como referência visual principal.

A interface deverá reproduzir sua organização, proporções, identidade visual e hierarquia de informações.

### Identidade visual

- Nome: Engineering AI Hub.
- Tema escuro.
- Estilo premium inspirado em Linear e Vercel.
- Visual minimalista e corporativo.
- Tipografia Geist ou Inter.
- Bordas discretas.
- Ícones consistentes.
- Espaçamentos padronizados.
- Roxo como cor principal.
- Cores específicas para cada agente.
- Animações discretas.
- Layout responsivo.
- Acessibilidade WCAG AA.

### Paleta inicial

- Background: #0D0E16.
- Sidebar: #10111B.
- Surface: #171923.
- Border: #2B2D3D.
- Primary: #8B5CF6.
- Text Primary: #F8FAFC.
- Text Secondary: #A1A1B5.
- Success: #22C55E.
- Warning: #F59E0B.
- Error: #EF4444.

### Sidebar

Criar menu lateral com:

- Início.
- Agentes.
- Conversas.
- Projetos.
- Integrações.
- Conhecimento.
- Histórico.
- Administração.
- Configurações.

Adicionar identificação do usuário autenticado no rodapé.

### Header

- Saudação ao usuário.
- Seletor de projeto.
- Notificações.
- Perfil.
- Contexto ativo.

### Dashboard principal

Exibir cinco cards de agentes:

1. Project Knowledge — roxo.
2. Onboarding Agent — verde.
3. Planning Agent — azul.
4. Impact Analyzer — laranja.
5. DevOps Agent — violeta.

Cada card deverá possuir:

- Ícone.
- Nome.
- Descrição.
- Estado ativo.
- Ação para iniciar conversa.

### Área de chat

Implementar:

- Conversas contextualizadas por projeto.
- Seleção de agente.
- Histórico de mensagens.
- Respostas em streaming.
- Markdown.
- Syntax highlighting.
- Blocos de código.
- Tabelas.
- Diagramas Mermaid.
- Diagramas React Flow.
- Gráficos.
- Upload de arquivos autorizado.
- Referências e fontes.
- Indicadores de execução de ferramentas.
- Feedback positivo e negativo.
- Cancelamento de geração.
- Regeneração de respostas.
- Cópia de respostas.

### Painel lateral direito

Exibir:

- Integrações conectadas.
- Status das integrações.
- Última sincronização.
- Repositórios indexados.
- Documentos indexados.
- Chunks indexados.
- Contexto disponível.
- Estado dos serviços.

Incluir OpenObserve entre as integrações disponíveis.

Não apresentar dados simulados como informações reais. Implementar um modo de demonstração explicitamente identificado.

## 7. Módulos do backend

```text
src/
├── auth/
├── users/
├── organizations/
├── projects/
├── permissions/
├── conversations/
├── messages/
├── agents/
├── integrations/
├── repositories/
├── knowledge/
├── ingestion/
├── embeddings/
├── retrieval/
├── orchestration/
├── llm/
├── mcp/
├── usage/
├── audit/
├── evaluations/
├── notifications/
└── health/
```

Utilizar:

- Dependency Injection.
- SOLID.
- Clean Architecture onde agregar valor.
- Adapter Pattern para integrações.
- Strategy Pattern para provedores de IA.
- Repository Pattern quando necessário.
- DTOs e validação de entradas.
- Contratos compartilhados.
- Tratamento centralizado de erros.
- Logs estruturados.
- Correlation IDs.

Evitar abstrações excessivas e complexidade prematura.

## 8. Modelo de dados inicial

Implementar entidades para:

- Organization.
- User.
- Membership.
- Role.
- Permission.
- Project.
- ProjectMember.
- Integration.
- IntegrationCredential.
- Repository.
- RepositoryBranch.
- Document.
- DocumentVersion.
- DocumentChunk.
- Embedding.
- Conversation.
- Message.
- MessageCitation.
- Agent.
- AgentExecution.
- ToolExecution.
- WorkflowExecution.
- ApprovalRequest.
- UsageRecord.
- AuditLog.
- SyncJob.
- Evaluation.
- Feedback.

Todas as entidades relacionadas a projetos deverão possuir mecanismos de isolamento e autorização.

Armazenar credenciais de maneira criptografada ou em um gerenciador de segredos homologado.

## 9. Integration Engine

Criar uma camada padronizada de conectores.

Cada conector deverá implementar operações compatíveis com suas capacidades:

- connect.
- disconnect.
- validateConnection.
- refreshCredentials.
- discoverResources.
- syncResources.
- incrementalSync.
- executeTool.
- getHealthStatus.

Implementar:

- OAuth 2.0 quando suportado.
- Tokens de acesso com escopo mínimo.
- Rate limiting.
- Retry com exponential backoff.
- Timeout.
- Circuit breaker.
- Paginação.
- Idempotência.
- Auditoria.
- Validação de webhooks.
- Tratamento de erros.
- Controle de permissões.

### GitHub

Utilizar GitHub Apps como opção preferencial para instalações corporativas.

Integrar:

- Repositórios.
- Branches.
- Arquivos.
- Commits.
- Pull Requests.
- Histórico de alterações.
- Webhooks de push e pull request.

Utilizar REST API ou GraphQL conforme a necessidade.

### GitLab

Integrar via API oficial.

- Projetos.
- Repositórios.
- Branches.
- Merge Requests.
- Commits.
- Pipelines.
- Webhooks.

### Azure DevOps

Utilizar APIs oficiais e autenticação corporativa suportada.

Integrar:

- Organizations.
- Projects.
- Azure Repos.
- Work Items.
- Boards.
- Pull Requests.
- Pipelines.
- Builds.
- Deployments.
- Service Hooks.

### Jira

Utilizar Jira REST API e OAuth 2.0 para Jira Cloud.

Integrar:

- Projetos.
- Issues.
- Epics.
- Stories.
- Subtasks.
- Comentários.
- Critérios de aceite.
- Histórico.
- Dependências.

Permitir inicialmente somente leitura.

A criação ou atualização de tarefas deverá depender de aprovação humana e autorização corporativa.

### Confluence

Utilizar Confluence REST API e autenticação suportada.

Integrar:

- Spaces.
- Pages.
- Documentação técnica.
- ADRs.
- Regras de negócio.
- Manuais.
- Histórico de versões.

Indexar somente conteúdo autorizado.

### Kubernetes

Utilizar Kubernetes API e SDK oficial compatível com Node.js.

Integrar:

- Namespaces.
- Pods.
- Deployments.
- Services.
- Events.
- ReplicaSets.
- Status de workloads.
- Logs autorizados.
- Readiness e liveness.

Utilizar Service Accounts com RBAC restritivo e acesso somente de leitura.

Não disponibilizar execução arbitrária de comandos, acesso a Secrets ou alteração de workloads.

### Jenkins

Utilizar Remote Access API.

Integrar:

- Jobs.
- Builds.
- Pipelines.
- Status de execução.
- Histórico.
- Logs de build.
- Duração.
- Falhas.

Não permitir disparo automático de pipelines na primeira versão.

### OpenObserve

Utilizar REST API oficial ou servidor MCP nativo, quando disponível na versão e edição utilizadas pela organização.

Integrar:

- Logs.
- Métricas.
- Traces.
- Consultas SQL.
- Consultas PromQL.
- Padrões de erros.
- Latência.
- Taxas de erro.
- Correlação por serviço.
- Correlação por ambiente.
- Correlação por trace ID.

Criar ferramentas controladas:

- search_logs.
- aggregate_errors.
- query_metrics.
- search_traces.
- get_error_patterns.
- correlate_incident.
- get_service_health.

Limitar intervalo temporal, quantidade de registros, tempo de execução e volume de dados retornados.

Utilizar consultas somente de leitura.

Filtrar credenciais, tokens, dados pessoais e informações sensíveis antes de enviar qualquer resultado ao LLM.

Não armazenar todos os logs no banco vetorial.

Consultar dados operacionais em tempo de execução.

### Microsoft Teams e Slack

Implementar em fases posteriores.

- Notificações.
- Compartilhamento de relatórios.
- Alertas.
- Interação com agentes.

Exigir aprovação para envio de mensagens corporativas.

## 10. Knowledge Engine

Implementar uma arquitetura completa de RAG.

### Pipeline de ingestão

1. Descobrir fontes autorizadas.
2. Obter conteúdo.
3. Validar permissões.
4. Identificar tipo de arquivo.
5. Remover conteúdo irrelevante.
6. Detectar e remover segredos.
7. Normalizar documentos.
8. Extrair metadados.
9. Realizar chunking.
10. Gerar embeddings.
11. Armazenar no PostgreSQL com pgvector.
12. Atualizar índices textuais.
13. Registrar versão e hash.
14. Registrar status da indexação.

### Arquivos suportados

- TypeScript.
- JavaScript.
- Java.
- Python.
- Go.
- PHP.
- SQL.
- JSON.
- YAML.
- Markdown.
- HTML.
- Terraform.
- Dockerfile.
- Documentos PDF autorizados.

### Arquivos ignorados

- node_modules.
- dist.
- build.
- .git.
- Arquivos binários desnecessários.
- Arquivos .env.
- Certificados.
- Chaves privadas.
- Credenciais.
- Dependências geradas.
- Arquivos definidos pelas políticas corporativas.

### Chunking

Implementar estratégias por tipo de conteúdo.

Para código-fonte, priorizar:

- Classes.
- Funções.
- Métodos.
- Interfaces.
- Componentes.
- Módulos.
- Símbolos e dependências.

Avaliar Tree-sitter para parsing estrutural.

Para documentação, priorizar:

- Títulos.
- Seções.
- Parágrafos.
- Contexto hierárquico.

### Metadados

Cada chunk deverá possuir:

- organizationId.
- projectId.
- repositoryId.
- branch.
- commitHash.
- filePath.
- language.
- symbolName.
- startLine.
- endLine.
- sourceUrl.
- contentHash.
- permissions.
- indexedAt.

### Retrieval

Implementar:

- Busca vetorial.
- Busca textual PostgreSQL.
- Busca híbrida.
- Reciprocal Rank Fusion.
- Filtros por projeto.
- Filtros por repositório.
- Filtros por branch.
- Filtros por linguagem.
- Filtros de autorização.
- Reranking configurável.
- Deduplicação.
- Limites de contexto.

As permissões deverão ser aplicadas antes da recuperação de conteúdo.

### Indexação incremental

Utilizar hashes, commits e webhooks para identificar alterações.

Não reindexar todo o repositório quando apenas alguns arquivos forem modificados.

Remover chunks obsoletos ou cujo acesso tenha sido revogado.

## 11. Project Knowledge Agent

Objetivo: responder perguntas sobre o contexto técnico dos projetos.

Capacidades:

- Explicar código-fonte.
- Explicar regras de negócio.
- Identificar serviços envolvidos.
- Explicar fluxos de integração.
- Localizar implementações.
- Consultar documentação.
- Explicar arquitetura.
- Identificar endpoints.
- Gerar diagramas.
- Identificar inconsistências entre código e documentação.

Exemplo:

"Como funciona a busca de unidades neste projeto?"

O agente deverá:

1. Identificar o projeto ativo.
2. Recuperar documentação relevante.
3. Recuperar trechos de código.
4. Consultar fontes adicionais quando necessário.
5. Gerar resposta fundamentada.
6. Apresentar arquivos e linhas utilizados.
7. Apresentar links para as fontes.
8. Informar quando não houver evidências suficientes.

Não inventar arquivos, serviços, endpoints ou regras de negócio.

## 12. Onboarding Agent

Objetivo: acelerar a compreensão dos projetos por novos desenvolvedores.

Capacidades:

- Visão geral da arquitetura.
- Tecnologias utilizadas.
- Organização dos repositórios.
- Fluxos de negócio.
- Configuração de ambiente local.
- Padrões de desenvolvimento.
- Convenções.
- Documentação relevante.
- Jornada personalizada de aprendizado.
- Checklist de onboarding.

Gerar diagramas de arquitetura fundamentados nas fontes disponíveis.

Permitir que o desenvolvedor acompanhe seu progresso.

## 13. Planning Agent

Objetivo: auxiliar no refinamento técnico das demandas.

Entradas:

- Descrição textual.
- Issue do Jira.
- Work Item do Azure DevOps.
- Documento de requisitos.

Saídas estruturadas:

- Resumo da demanda.
- Contexto técnico.
- Requisitos funcionais.
- Requisitos não funcionais.
- Aplicações impactadas.
- Dependências.
- Plano de implementação.
- Subtarefas.
- Critérios de aceite.
- Cenários de testes.
- Riscos.
- Dúvidas pendentes.
- Referências.

Integrar com Project Knowledge e Impact Analyzer quando disponíveis.

Não apresentar estimativas de esforço como compromissos definitivos.

Permitir exportação em Markdown.

A publicação no Jira ou Azure DevOps deverá exigir aprovação humana.

## 14. Impact Analyzer

Objetivo: identificar possíveis impactos de alterações em aplicações e microsserviços.

Capacidades:

- Análise de dependências.
- Análise de imports.
- Análise de chamadas HTTP.
- Identificação de consumidores de APIs.
- Identificação de contratos.
- Análise de alterações em Pull Requests.
- Análise de mudanças em schemas.
- Identificação de componentes afetados.
- Identificação de testes relevantes.
- Classificação de riscos.

Implementar análise estática antes de utilizar o LLM.

Construir um grafo de dependências utilizando PostgreSQL inicialmente.

Avaliar um banco de grafos somente se houver necessidade comprovada.

Gerar:

- Diagrama de impacto.
- Lista de aplicações afetadas.
- Evidências.
- Classificação de risco.
- Recomendações de testes.
- Limitações da análise.

Diferenciar dependências comprovadas de impactos inferidos.

## 15. DevOps Agent

Objetivo: auxiliar na investigação de incidentes operacionais.

Integrar:

- OpenObserve.
- Kubernetes.
- Jenkins.
- Azure DevOps.
- GitHub.
- GitLab.
- Documentação técnica.

Exemplo:

"Investigue por que a API de unidades está retornando HTTP 502 em produção."

Fluxo:

1. Identificar serviço, ambiente e período.
2. Consultar logs no OpenObserve.
3. Agrupar padrões de erros.
4. Consultar métricas.
5. Consultar traces.
6. Consultar status dos workloads Kubernetes.
7. Consultar eventos relevantes.
8. Identificar deployments recentes.
9. Consultar alterações de código.
10. Correlacionar evidências.
11. Formular hipóteses.
12. Apresentar diagnóstico preliminar.
13. Sugerir próximos passos para validação.

A resposta deverá apresentar:

- Resumo do incidente.
- Linha do tempo.
- Serviços afetados.
- Evidências encontradas.
- Métricas relevantes.
- Hipóteses de causa.
- Nível de confiança fundamentado.
- Recomendações.
- Links para as fontes.
- Informações ainda necessárias.

Não executar alterações em produção.

Não reiniciar pods.

Não executar rollbacks.

Não modificar configurações.

Não disparar pipelines.

O agente deverá funcionar como assistente de investigação, mantendo o profissional responsável pelas decisões operacionais.

## 16. Orquestração multiagente

Utilizar LangGraph para implementar workflows explícitos.

Criar um supervisor responsável por:

- Classificar intenção.
- Identificar projeto.
- Validar permissões.
- Selecionar agente.
- Selecionar ferramentas.
- Definir orçamento de execução.
- Coordenar agentes.
- Consolidar resultados.
- Solicitar aprovação humana quando necessário.

Exemplo de workflow:

```text
User Request
    ↓
Authorization
    ↓
Intent Classification
    ↓
Agent Supervisor
    ↓
Project Knowledge
    ↓
Impact Analyzer
    ↓
Planning Agent
    ↓
Response Validation
    ↓
Human Review
```

Implementar:

- Estado persistente.
- Checkpoints.
- Limite de etapas.
- Limite de tool calls.
- Timeout.
- Cancelamento.
- Controle de concorrência.
- Retry controlado.
- Limite de tokens.
- Human-in-the-loop.
- Recuperação de falhas.

Evitar loops indefinidos entre agentes.

## 17. MCP

Implementar uma camada de cliente MCP reutilizável.

Permitir integração com servidores MCP homologados.

Utilizar transportes compatíveis com o SDK oficial, como Streamable HTTP ou stdio em ambientes controlados.

Criar:

- MCP Registry.
- MCP Client Manager.
- Tool Registry.
- Tool Permission Validator.
- Tool Execution Logger.
- Tool Result Sanitizer.

Cada ferramenta deverá possuir:

- Nome.
- Descrição.
- Input schema.
- Output schema.
- Permissões.
- Timeout.
- Limites de execução.
- Classificação de risco.
- Política de aprovação.

Não conectar automaticamente servidores MCP desconhecidos.

Não disponibilizar ferramentas de execução arbitrária.

Tratar resultados de ferramentas como dados não confiáveis.

## 18. LLM Router e controle de custos

Criar uma camada responsável por selecionar modelos conforme a tarefa.

Categorias:

- Classificação simples.
- Extração de informações.
- Consultas RAG.
- Geração de documentação.
- Planejamento técnico.
- Análise complexa.
- Investigação de incidentes.

Implementar:

- Modelos configuráveis.
- Fallback.
- Token counting.
- Limites por requisição.
- Limites por projeto.
- Limites por usuário.
- Limites diários e mensais.
- Prompt caching quando suportado.
- Cache com isolamento de permissões.
- Registro de tokens de entrada.
- Registro de tokens de saída.
- Registro de custos.
- Registro de latência.
- Alertas de orçamento.

Criar dashboard administrativo de utilização.

Não utilizar valores fixos de preços dos provedores diretamente no código.

## 19. Segurança e governança

A segurança deverá fazer parte de todas as fases.

Implementar:

- Autenticação corporativa.
- RBAC.
- Isolamento por organização e projeto.
- Controle de acesso por recurso.
- Propagação das permissões das fontes.
- Criptografia de credenciais.
- Gerenciamento de segredos.
- Auditoria.
- Rate limiting.
- Validação de entradas.
- Proteção contra SSRF.
- Proteção contra prompt injection.
- Sanitização de conteúdo.
- Redação de dados sensíveis.
- Políticas de retenção.
- Exclusão de dados.
- Controle de acesso aos servidores MCP.
- Aprovação humana para operações de escrita.

Considerar LGPD e políticas internas de segurança.

Não enviar dados de pacientes, informações pessoais sensíveis, segredos ou credenciais para provedores de IA.

Utilizar somente provedores homologados pela organização.

Documentar os fluxos de dados e fronteiras de confiança.

Antes de conectar ambientes corporativos reais, exigir autorização formal e validação da equipe de segurança.

## 20. Observabilidade e avaliações

Utilizar OpenTelemetry para instrumentação da aplicação.

Utilizar Langfuse para observabilidade dos agentes, respeitando políticas de retenção e proteção de dados.

Monitorar:

- Execuções de agentes.
- Tool calls.
- Tokens.
- Custos.
- Latência.
- Erros.
- Taxa de sucesso.
- Qualidade de recuperação RAG.
- Feedback dos usuários.
- Precisão das citações.
- Respostas sem evidências.
- Falhas de integração.

Criar conjuntos de avaliação com dados sintéticos ou autorizados.

Avaliar:

- Faithfulness.
- Answer relevance.
- Context precision.
- Context recall.
- Citation correctness.
- Tool selection.
- Segurança.
- Custo.
- Latência.

## 21. Rotas principais do frontend

```text
/
├── /login
├── /dashboard
├── /agents
│   ├── /knowledge
│   ├── /onboarding
│   ├── /planning
│   ├── /impact
│   └── /devops
├── /conversations
├── /conversations/[id]
├── /projects
├── /projects/[id]
├── /integrations
├── /knowledge
├── /knowledge/repositories
├── /knowledge/documents
├── /history
├── /admin
├── /admin/users
├── /admin/permissions
├── /admin/models
├── /admin/usage
├── /admin/audit
└── /settings
```

## 22. APIs principais

```text
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id

GET    /api/integrations
POST   /api/integrations/:provider/connect
POST   /api/integrations/:id/validate
POST   /api/integrations/:id/sync
DELETE /api/integrations/:id

GET    /api/repositories
POST   /api/repositories/:id/index
GET    /api/repositories/:id/index-status

GET    /api/knowledge/documents
POST   /api/knowledge/search

GET    /api/agents
POST   /api/agents/:id/execute

GET    /api/conversations
POST   /api/conversations
GET    /api/conversations/:id
POST   /api/conversations/:id/messages
GET    /api/conversations/:id/stream

GET    /api/executions/:id
POST   /api/executions/:id/cancel

GET    /api/approvals
POST   /api/approvals/:id/approve
POST   /api/approvals/:id/reject

GET    /api/usage
GET    /api/audit
GET    /api/health
```

Documentar contratos, erros, autenticação e permissões no Swagger.

## 23. Roadmap de implementação

### Fase 1 — Fundação e interface

Implementar:

- Monorepo.
- Next.js.
- NestJS.
- Worker.
- PostgreSQL.
- Redis.
- Docker Compose.
- Prisma.
- Autenticação.
- RBAC inicial.
- Design system.
- Dashboard conforme imagem anexada.
- Sidebar.
- Cards dos cinco agentes.
- Interface de chat.
- Projetos.
- Tela de integrações.
- Modo demonstração.

Critérios de aceite:

- Ambiente local executando.
- Interface fiel à referência.
- Navegação funcional.
- Dados de demonstração identificados.
- Build e testes funcionando.
- Documentação de instalação.

### Fase 2 — Integration Engine

Implementar:

- Contrato de conectores.
- Gerenciamento de credenciais.
- GitHub.
- Azure DevOps.
- Jira.
- Confluence.
- GitLab.
- Sincronização.
- Webhooks.
- Filas de processamento.

Critérios de aceite:

- Conectar fontes autorizadas.
- Listar recursos.
- Sincronizar conteúdo.
- Validar permissões.
- Registrar erros.
- Testar com fixtures e ambientes sandbox.

### Fase 3 — Knowledge Engine

Implementar:

- Ingestão.
- Parsing.
- Chunking.
- Embeddings.
- pgvector.
- Busca textual.
- Busca híbrida.
- Indexação incremental.
- Metadados.
- Citações.

Critérios de aceite:

- Indexar um repositório de demonstração.
- Recuperar trechos relevantes.
- Respeitar permissões.
- Identificar origem dos resultados.
- Atualizar somente conteúdo alterado.

### Fase 4 — Project Knowledge Agent

Implementar:

- Abstração de LLM.
- RAG.
- Chat contextualizado.
- Streaming.
- Histórico.
- Citações.
- Diagramas.
- Controle de tokens.
- Avaliações iniciais.

Critérios de aceite:

- Responder perguntas sobre um projeto indexado.
- Apresentar fontes verificáveis.
- Informar ausência de evidências.
- Registrar consumo.
- Respeitar permissões.

Esta fase encerra o primeiro MVP funcional.

### Fase 5 — Onboarding Agent

Implementar:

- Visão geral do projeto.
- Arquitetura.
- Jornadas.
- Checklists.
- Documentação contextualizada.
- Diagramas.

### Fase 6 — Planning Agent

Implementar:

- Leitura de demandas.
- Refinamento técnico.
- Structured Outputs.
- Subtarefas.
- Critérios de aceite.
- Cenários de testes.
- Exportação.
- Aprovação humana.

### Fase 7 — Impact Analyzer

Implementar:

- Análise estática.
- Grafo de dependências.
- Análise de Pull Requests.
- Análise de contratos.
- Classificação de riscos.
- Diagramas de impacto.

### Fase 8 — DevOps Agent

Implementar:

- OpenObserve.
- Kubernetes.
- Jenkins.
- Azure DevOps Pipelines.
- Consultas operacionais.
- Correlação de evidências.
- Relatórios de incidentes.
- MCP.

Utilizar ambientes de teste e acesso somente de leitura.

### Fase 9 — Orquestração multiagente

Implementar:

- LangGraph.
- Supervisor.
- Workflows.
- Checkpoints.
- Tool Registry.
- Human-in-the-loop.
- Controle de execução.
- Consolidação de resultados.

### Fase 10 — Preparação para produção

Implementar:

- Hardening.
- Revisão de segurança.
- Testes de carga.
- Testes de isolamento.
- Avaliações de IA.
- Observabilidade completa.
- Dashboards de custos.
- Kubernetes.
- Helm.
- CI/CD.
- Documentação operacional.
- Backup e recuperação.

A aprovação de segurança deverá ocorrer antes de qualquer implantação corporativa real.

## 24. Regras obrigatórias de desenvolvimento

- Não implementar todas as fases simultaneamente.
- Não criar funcionalidades fora do escopo sem justificativa.
- Não inventar endpoints de APIs externas.
- Consultar documentação oficial.
- Não incluir credenciais no código.
- Não utilizar dados corporativos reais sem autorização.
- Não utilizar any sem justificativa.
- Não ignorar erros de TypeScript.
- Não desabilitar testes para aprovar builds.
- Não criar botões sem comportamento funcional ou indicação de indisponibilidade.
- Não apresentar integrações simuladas como conectadas.
- Não inventar resultados de agentes.
- Não executar operações destrutivas.
- Não alterar infraestrutura corporativa.
- Não enviar código proprietário a provedores não autorizados.
- Manter README e documentação atualizados.
- Registrar decisões arquiteturais em ADRs.
- Criar testes para funcionalidades críticas.
- Priorizar simplicidade e manutenção.

## 25. Documentação e continuidade

Criar e manter:

```text
docs/PROJECT_CONTEXT.md
docs/ARCHITECTURE.md
docs/ROADMAP.md
docs/IMPLEMENTATION_STATUS.md
docs/SECURITY.md
docs/DATA_MODEL.md
docs/INTEGRATIONS.md
docs/AI_AGENTS.md
docs/RAG_PIPELINE.md
docs/MCP_ARCHITECTURE.md
docs/TESTING.md
docs/DEPLOYMENT.md
```

O arquivo IMPLEMENTATION_STATUS.md deverá registrar:

- Fase atual.
- Funcionalidades concluídas.
- Funcionalidades pendentes.
- Decisões tomadas.
- Problemas encontrados.
- Débitos técnicos.
- Testes realizados.
- Próximos passos.

Atualizar esse arquivo ao final de cada etapa para permitir continuidade entre sessões de desenvolvimento.

## 26. Instrução inicial de execução

Comece exclusivamente pela Fase 1.

Antes de implementar:

1. Analise a imagem de referência anexada.
2. Identifique os componentes visuais.
3. Analise os requisitos deste documento.
4. Verifique o ambiente de desenvolvimento.
5. Proponha a arquitetura inicial.
6. Defina as versões das dependências.
7. Apresente a estrutura de diretórios.
8. Crie um plano de implementação detalhado.
9. Documente as decisões arquiteturais.
10. Implemente a fundação do projeto.

Ao concluir:

- Execute os testes.
- Execute lint e typecheck.
- Execute o build.
- Valide a interface visual.
- Documente os comandos de execução.
- Apresente os arquivos criados.
- Informe problemas e limitações.
- Atualize o status do projeto.

Não avance para a Fase 2 sem aprovação explícita.

O objetivo é construir uma plataforma real, funcional, extensível, segura e preparada para evoluir progressivamente até a arquitetura completa do Engineering AI Hub.

5. Estratégia de integração das ferramentas

Um ponto importante da arquitetura é não tratar todas as fontes de informação da mesma maneira.

Integração	Tecnologia	RAG	Consulta em tempo real
GitHub	GitHub Apps / REST	Sim	Sim
GitLab	REST API	Sim	Sim
Azure DevOps	REST API	Sim	Sim
Jira	OAuth / REST	Sim	Sim
Confluence	OAuth / REST	Sim	Sim
Kubernetes	SDK / API	Não*	Sim
Jenkins	REST API	Não*	Sim
OpenObserve	MCP / REST API	Não*	Sim
Teams	Microsoft Graph	Opcional	Sim
Slack	OAuth / Web API	Opcional	Sim


\* Documentações, runbooks e relatórios históricos autorizados podem ser indexados. Logs operacionais e estados dinâmicos devem preferencialmente ser consultados em tempo de execução.

6. Como funcionará a engenharia de contexto

C:\Engineering-AI-Hub\download (1).svg


7. Documentações técnicas para implementação
Tecnologia	Documentação oficial
Next.js	nextjs.org/docs
NestJS	docs.nestjs.com
LangChain	docs.langchain.com
LangGraph	docs.langchain.com
MCP	modelcontextprotocol.io
pgvector	GitHub — pgvector
Langfuse	langfuse.com/docs
OpenObserve	openobserve.ai/docs
OpenObserve MCP	Documentação MCP
Jira API	Atlassian Developer
Confluence API	Atlassian Developer
Azure DevOps API	Microsoft Learn
Kubernetes API	kubernetes.io/docs
Jenkins API	jenkins.io


Depois de validar a qualidade das respostas do Project Knowledge, avançaria para o Planning Agent e o DevOps Agent com OpenObserve.

O grande diferencial do Engineering AI Hub não será simplesmente possuir cinco agentes de IA, mas fornecer a eles contexto técnico confiável, atualizado e integrado às ferramentas da organização.

As tecnologias, a divisão de fases e os prazos acima são decisões arquiteturais propostas. A compatibilidade das APIs, versões das bibliotecas, disponibilidade dos servidores MCP e permissões corporativas deverá ser validada durante a implementação.