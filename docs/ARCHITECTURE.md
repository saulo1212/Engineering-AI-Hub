# Engineering AI Hub — Software Architecture

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Software Architecture |
| Version | 1.0.0 |
| Status | Proposed |
| Architecture Style | Modular Monolith |
| Primary Language | TypeScript |
| Application Type | Internal Corporate AI Platform |
| Repository Strategy | Monorepo |
| Development Agent | Claude Code |

Este documento estabelece a arquitetura técnica proposta para o Engineering AI Hub.

As decisões arquiteturais deverão ser revisadas conforme a evolução do projeto e registradas em Architecture Decision Records (ADRs).

---

## 2. Architecture Overview

O Engineering AI Hub é uma plataforma corporativa interna de inteligência artificial aplicada à engenharia de software.

A arquitetura conecta agentes especializados ao contexto técnico dos projetos, permitindo consultas, análises, planejamento e investigação operacional fundamentados em informações provenientes de ferramentas corporativas.

A solução será organizada em sete camadas principais:

1. Presentation Layer.
2. Application Layer.
3. AI Orchestration Layer.
4. Knowledge Engineering Layer.
5. Integration Layer.
6. Data Layer.
7. Infrastructure and Governance Layer.

A arquitetura deverá permitir evolução independente dos módulos sem exigir a adoção inicial de microsserviços.

---

## 3. Architecture Goals

### Functional Goals

- Centralizar conhecimento técnico.
- Integrar ferramentas corporativas.
- Disponibilizar agentes especializados.
- Recuperar contexto relevante dos projetos.
- Gerar respostas fundamentadas em evidências.
- Auxiliar no planejamento técnico.
- Identificar impactos de alterações.
- Auxiliar na investigação de incidentes.
- Facilitar o onboarding de desenvolvedores.

### Non-Functional Goals

- Security.
- Scalability.
- Maintainability.
- Availability.
- Observability.
- Testability.
- Extensibility.
- Cost Efficiency.
- Data Isolation.
- Fault Tolerance.

---

## 4. Architecture Principles

A implementação deverá respeitar os seguintes princípios:

- Modular Monolith First.
- API First.
- Separation of Concerns.
- SOLID.
- Dependency Injection.
- Composition over Inheritance.
- Secure by Default.
- Least Privilege.
- Observability by Design.
- Human-in-the-loop.
- Event-Driven Processing.
- Provider Independence.
- Evidence-Based AI.
- Context-Aware Authorization.

Não introduzir microsserviços, bancos especializados ou novas tecnologias sem necessidade comprovada.

---

## 5. System Context — C4 Level 1

```mermaid
flowchart TB
    DEV["Developers"]
    TL["Tech Leads"]
    PO["Product Owners"]
    OPS["DevOps Engineers"]
    ARCH["Software Architects"]

    HUB["Engineering AI Hub"]

    DEV --> HUB
    TL --> HUB
    PO --> HUB
    OPS --> HUB
    ARCH --> HUB

    HUB --> GIT["GitHub / GitLab"]
    HUB --> AZURE["Azure DevOps"]
    HUB --> JIRA["Jira"]
    HUB --> CONF["Confluence"]
    HUB --> K8S["Kubernetes"]
    HUB --> JENKINS["Jenkins"]
    HUB --> OO["OpenObserve"]
    HUB --> LLM["Approved LLM Providers"]
    HUB --> IDP["Corporate Identity Provider"]
    HUB --> COMM["Teams / Slack"]
```

O Engineering AI Hub atua como uma camada de inteligência sobre o ecossistema corporativo existente.

A plataforma não substitui as ferramentas corporativas. Ela integra, interpreta e contextualiza suas informações.

---

## 6. Container Architecture — C4 Level 2

```mermaid
flowchart TB
    USER["Corporate User"]

    WEB["Next.js Web Application"]
    API["NestJS Backend API"]
    WORKER["Background Worker"]

    AI["AI Orchestration Engine"]
    RAG["Knowledge Engine"]
    CONNECTORS["Integration Engine"]
    MCP["MCP Client Manager"]

    DB[("PostgreSQL + pgvector")]
    REDIS[("Redis")]
    STORAGE[("S3 / MinIO")]

    LLM["LLM Providers"]
    EXT["Corporate Tools"]
    OBS["OpenObserve / Langfuse"]

    USER --> WEB
    WEB --> API

    API --> AI
    API --> DB
    API --> REDIS

    AI --> RAG
    AI --> CONNECTORS
    AI --> MCP
    AI --> LLM

    RAG --> DB
    RAG --> STORAGE

    CONNECTORS --> EXT
    MCP --> EXT

    REDIS --> WORKER
    WORKER --> RAG
    WORKER --> CONNECTORS
    WORKER --> DB

    API --> OBS
    WORKER --> OBS
    AI --> OBS
```

Os componentes AI Orchestration Engine, Knowledge Engine e Integration Engine são módulos lógicos da aplicação, não serviços independentes obrigatórios.

### Deployable Applications

| Application | Responsibility |
|---|---|
| Web | Interface e experiência do usuário |
| API | Regras de negócio, autorização e execução dos agentes |
| Worker | Processamento assíncrono e indexação |
| PostgreSQL | Persistência relacional e vetorial |
| Redis | Cache e filas |
| Object Storage | Arquivos e artefatos autorizados |

---

## 7. Technology Stack

### Presentation Layer

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- React Flow.
- Mermaid.
- Recharts.
- React Markdown.
- Server-Sent Events.

### Application Layer

- NestJS.
- TypeScript.
- Prisma ORM.
- REST API.
- Swagger/OpenAPI.
- Pino.
- OIDC.
- RBAC.

### AI Layer

- LangChain.js.
- LangGraph.js.
- MCP TypeScript SDK.
- Tool Calling.
- Structured Outputs.
- RAG.
- Embeddings.
- Hybrid Search.
- Reranking.
- LLM Router.
- Langfuse.

### Data Layer

- PostgreSQL.
- pgvector.
- PostgreSQL Full-Text Search.
- Redis.
- BullMQ.
- S3 ou MinIO.

### Infrastructure Layer

- Docker.
- Docker Compose.
- Kubernetes.
- Helm.
- OpenTelemetry.
- OpenObserve.
- Azure DevOps Pipelines ou GitHub Actions.

### Development Tooling

- pnpm Workspaces.
- Turborepo.
- Biome.
- Vitest.
- Jest.
- Playwright.
- Conventional Commits.

As versões das dependências deverão ser definidas durante a inicialização do projeto, considerando estabilidade e compatibilidade.

---

## 8. Monorepo Architecture

```text
engineering-ai-hub/
├── apps/
│   ├── web/
│   ├── api/
│   └── worker/
│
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
│
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── helm/
│
├── docs/
│   ├── adr/
│   ├── architecture/
│   ├── integrations/
│   ├── agents/
│   ├── security/
│   └── assets/
│
├── .claude/
│   └── agents/
│
├── PROJECT_SPEC.md
├── CLAUDE.md
├── AGENTS.md
├── README.md
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
├── biome.json
└── .env.example
```

### Dependency Rules

- Applications may depend on shared packages.
- Shared packages must not depend on applications.
- UI packages must not depend on backend implementations.
- Contracts must not contain infrastructure dependencies.
- AI agents must depend on interfaces and approved tools.
- Connectors must not depend directly on specific agents.
- Domain logic must not depend on HTTP controllers.
- Circular dependencies are prohibited.

Criar os pacotes progressivamente conforme as fases de implementação.

---

## 9. Frontend Architecture

A aplicação frontend será desenvolvida utilizando Next.js com App Router.

### Visual Reference

A referência oficial da interface está disponível em:

`docs/assets/interface-reference.png`

A interface deverá preservar:

- Tema escuro.
- Identidade visual premium.
- Sidebar lateral.
- Cards dos cinco agentes.
- Seletor de projeto.
- Área central de conversação.
- Painel de integrações.
- Painel de contexto indexado.
- Indicadores de execução.
- Cores específicas por agente.

### Frontend Structure

```text
apps/web/src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── agents/
│   ├── conversations/
│   ├── projects/
│   ├── integrations/
│   ├── knowledge/
│   ├── history/
│   ├── admin/
│   └── settings/
│
├── components/
│   ├── layout/
│   ├── dashboard/
│   ├── agents/
│   ├── chat/
│   ├── diagrams/
│   ├── integrations/
│   └── shared/
│
├── features/
├── hooks/
├── services/
├── stores/
├── schemas/
├── types/
├── providers/
├── lib/
└── styles/
```

### State Management

| State Type | Technology |
|---|---|
| Server State | TanStack Query |
| Global UI State | Zustand |
| Form State | React Hook Form |
| Validation | Zod |
| Local Component State | React Hooks |
| Streaming State | SSE Client |

### Chat Architecture

A interface de conversação deverá suportar:

- Streaming de respostas.
- Markdown.
- Blocos de código.
- Syntax highlighting.
- Tabelas.
- Diagramas Mermaid.
- Diagramas React Flow.
- Gráficos.
- Citações.
- Indicadores de ferramentas.
- Histórico.
- Cancelamento.
- Feedback.

Todo conteúdo Markdown, HTML ou diagrama produzido pelo LLM deverá ser renderizado de maneira segura, sem permitir execução arbitrária de scripts.

---

## 10. Backend Architecture

O backend será implementado como um monólito modular utilizando NestJS.

```text
apps/api/src/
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
├── health/
├── common/
└── config/
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| Auth | Autenticação e sessões |
| Users | Gerenciamento de usuários |
| Organizations | Contexto organizacional |
| Projects | Gerenciamento de projetos |
| Permissions | Autorização |
| Conversations | Histórico de conversas |
| Agents | Execução de agentes |
| Integrations | Conectores corporativos |
| Knowledge | Gerenciamento do conhecimento |
| Ingestion | Processamento de conteúdo |
| Retrieval | Recuperação de contexto |
| Orchestration | Workflows de IA |
| LLM | Provedores e roteamento |
| MCP | Gerenciamento de ferramentas |
| Usage | Tokens e custos |
| Audit | Auditoria |
| Evaluations | Qualidade das respostas |
| Health | Disponibilidade da aplicação |

### Module Internal Structure

Utilizar separação de responsabilidades quando necessário:

```text
module/
├── application/
│   ├── use-cases/
│   └── services/
├── domain/
│   ├── entities/
│   └── interfaces/
├── infrastructure/
│   ├── repositories/
│   └── adapters/
├── presentation/
│   ├── controllers/
│   └── dto/
└── module.ts
```

Não aplicar estruturas complexas a módulos simples sem justificativa.

---

## 11. AI Systems Architecture

```mermaid
flowchart TB
    REQUEST["User Request"]

    AUTH["Authorization Layer"]
    CONTEXT["Project Context Resolver"]
    ROUTER["Intent Router"]
    SUPERVISOR["Agent Supervisor"]

    KNOWLEDGE["Project Knowledge"]
    ONBOARDING["Onboarding Agent"]
    PLANNING["Planning Agent"]
    IMPACT["Impact Analyzer"]
    DEVOPS["DevOps Agent"]

    RAG["Knowledge Engine"]
    TOOLS["Tool Registry"]
    LLM["LLM Router"]

    VALIDATOR["Response Validation"]
    RESPONSE["Streaming Response"]

    REQUEST --> AUTH
    AUTH --> CONTEXT
    CONTEXT --> ROUTER
    ROUTER --> SUPERVISOR

    SUPERVISOR --> KNOWLEDGE
    SUPERVISOR --> ONBOARDING
    SUPERVISOR --> PLANNING
    SUPERVISOR --> IMPACT
    SUPERVISOR --> DEVOPS

    KNOWLEDGE --> RAG
    ONBOARDING --> RAG
    PLANNING --> RAG
    IMPACT --> RAG
    DEVOPS --> TOOLS

    RAG --> LLM
    TOOLS --> LLM

    LLM --> VALIDATOR
    VALIDATOR --> RESPONSE
```

### Core Components

- Agent Registry.
- Agent Executor.
- Agent Supervisor.
- Intent Router.
- Project Context Resolver.
- Context Builder.
- Prompt Registry.
- Tool Registry.
- LLM Router.
- Response Validator.
- Citation Builder.
- Execution Budget Manager.
- Human Approval Manager.

A primeira versão poderá utilizar execução direta de agentes. O supervisor multiagente será introduzido na fase correspondente.

---

## 12. Agent Contract

Todos os agentes deverão respeitar um contrato comum.

```typescript
export interface AgentExecutionContext {
  executionId: string;
  organizationId: string;
  projectId: string;
  userId: string;
  conversationId?: string;
  permissions: string[];
  allowedTools: string[];
  maxTokens: number;
  maxToolCalls: number;
  timeoutMs: number;
}

export interface AgentInput {
  message: string;
  attachments?: string[];
}

export interface AgentCitation {
  sourceId: string;
  sourceType: string;
  title: string;
  url?: string;
  filePath?: string;
  commitHash?: string;
  startLine?: number;
  endLine?: number;
}

export interface AgentOutput {
  answer: string;
  citations: AgentCitation[];
  warnings: string[];
  executionId: string;
}

export interface EngineeringAgent {
  readonly id: string;
  readonly name: string;
  readonly description: string;

  execute(
    input: AgentInput,
    context: AgentExecutionContext,
  ): Promise<AgentOutput>;
}
```

O contrato acima é conceitual e deverá evoluir para suportar streaming, cancelamento, structured outputs e execução persistente.

As permissões presentes no contexto devem ser determinadas pelo backend, nunca aceitas diretamente do cliente.

---

## 13. Project Knowledge Agent

### Responsibility

Responder perguntas sobre código-fonte, arquitetura, documentação e regras de negócio.

### Data Sources

- GitHub.
- GitLab.
- Azure Repos.
- Confluence.
- Jira.
- Azure Boards.
- Documentação interna.

### Execution Flow

```mermaid
flowchart TD
    A["User Question"]
    B["Resolve Project Context"]
    C["Authorize Resources"]
    D["Hybrid Retrieval"]
    E["Reranking"]
    F["Context Builder"]
    G["LLM Generation"]
    H["Citation Validation"]
    I["Final Answer"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I
```

### Output

- Explicação técnica.
- Regras de negócio.
- Serviços envolvidos.
- Arquivos relevantes.
- Diagramas.
- Referências.
- Limitações da resposta.

O agente deverá informar quando não existirem evidências suficientes.

---

## 14. Onboarding Agent

### Responsibility

Auxiliar novos desenvolvedores na compreensão dos projetos.

### Capabilities

- Visão geral da arquitetura.
- Mapeamento de tecnologias.
- Organização dos repositórios.
- Fluxos de negócio.
- Configuração de ambiente.
- Convenções de desenvolvimento.
- Documentação relevante.
- Jornadas de aprendizado.
- Checklists de onboarding.

### Dependencies

- Knowledge Engine.
- Project Knowledge Agent.
- Repository Connectors.
- Documentation Connectors.

### Output

```text
Project Overview
    Architecture
    Technology Stack
    Repository Map
    Business Flows
    Local Setup
    Development Standards
    Learning Journey
    Onboarding Checklist
```

---

## 15. Planning Agent

### Responsibility

Transformar demandas de negócio em propostas de implementação técnica.

### Data Sources

- Jira.
- Azure Boards.
- Confluence.
- Repositórios Git.
- Documentação técnica.

### Execution Flow

```mermaid
flowchart TD
    A["Business Requirement"]
    B["Requirement Analysis"]
    C["Project Knowledge"]
    D["Impact Analysis"]
    E["Technical Planning"]
    F["Structured Output"]
    G["Human Review"]
    H["Export / Approved Publication"]

    A --> B --> C --> D
    D --> E --> F --> G --> H
```

### Structured Output

- Resumo da demanda.
- Requisitos funcionais.
- Requisitos não funcionais.
- Contexto técnico.
- Aplicações impactadas.
- Dependências.
- Plano de implementação.
- Subtarefas.
- Critérios de aceite.
- Cenários de testes.
- Riscos.
- Dúvidas pendentes.
- Referências.

A publicação de tarefas em ferramentas externas deverá exigir autorização e aprovação humana.

---

## 16. Impact Analyzer

### Responsibility

Identificar possíveis impactos de alterações em código, contratos, serviços e infraestrutura.

### Architecture

```mermaid
flowchart TB
    CHANGE["Requirement / Pull Request"]
    PARSER["Code Parser"]
    STATIC["Static Analysis"]
    GRAPH["Dependency Graph"]
    CONTRACTS["API Contract Analysis"]
    RAG["Knowledge Engine"]
    AI["LLM Analysis"]
    REPORT["Impact Report"]

    CHANGE --> PARSER
    PARSER --> STATIC
    STATIC --> GRAPH
    STATIC --> CONTRACTS
    GRAPH --> AI
    CONTRACTS --> AI
    RAG --> AI
    AI --> REPORT
```

### Dependency Sources

- Imports.
- Exports.
- Classes.
- Functions.
- API endpoints.
- HTTP clients.
- OpenAPI contracts.
- Database schemas.
- Event producers.
- Event consumers.
- Shared packages.
- Environment configurations.

Utilizar análise estática e parsing estrutural antes de solicitar interpretação ao LLM.

Avaliar Tree-sitter para suportar múltiplas linguagens.

### Dependency Graph

Inicialmente utilizar PostgreSQL.

Entidades propostas:

- DependencyNode.
- DependencyEdge.
- RepositorySymbol.
- ServiceContract.
- ServiceDependency.
- ImpactAnalysis.

Avaliar Neo4j ou outro banco de grafos somente quando limitações reais justificarem sua adoção.

---

## 17. DevOps Agent

### Responsibility

Auxiliar na investigação de incidentes e falhas operacionais.

### Integration Sources

- OpenObserve.
- Kubernetes.
- Azure DevOps.
- Jenkins.
- GitHub.
- GitLab.
- Runbooks.
- Documentação técnica.

### Execution Architecture

```mermaid
flowchart TB
    INCIDENT["Incident Request"]

    DEVOPS["DevOps Agent"]

    OO["OpenObserve"]
    K8S["Kubernetes"]
    CI["CI/CD Pipelines"]
    GIT["Git Repositories"]
    DOCS["Runbooks / Documentation"]

    CORRELATION["Evidence Correlation"]
    ANALYSIS["LLM Analysis"]
    REPORT["Incident Report"]

    INCIDENT --> DEVOPS

    DEVOPS --> OO
    DEVOPS --> K8S
    DEVOPS --> CI
    DEVOPS --> GIT
    DEVOPS --> DOCS

    OO --> CORRELATION
    K8S --> CORRELATION
    CI --> CORRELATION
    GIT --> CORRELATION
    DOCS --> CORRELATION

    CORRELATION --> ANALYSIS
    ANALYSIS --> REPORT
```

### Incident Report

- Resumo.
- Serviço afetado.
- Ambiente.
- Período analisado.
- Linha do tempo.
- Logs relevantes.
- Métricas.
- Traces.
- Deployments relacionados.
- Alterações de código.
- Evidências.
- Hipóteses.
- Recomendações.
- Informações pendentes.

### Restrictions

O DevOps Agent deverá operar inicialmente em modo somente leitura.

Não poderá:

- Reiniciar pods.
- Executar comandos arbitrários.
- Alterar workloads.
- Executar rollbacks.
- Disparar pipelines.
- Alterar configurações.
- Acessar Kubernetes Secrets.

---

## 18. Knowledge Engineering Architecture

O Knowledge Engine será responsável por transformar conteúdo corporativo autorizado em conhecimento recuperável pelos agentes.

### Ingestion Pipeline

```mermaid
flowchart TD
    A["Corporate Sources"]
    B["Source Connectors"]
    C["Permission Validation"]
    D["Content Extraction"]
    E["Secret Detection"]
    F["Sanitization"]
    G["Structural Parsing"]
    H["Chunking"]
    I["Metadata Extraction"]
    J["Embedding Generation"]
    K["PostgreSQL + pgvector"]
    L["Text Search Index"]

    A --> B --> C --> D
    D --> E --> F --> G
    G --> H --> I --> J
    J --> K
    I --> L
```

### Supported Content

- Source code.
- Markdown.
- Technical documentation.
- Architecture documents.
- ADRs.
- API specifications.
- Business requirements.
- Authorized PDFs.
- Configuration files without secrets.

### Code Parsing

Priorizar unidades semanticamente relevantes:

- Classes.
- Functions.
- Methods.
- Interfaces.
- Components.
- Modules.
- API contracts.

### Document Parsing

Priorizar:

- Titles.
- Sections.
- Subsections.
- Paragraphs.
- Tables.
- Hierarchical context.

### Chunk Metadata

Cada chunk deverá possuir metadados suficientes para autorização e rastreabilidade.

```typescript
export interface KnowledgeChunkMetadata {
  organizationId: string;
  projectId: string;
  sourceId: string;
  repositoryId?: string;
  branch?: string;
  commitHash?: string;
  filePath?: string;
  language?: string;
  symbolName?: string;
  startLine?: number;
  endLine?: number;
  sourceUrl?: string;
  contentHash: string;
  embeddingModel: string;
  indexedAt: string;
}
```

Os controles de acesso deverão ser mantidos em estruturas verificáveis pelo backend.

---

## 19. RAG Retrieval Architecture

```mermaid
flowchart TD
    A["User Query"]
    B["Project and Permission Filters"]
    C["Query Processing"]

    D["Vector Search"]
    E["Full-Text Search"]

    F["Reciprocal Rank Fusion"]
    G["Deduplication"]
    H["Reranking"]
    I["Context Budget"]
    J["Context Builder"]
    K["LLM"]
    L["Answer with Citations"]

    A --> B --> C

    C --> D
    C --> E

    D --> F
    E --> F

    F --> G --> H --> I
    I --> J --> K --> L
```

### Retrieval Strategy

1. Identificar projeto ativo.
2. Validar acesso aos recursos.
3. Processar a consulta.
4. Executar busca vetorial.
5. Executar busca textual.
6. Combinar resultados.
7. Remover duplicações.
8. Aplicar reranking quando necessário.
9. Limitar contexto.
10. Gerar resposta.
11. Validar referências.

### Initial Configuration

| Configuration | Initial Proposal |
|---|---|
| Vector Database | pgvector |
| Text Search | PostgreSQL FTS |
| Hybrid Ranking | Reciprocal Rank Fusion |
| Vector Index | HNSW, quando necessário |
| Initial Retrieval Candidates | 20–50 |
| Final Context Chunks | 5–12 |
| Chunk Size | 500–1.000 tokens |
| Chunk Overlap | 50–150 tokens |
| Reranking | Configurable |

Os parâmetros são hipóteses iniciais e deverão ser ajustados com avaliações de qualidade, latência e custo.

Para código-fonte, priorizar chunking estrutural em vez de aplicar tamanhos fixos indiscriminadamente.

---

## 20. Incremental Indexing

A plataforma não deverá reindexar todo o conteúdo a cada alteração.

```mermaid
flowchart TD
    A["Webhook / Scheduled Sync"]
    B["Discover Changes"]
    C["Compare Commit and Content Hash"]
    D{"Content Changed?"}

    D -->|No| E["Skip"]
    D -->|Yes| F["Validate Permissions"]
    F --> G["Parse Changed Content"]
    G --> H["Generate New Chunks"]
    H --> I["Generate Embeddings"]
    I --> J["Update Index"]
    J --> K["Remove Obsolete Chunks"]
    K --> L["Register Sync Result"]
```

### Indexing Rules

- Utilizar content hashes.
- Registrar commit hashes.
- Registrar versões dos documentos.
- Processar arquivos modificados.
- Remover arquivos excluídos.
- Invalidar caches relacionados.
- Reavaliar permissões.
- Registrar falhas.
- Garantir idempotência.

Alterações de permissões deverão invalidar o acesso ao conteúdo mesmo quando o conteúdo não tiver sido modificado.

---

## 21. Integration Engine Architecture

```mermaid
flowchart TB
    AGENTS["AI Agents"]
    ENGINE["Integration Engine"]

    AUTH["Credential Manager"]
    REGISTRY["Connector Registry"]
    POLICY["Authorization Policy"]
    EXECUTOR["Tool Executor"]

    GIT["Git Connectors"]
    AZURE["Azure DevOps Connector"]
    ATLASSIAN["Atlassian Connectors"]
    K8S["Kubernetes Connector"]
    JENKINS["Jenkins Connector"]
    OO["OpenObserve Connector"]

    AGENTS --> ENGINE

    ENGINE --> AUTH
    ENGINE --> REGISTRY
    ENGINE --> POLICY
    ENGINE --> EXECUTOR

    EXECUTOR --> GIT
    EXECUTOR --> AZURE
    EXECUTOR --> ATLASSIAN
    EXECUTOR --> K8S
    EXECUTOR --> JENKINS
    EXECUTOR --> OO
```

### Connector Contract

```typescript
export interface IntegrationContext {
  organizationId: string;
  projectId: string;
  integrationId: string;
  userId: string;
}

export interface IntegrationConnector {
  readonly provider: string;

  validateConnection(
    context: IntegrationContext,
  ): Promise<boolean>;

  discoverResources(
    context: IntegrationContext,
  ): Promise<unknown[]>;

  synchronize(
    context: IntegrationContext,
  ): Promise<void>;

  getHealthStatus(
    context: IntegrationContext,
  ): Promise<unknown>;
}
```

Capacidades adicionais deverão ser representadas por interfaces específicas.

Nem todos os conectores precisam implementar sincronização, OAuth, webhooks ou operações de escrita.

### Integration Matrix

| Provider | Authentication | Integration | Data Strategy |
|---|---|---|---|
| GitHub | GitHub App | REST / GraphQL | RAG + Live |
| GitLab | OAuth / Scoped Token | REST API | RAG + Live |
| Azure DevOps | Entra ID / Supported Token | REST API | RAG + Live |
| Jira Cloud | OAuth 2.0 | REST API | RAG + Live |
| Confluence Cloud | OAuth 2.0 | REST API | RAG + Live |
| Kubernetes | Restricted Service Account | Kubernetes API | Live |
| Jenkins | Restricted API Token | Remote API | Live |
| OpenObserve | Supported Credentials | MCP / REST | Live |
| Teams | Microsoft Entra ID | Microsoft Graph | Optional |
| Slack | OAuth 2.0 | Web API | Optional |

Validar as estratégias de autenticação conforme a versão, edição e políticas de cada ferramenta corporativa.

---

## 22. MCP Architecture

O Model Context Protocol será utilizado para disponibilizar ferramentas externas aos agentes de forma padronizada.

```mermaid
flowchart TB
    AGENT["AI Agent"]
    REGISTRY["Tool Registry"]
    POLICY["Tool Authorization"]
    VALIDATOR["Input Validation"]
    BUDGET["Execution Budget"]
    MANAGER["MCP Client Manager"]

    OO["OpenObserve MCP"]
    GIT["Approved Git MCP"]
    OTHER["Other Approved MCP Servers"]

    SANITIZER["Result Sanitizer"]
    AUDIT["Audit Logger"]

    AGENT --> REGISTRY
    REGISTRY --> POLICY
    POLICY --> VALIDATOR
    VALIDATOR --> BUDGET
    BUDGET --> MANAGER

    MANAGER --> OO
    MANAGER --> GIT
    MANAGER --> OTHER

    OO --> SANITIZER
    GIT --> SANITIZER
    OTHER --> SANITIZER

    SANITIZER --> AUDIT
    AUDIT --> AGENT
```

### MCP Components

- MCP Registry.
- MCP Client Manager.
- Tool Discovery.
- Tool Registry.
- Tool Permission Validator.
- Tool Input Validator.
- Tool Result Sanitizer.
- Tool Execution Logger.
- Execution Budget Manager.

### Transport

Utilizar transportes suportados pelo SDK oficial:

- Streamable HTTP.
- stdio em ambientes locais controlados.

### Tool Security

Cada ferramenta deverá possuir:

- Identificador.
- Input schema.
- Output validation.
- Permissões necessárias.
- Timeout.
- Limite de resultados.
- Classificação de risco.
- Política de aprovação.

Não disponibilizar automaticamente todas as ferramentas descobertas por um servidor MCP.

Utilizar allowlists explícitas.

---

## 23. OpenObserve Architecture

O OpenObserve terá duas responsabilidades distintas:

1. Fonte de dados operacionais para o DevOps Agent.
2. Plataforma de observabilidade do próprio Engineering AI Hub.

### Incident Investigation

```mermaid
sequenceDiagram
    participant U as Developer
    participant A as DevOps Agent
    participant T as Tool Registry
    participant O as OpenObserve
    participant K as Kubernetes
    participant C as CI/CD
    participant L as LLM

    U->>A: Investigate HTTP 502
    A->>T: Request authorized tools
    T->>O: Query filtered logs
    O-->>T: Aggregated errors
    T->>O: Query metrics and traces
    O-->>T: Operational evidence
    T->>K: Query workload status
    K-->>T: Pods and events
    T->>C: Query deployments
    C-->>T: Deployment history
    T-->>A: Sanitized evidence
    A->>L: Analyze correlated evidence
    L-->>A: Preliminary diagnosis
    A-->>U: Report with references
```

### Logical Tool Definitions

- search_logs.
- aggregate_errors.
- query_metrics.
- search_traces.
- get_error_patterns.
- get_service_health.
- correlate_incident.

Esses nomes representam ferramentas internas propostas, não necessariamente nomes nativos da API ou do servidor MCP do OpenObserve.

### Query Restrictions

- Authorized organization.
- Authorized streams.
- Authorized environment.
- Authorized service.
- Maximum time range.
- Maximum result size.
- Query timeout.
- Read-only operations.

### Data Processing

```text
Raw Operational Data
        |
        v
Filtering
        |
        v
Aggregation
        |
        v
Pattern Extraction
        |
        v
Sensitive Data Redaction
        |
        v
Context Budget
        |
        v
LLM Analysis
```

Não armazenar indiscriminadamente logs operacionais no pgvector.

Consultar informações operacionais em tempo de execução.

---

## 24. LLM Provider Architecture

```mermaid
flowchart TB
    AGENT["AI Agents"]
    ROUTER["LLM Router"]

    POLICY["Model Selection Policy"]
    BUDGET["Token Budget"]
    FALLBACK["Fallback Policy"]

    OPENAI["OpenAI"]
    AZURE["Azure OpenAI"]
    ANTHROPIC["Anthropic"]
    GEMINI["Google Gemini"]
    LOCAL["Approved Local Models"]

    USAGE["Usage Tracking"]
    OBS["Langfuse"]

    AGENT --> ROUTER

    ROUTER --> POLICY
    ROUTER --> BUDGET
    ROUTER --> FALLBACK

    ROUTER --> OPENAI
    ROUTER --> AZURE
    ROUTER --> ANTHROPIC
    ROUTER --> GEMINI
    ROUTER --> LOCAL

    ROUTER --> USAGE
    ROUTER --> OBS
```

### Provider Contract

```typescript
export interface LLMRequest {
  model: string;
  messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }>;
  maxOutputTokens: number;
  temperature?: number;
}

export interface LLMResponse {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export interface LLMProvider {
  readonly provider: string;

  generate(
    request: LLMRequest,
  ): Promise<LLMResponse>;
}
```

O contrato é uma abstração inicial. A implementação deverá suportar streaming, tool calls, structured outputs e cancelamento conforme a capacidade de cada provedor.

### Model Selection

| Task | Model Category |
|---|---|
| Intent classification | Lightweight |
| Metadata extraction | Lightweight |
| Simple RAG queries | Standard |
| Technical documentation | Standard |
| Technical planning | Advanced |
| Impact analysis | Advanced |
| Incident investigation | Advanced |

Os modelos deverão ser configuráveis.

Fallbacks somente poderão utilizar provedores autorizados para a classificação dos dados processados.

---

## 25. Multi-Agent Orchestration

Utilizar LangGraph.js para workflows explícitos e controlados.

### Planning Workflow

```mermaid
flowchart TD
    START["Start"]
    AUTH["Authorize Request"]
    CONTEXT["Resolve Project"]
    INTENT["Classify Intent"]
    KNOWLEDGE["Project Knowledge"]
    IMPACT["Impact Analyzer"]
    PLANNING["Planning Agent"]
    VALIDATE["Validate Output"]
    REVIEW["Human Review"]
    END["Finish"]

    START --> AUTH --> CONTEXT --> INTENT
    INTENT --> KNOWLEDGE
    KNOWLEDGE --> IMPACT
    IMPACT --> PLANNING
    PLANNING --> VALIDATE
    VALIDATE --> REVIEW
    REVIEW --> END
```

### Workflow State

```typescript
export interface AgentWorkflowState {
  executionId: string;
  organizationId: string;
  projectId: string;
  userId: string;
  intent: string;
  messages: unknown[];
  evidence: unknown[];
  citations: unknown[];
  completedSteps: string[];
  remainingTokens: number;
  remainingToolCalls: number;
  status: string;
}
```

### Execution Controls

- Maximum workflow steps.
- Maximum tool calls.
- Maximum token budget.
- Maximum execution time.
- Checkpoints.
- Cancellation.
- Controlled retries.
- Human approval.
- Failure recovery.

Não permitir comunicação indefinida ou loops ilimitados entre agentes.

---

## 26. Data Architecture

PostgreSQL será o banco principal da plataforma.

### Core Entities

```mermaid
erDiagram
    ORGANIZATION ||--o{ MEMBERSHIP : contains
    USER ||--o{ MEMBERSHIP : belongs
    ORGANIZATION ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_MEMBER : authorizes
    USER ||--o{ PROJECT_MEMBER : accesses

    ORGANIZATION ||--o{ INTEGRATION : configures
    PROJECT ||--o{ PROJECT_INTEGRATION : enables
    INTEGRATION ||--o{ PROJECT_INTEGRATION : provides

    PROJECT ||--o{ REPOSITORY : indexes
    PROJECT ||--o{ DOCUMENT : contains
    DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ DOCUMENT_CHUNK : splits
    DOCUMENT_CHUNK ||--o{ EMBEDDING : represents

    PROJECT ||--o{ CONVERSATION : contains
    USER ||--o{ CONVERSATION : creates
    CONVERSATION ||--o{ MESSAGE : contains
    MESSAGE ||--o{ MESSAGE_CITATION : references

    PROJECT ||--o{ AGENT_EXECUTION : runs
    AGENT_EXECUTION ||--o{ TOOL_EXECUTION : invokes
    AGENT_EXECUTION ||--o{ USAGE_RECORD : consumes
    AGENT_EXECUTION ||--o{ APPROVAL_REQUEST : requests
```

### Data Categories

| Category | Storage |
|---|---|
| Users and permissions | PostgreSQL |
| Projects | PostgreSQL |
| Integration metadata | PostgreSQL |
| Credentials | Approved Secret Manager |
| Conversations | PostgreSQL |
| Documents | PostgreSQL / Object Storage |
| Document chunks | PostgreSQL |
| Embeddings | pgvector |
| Dependency graph | PostgreSQL |
| Cache | Redis |
| Job queues | Redis / BullMQ |
| Operational logs | OpenObserve |
| AI execution telemetry | Langfuse |
| Large authorized artifacts | S3 / MinIO |

O modelo relacional detalhado deverá ser documentado em `docs/DATA_MODEL.md`.

---

## 27. Background Processing Architecture

BullMQ e Redis serão utilizados para processamento assíncrono.

```mermaid
flowchart LR
    API["NestJS API"]
    QUEUE["Redis / BullMQ"]
    WORKER["Worker Application"]
    DB["PostgreSQL"]
    SOURCES["Corporate Sources"]
    EMBEDDINGS["Embedding Provider"]

    API --> QUEUE
    QUEUE --> WORKER
    WORKER --> SOURCES
    WORKER --> EMBEDDINGS
    WORKER --> DB
```

### Proposed Queues

| Queue | Responsibility |
|---|---|
| integration-sync | Sincronização de integrações |
| repository-indexing | Indexação de código |
| document-ingestion | Processamento de documentos |
| embedding-generation | Geração de embeddings |
| permission-sync | Atualização de permissões |
| dependency-analysis | Análise estática |
| evaluation | Avaliações de IA |
| notifications | Notificações autorizadas |

### Processing Requirements

- Idempotency.
- Retry policies.
- Exponential backoff.
- Job timeout.
- Concurrency control.
- Failure tracking.
- Failed job recovery.
- Correlation IDs.
- Progress tracking.

As filas deverão ser criadas conforme as funcionalidades forem implementadas.

---

## 28. API and Streaming Architecture

### REST API

Utilizar APIs REST versionadas.

```text
/api/v1/auth
/api/v1/users
/api/v1/organizations
/api/v1/projects
/api/v1/integrations
/api/v1/repositories
/api/v1/knowledge
/api/v1/agents
/api/v1/conversations
/api/v1/executions
/api/v1/approvals
/api/v1/usage
/api/v1/audit
/api/v1/health
```

### Streaming

Utilizar Server-Sent Events para transmitir respostas e eventos de execução.

```mermaid
sequenceDiagram
    participant W as Web Application
    participant A as NestJS API
    participant E as Agent Executor
    participant L as LLM Provider

    W->>A: POST conversation message
    A-->>W: Execution ID
    W->>A: Subscribe to execution stream
    A->>E: Execute agent
    E-->>A: Execution started
    A-->>W: SSE started
    E-->>A: Tool progress
    A-->>W: SSE tool progress
    E->>L: Generate response
    L-->>E: Token chunks
    E-->>A: Message delta
    A-->>W: SSE message delta
    E-->>A: Citations and usage
    A-->>W: SSE completed
```

### Event Types

```text
execution.started
execution.progress
tool.started
tool.completed
tool.failed
message.delta
message.completed
citations.available
usage.updated
approval.required
execution.completed
execution.failed
execution.cancelled
```

Os eventos deverão possuir identificadores de execução e sequência.

Implementar reconexão, cancelamento, autorização do stream e tratamento de falhas.

---

## 29. Authentication and Authorization

### Authentication

Utilizar OpenID Connect com provedor corporativo homologado.

Microsoft Entra ID será a opção preferencial, sujeita à aprovação da organização.

### Authorization Model

Utilizar RBAC combinado com autorização por recurso.

```mermaid
flowchart TD
    REQUEST["Incoming Request"]
    AUTH["Validate Identity"]
    ORG["Validate Organization"]
    PROJECT["Validate Project Membership"]
    RESOURCE["Validate Resource Permissions"]
    TOOL["Validate Tool Permissions"]
    POLICY["Validate Data Policy"]
    EXECUTE["Execute Authorized Operation"]

    REQUEST --> AUTH --> ORG
    ORG --> PROJECT --> RESOURCE
    RESOURCE --> TOOL --> POLICY
    POLICY --> EXECUTE
```

### Proposed Roles

| Role | Responsibility |
|---|---|
| Organization Admin | Administração organizacional |
| Project Admin | Configuração de projetos |
| Tech Lead | Revisão e planejamento |
| Developer | Utilização dos agentes |
| DevOps Engineer | Consultas operacionais autorizadas |
| Viewer | Acesso restrito de leitura |

As permissões efetivas deverão ser configuráveis.

Uma role não deverá conceder automaticamente acesso a todos os repositórios, documentos ou ambientes.

---

## 30. Security Architecture

### Trust Boundaries

```mermaid
flowchart TB
    USER["Corporate User"]

    subgraph APP["Application Trust Boundary"]
        WEB["Web"]
        API["API"]
        AUTH["Authorization"]
        AI["AI Engine"]
        DATA["Data Layer"]
    end

    subgraph CORP["Corporate Systems"]
        GIT["Repositories"]
        DOCS["Documentation"]
        OBS["Observability"]
        K8S["Infrastructure"]
    end

    subgraph PROVIDER["Approved AI Provider"]
        LLM["LLM / Embeddings"]
    end

    USER --> WEB
    WEB --> API
    API --> AUTH
    AUTH --> AI
    AI --> DATA
    AI --> GIT
    AI --> DOCS
    AI --> OBS
    AI --> K8S
    AI --> LLM
```

### Security Controls

- Authentication.
- Resource authorization.
- Least privilege.
- Encryption in transit.
- Encryption at rest.
- Secret management.
- Audit logging.
- Input validation.
- Output sanitization.
- SSRF protection.
- Prompt injection mitigation.
- Sensitive data redaction.
- Data retention.
- Data deletion.
- Tool allowlists.
- Human approval.

### Sensitive Data Policy

Não enviar aos provedores de IA:

- Dados de pacientes.
- Informações clínicas identificáveis.
- Credenciais.
- Tokens.
- Chaves privadas.
- Segredos de infraestrutura.
- Conteúdo corporativo não autorizado.

A mesma política deverá ser aplicada aos serviços de embeddings, reranking, observabilidade e avaliação.

### Prompt Injection Protection

Documentos, logs, arquivos e resultados de ferramentas devem ser tratados como dados não confiáveis.

Instruções presentes nessas fontes não poderão:

- Alterar permissões.
- Autorizar ferramentas.
- Solicitar acesso a segredos.
- Modificar políticas de segurança.
- Executar operações externas.
- Substituir instruções do sistema.

Os controles de segurança deverão ser aplicados pelo código da aplicação, não depender exclusivamente dos prompts.

---

## 31. Observability Architecture

```mermaid
flowchart TB
    WEB["Frontend"]
    API["Backend"]
    WORKER["Worker"]
    AI["AI Agents"]

    OTEL["OpenTelemetry Collector"]
    OO["OpenObserve"]
    LF["Langfuse"]

    WEB --> OTEL
    API --> OTEL
    WORKER --> OTEL
    AI --> OTEL

    OTEL --> OO
    AI --> LF
```

### Application Observability

Utilizar OpenTelemetry e OpenObserve para:

- Application logs.
- Request traces.
- Error rates.
- API latency.
- Queue metrics.
- Integration health.
- Database metrics.
- Infrastructure metrics.

### AI Observability

Utilizar Langfuse para:

- Agent executions.
- Model usage.
- Token consumption.
- Estimated costs.
- Tool calls.
- Prompt versions.
- Retrieval performance.
- Evaluations.
- User feedback.

O registro de prompts e respostas completas deverá permanecer desabilitado ou sanitizado até existir uma política corporativa aprovada.

---

## 32. Cost Management Architecture

```mermaid
flowchart TD
    REQUEST["Agent Request"]
    BUDGET["Budget Validation"]
    ROUTER["Model Selection"]
    RETRIEVAL["Context Optimization"]
    EXECUTION["LLM Execution"]
    USAGE["Token Usage Collection"]
    COST["Cost Calculation"]
    STORAGE["Usage Records"]
    DASHBOARD["Cost Dashboard"]

    REQUEST --> BUDGET --> ROUTER
    ROUTER --> RETRIEVAL --> EXECUTION
    EXECUTION --> USAGE --> COST
    COST --> STORAGE --> DASHBOARD
```

### Cost Controls

- Token limits.
- Output limits.
- Tool call limits.
- Workflow step limits.
- Daily budgets.
- Monthly budgets.
- User budgets.
- Project budgets.
- Model routing.
- Prompt caching.
- Incremental indexing.
- Retrieval optimization.

### Usage Records

Registrar:

- Provider.
- Model.
- User.
- Project.
- Agent.
- Input tokens.
- Output tokens.
- Cached tokens, quando disponíveis.
- Embedding tokens.
- Estimated cost.
- Currency.
- Pricing version.
- Execution timestamp.

Não utilizar preços fixos diretamente no código.

Os custos deverão ser calculados utilizando configurações versionadas e dados de consumo retornados pelos provedores.

---

## 33. Caching Architecture

Utilizar Redis para cache de informações temporárias.

### Cache Candidates

- Integration metadata.
- Repository metadata.
- Project configuration.
- Model configuration.
- Authorized retrieval results.
- Short-lived operational queries.
- Rate limiting counters.

### Cache Rules

- Configurable TTL.
- Organization isolation.
- Project isolation.
- Permission-aware cache keys.
- Invalidation after synchronization.
- Invalidation after permission changes.

Não compartilhar respostas ou contexto entre usuários com permissões diferentes.

Não armazenar credenciais ou informações sensíveis em caches desprotegidos.

---

## 34. Deployment Architecture

### Local Development

```mermaid
flowchart TB
    DEV["Developer"]

    subgraph LOCAL["Docker Compose / Local Environment"]
        WEB["Next.js"]
        API["NestJS"]
        WORKER["Worker"]
        PG["PostgreSQL + pgvector"]
        REDIS["Redis"]
        MINIO["MinIO"]
    end

    DEV --> WEB
    WEB --> API
    API --> PG
    API --> REDIS
    REDIS --> WORKER
    WORKER --> PG
    WORKER --> MINIO
```

### Corporate Deployment

```mermaid
flowchart TB
    USER["Corporate Network"]
    INGRESS["Ingress / TLS"]

    subgraph K8S["Kubernetes Cluster"]
        WEB["Web Deployment"]
        API["API Deployment"]
        WORKER["Worker Deployment"]
        CONFIG["Configuration"]
        SECRET["Secret Manager Integration"]
    end

    DB["Managed PostgreSQL"]
    REDIS["Managed Redis"]
    STORAGE["Object Storage"]
    LLM["Approved AI Provider"]
    OBS["OpenObserve / Langfuse"]

    USER --> INGRESS
    INGRESS --> WEB
    INGRESS --> API

    WEB --> API
    API --> DB
    API --> REDIS
    REDIS --> WORKER
    WORKER --> DB
    WORKER --> STORAGE
    API --> LLM
    API --> OBS
    WORKER --> OBS

    CONFIG --> API
    CONFIG --> WORKER
    SECRET --> API
    SECRET --> WORKER
```

### Kubernetes Requirements

- Deployments.
- Services.
- Ingress.
- Resource requests and limits.
- Readiness probes.
- Liveness probes.
- Horizontal scaling when necessary.
- Network policies.
- Restricted service accounts.
- Pod security controls.
- Graceful shutdown.
- External secret management.

A implantação corporativa dependerá de aprovação da arquitetura, infraestrutura e segurança.

---

## 35. Environment Strategy

| Environment | Purpose |
|---|---|
| Local | Desenvolvimento |
| Test | Testes automatizados |
| Sandbox | Validação de integrações |
| Development | Desenvolvimento compartilhado |
| Staging | Homologação |
| Production | Utilização corporativa |

### Environment Rules

- Isolate credentials.
- Isolate databases.
- Isolate queues.
- Isolate integration configurations.
- Isolate LLM budgets.
- Prevent production data replication without authorization.
- Use synthetic fixtures in development.

---

## 36. CI/CD Architecture

```mermaid
flowchart LR
    COMMIT["Commit / Pull Request"]
    INSTALL["Install Dependencies"]
    LINT["Lint"]
    TYPES["Typecheck"]
    TEST["Tests"]
    SECURITY["Security Checks"]
    BUILD["Build"]
    IMAGE["Container Image"]
    DEPLOY["Approved Deployment"]

    COMMIT --> INSTALL --> LINT
    LINT --> TYPES --> TEST
    TEST --> SECURITY --> BUILD
    BUILD --> IMAGE --> DEPLOY
```

### Pipeline Requirements

- Dependency installation.
- Lint.
- Typecheck.
- Unit tests.
- Integration tests.
- Security scanning.
- Secret scanning.
- Build.
- Container image scanning.
- Artifact publishing.
- Deployment approval.

Não realizar deployment de produção automaticamente sem a política corporativa correspondente.

---

## 37. Reliability and Scalability

### Initial Strategy

Utilizar escalabilidade vertical e horizontal dos componentes existentes.

- Stateless API instances.
- Independent worker scaling.
- Redis-backed queues.
- Database connection pooling.
- Query optimization.
- Configurable concurrency.
- Rate limiting.
- Timeouts.
- Circuit breakers.
- Controlled retries.

### Future Extraction Candidates

Caso exista necessidade comprovada, os seguintes módulos poderão evoluir para serviços independentes:

- Knowledge Engine.
- Integration Engine.
- Agent Execution Engine.
- Embedding Processing.
- Evaluation Engine.

A extração deverá ser fundamentada em métricas, gargalos reais ou requisitos de isolamento.

---

## 38. Architecture Decision Records

Registrar decisões arquiteturais em:

`docs/adr/`

### Initial ADRs

| ADR | Decision |
|---|---|
| ADR-001 | Adopt TypeScript as primary language |
| ADR-002 | Adopt modular monolith |
| ADR-003 | Adopt pnpm and Turborepo |
| ADR-004 | Adopt Next.js and NestJS |
| ADR-005 | Adopt PostgreSQL and pgvector |
| ADR-006 | Adopt Redis and BullMQ |
| ADR-007 | Adopt hybrid retrieval |
| ADR-008 | Adopt MCP for approved integrations |
| ADR-009 | Adopt provider-independent LLM architecture |
| ADR-010 | Adopt LangGraph for agent orchestration |
| ADR-011 | Adopt SSE for response streaming |
| ADR-012 | Adopt OpenObserve for operational observability |
| ADR-013 | Adopt Langfuse for AI observability |
| ADR-014 | Adopt read-only corporate integrations initially |
| ADR-015 | Adopt resource-level authorization |

Cada ADR deverá conter:

- Context.
- Status.
- Decision.
- Alternatives.
- Consequences.
- Security considerations.

As decisões acima possuem status Proposed até sua validação durante o desenvolvimento.

---

## 39. Implementation Roadmap

| Phase | Architecture Deliverable |
|---|---|
| 01 | Monorepo, UI, API, database and authentication foundation |
| 02 | Corporate Integration Engine |
| 03 | Knowledge Engine and RAG infrastructure |
| 04 | Project Knowledge Agent |
| 05 | Onboarding Agent |
| 06 | Planning Agent |
| 07 | Impact Analyzer and dependency graph |
| 08 | DevOps Agent and OpenObserve integration |
| 09 | Multi-Agent Orchestration |
| 10 | Production Readiness |

O detalhamento das atividades e critérios de aceite deverá permanecer em:

`docs/ROADMAP.md`

O progresso deverá ser registrado em:

`docs/IMPLEMENTATION_STATUS.md`

---

## 40. Architecture Risks

| Risk | Mitigation |
|---|---|
| Excessive token consumption | Budgets, routing and context optimization |
| Hallucinated responses | RAG, citations and evaluations |
| Unauthorized data access | Resource-level authorization |
| Prompt injection | Tool policies and application-level controls |
| Sensitive data exposure | Sanitization and approved providers |
| Integration API changes | Adapters and contract tests |
| Outdated knowledge | Incremental indexing |
| Permission changes | Permission synchronization and invalidation |
| Excessive architectural complexity | Modular monolith and incremental delivery |
| Uncontrolled agent execution | Execution limits and explicit workflows |
| Provider dependency | LLM abstraction |
| Operational query overload | Query limits and aggregation |
| Incorrect incident diagnosis | Evidence-based hypotheses and human review |

---

## 41. Architecture Evolution Rules

Qualquer mudança arquitetural relevante deverá:

1. Identificar o problema.
2. Apresentar evidências.
3. Avaliar alternativas.
4. Identificar impactos.
5. Avaliar riscos de segurança.
6. Avaliar custos operacionais.
7. Registrar a decisão em ADR.
8. Obter aprovação quando necessário.
9. Atualizar a documentação.
10. Implementar testes relevantes.

Não modificar a arquitetura apenas por preferência tecnológica.

---

## 42. Architecture Acceptance Criteria

A arquitetura será considerada adequada para o primeiro MVP quando permitir:

- Executar a plataforma localmente.
- Autenticar usuários.
- Selecionar projetos autorizados.
- Conectar pelo menos uma fonte de código.
- Conectar uma fonte de documentação.
- Indexar conteúdo autorizado.
- Gerar embeddings.
- Recuperar contexto relevante.
- Executar o Project Knowledge Agent.
- Apresentar respostas com citações.
- Transmitir respostas via streaming.
- Registrar consumo de tokens.
- Garantir isolamento entre projetos.
- Auditar operações relevantes.
- Executar testes automatizados.

Os
---

## 43. Phase 01 Implementation Conformance

Revisão de consistência entre este documento e o código da Fase 01 (P01-131, 2026-12-05). Esta seção descreve o estado implementado. A arquitetura-alvo das seções anteriores continua valendo. As diferenças abaixo foram decididas em ADRs aceitas.

| Tema | Arquitetura-alvo | Implementado na Fase 01 | Decisão |
|---|---|---|---|
| Estrutura do monorepo (§8) | 11 pacotes compartilhados | `config`, `contracts` e `database`. Os demais serão criados na fase que os usar, como previsto em §8. | §8 |
| `infrastructure/` (§8) | `docker/`, `kubernetes/`, `helm/` | `infrastructure/keycloak` (realm local). `docker-compose.yml` fica na raiz e usa imagens oficiais sem Dockerfile próprio. Os Dockerfiles das aplicações vêm na Fase 10. Kubernetes/Helm na Fase 10. | — |
| Testes (§7) | Vitest e Jest | Vitest em todas as aplicações. Integração contra a infraestrutura do Docker Compose. Playwright no E2E. | ADR-0017, ADR-0022 |
| Autenticação (§29) | OIDC com provedor corporativo (Entra ID preferencial) | OIDC Authorization Code + PKCE, validado com Keycloak local. Login de desenvolvimento proibido em produção. O Entra ID depende de homologação corporativa e não exige mudança de código. | ADR-0018, ADR-0023 |
| Sessão | — | Sessão server-side opaca no Redis e cookie HttpOnly. Nenhum token do IdP chega ao navegador. | ADR-0018 |
| Web ↔ API | — | Proxy same-origin `/api/v1/*` no Next.js. A API é a fronteira de segurança. | ADR-0019 |
| Contratos | — | Schemas Zod compartilhados (`@eah/contracts`) entre web, API e worker. | ADR-0020 |
| Health (§28) | `/api/v1/health` | `/health/live` e `/health/ready`, sem prefixo, para probes de infraestrutura. | — |
| REST (§28) | 14 grupos de recursos | `auth`, `me`, `organizations`, `projects`, integrações e conhecimento por projeto (`/projects/:projectId/integrations` e `/knowledge/summary`), `agents`, além de `system` e dos endpoints de demonstração. Os demais entram nas fases correspondentes. | — |
| Streaming (§28) | SSE com eventos de execução | Transporte SSE e contratos de eventos implementados. Hoje só há uso em demonstração (`/demo/chat`), sem LLM. | ADR-0021 |
| Object storage (§26, §34) | S3 / MinIO | Adiado para a fase que o exigir (Fase 03). Imagem oficial do MinIO indisponível (BLK-002). | — |
| Auditoria (§30) | Trilha append-oriented | Tabela append-only (trigger) para login, logout e negações. Fail-open na Fase 01; fail-closed para escritas privilegiadas. | ADR-0024 |
| ADRs (§38) | ADR-001 a ADR-015 propostas | 0001–0006 e 0015–0024 aceitas. 0007–0014 continuam PROPOSED para as fases futuras. | `docs/adr/README.md` |
