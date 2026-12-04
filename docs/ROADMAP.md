# Engineering AI Hub — Development Roadmap

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Development Roadmap |
| Version | 1.0.0 |
| Status | Proposed |
| Development Strategy | Incremental and Milestone Driven |
| Architecture | Modular Monolith + Background Worker |
| Development Assistant | Claude Code |
| Estimated Duration | 18 weeks |
| First Functional MVP | Phase 04 |
| Estimated MVP Duration | 7 weeks |
| Current Phase | Phase 01 |
| Implementation Status | Pending Repository Validation |

---

## 2. Project Vision

O Engineering AI Hub é uma plataforma interna de engenharia de software potencializada por inteligência artificial.

Seu objetivo é centralizar conhecimento técnico, reduzir o tempo de onboarding, auxiliar no planejamento de funcionalidades, analisar impactos de alterações e acelerar investigações operacionais.

A plataforma deverá conectar agentes especializados ao contexto técnico autorizado dos projetos corporativos.

### Functional Agents

1. Project Knowledge Agent.
2. Onboarding Agent.
3. Planning Agent.
4. Impact Analyzer.
5. DevOps Agent.

### Strategic Objectives

- Reduzir a dependência de conhecimento informal.
- Democratizar o acesso ao conhecimento técnico.
- Acelerar o onboarding de desenvolvedores.
- Melhorar a qualidade do planejamento técnico.
- Reduzir riscos associados a alterações de software.
- Acelerar investigações de incidentes.
- Melhorar a produtividade dos times de engenharia.
- Promover o uso seguro e governado de inteligência artificial.
- Tornar o conhecimento técnico rastreável e reutilizável.

---

## 3. Source of Truth

Antes de iniciar qualquer implementação, consultar os documentos aplicáveis.

| Document | Responsibility |
|---|---|
| PROJECT_SPEC.md | Product requirements |
| CLAUDE.md | Claude Code development instructions |
| AGENTS.md | Development agent collaboration |
| docs/ARCHITECTURE.md | System architecture |
| docs/ROADMAP.md | Implementation roadmap |
| docs/IMPLEMENTATION_STATUS.md | Verified implementation status |
| docs/SECURITY.md | Security and governance |
| docs/DATA_MODEL.md | Database architecture |
| docs/INTEGRATIONS.md | Corporate integrations |
| docs/AI_AGENTS.md | Functional AI agents |
| docs/RAG_PIPELINE.md | Context engineering |
| docs/MCP_ARCHITECTURE.md | MCP architecture |
| docs/TESTING.md | Testing strategy |
| docs/DEPLOYMENT.md | Infrastructure and deployment |
| docs/assets/interface-reference.png | Visual reference |

O roadmap define a sequência de desenvolvimento.

O arquivo IMPLEMENTATION_STATUS.md registra o progresso efetivamente validado.

Não confundir planejamento com implementação concluída.

---

## 4. Development Principles

- Incremental development.
- Security by design.
- Test-driven development when appropriate.
- Architecture-driven implementation.
- Documentation-driven development.
- Human-in-the-loop governance.
- Progressive infrastructure evolution.
- Continuous validation.
- Evidence-based AI responses.
- Cost-aware AI execution.
- Minimal viable complexity.

Cada fase deverá produzir uma evolução funcional, verificável e documentada.

Não implementar funcionalidades de fases futuras sem necessidade técnica comprovada e autorização.

---

## 5. Consolidated Technology Stack

| Layer | Technology |
|---|---|
| Language | TypeScript |
| Frontend | Next.js App Router |
| UI | Tailwind CSS + shadcn/ui |
| Icons | Lucide |
| Client State | Zustand |
| Server State | TanStack Query |
| Forms | React Hook Form + Zod |
| Diagrams | Mermaid + React Flow |
| Charts | Recharts |
| Backend | NestJS |
| API | REST + SSE |
| ORM | Prisma |
| Database | PostgreSQL |
| Vector Search | pgvector |
| Cache | Redis |
| Background Jobs | BullMQ |
| AI Framework | LangChain.js |
| Agent Orchestration | LangGraph.js |
| Tool Integration | MCP TypeScript SDK |
| Context Engineering | Hybrid RAG |
| Object Storage | MinIO / S3-compatible |
| Authentication | OIDC |
| Authorization | RBAC + Resource Authorization |
| Logging | Pino |
| Observability | OpenTelemetry |
| Operational Observability | OpenObserve |
| AI Observability | Langfuse |
| Unit Testing | Vitest / Jest |
| End-to-End Testing | Playwright |
| Integration Testing | Testcontainers |
| Performance Testing | k6 |
| Monorepo | pnpm + Turborepo |
| Code Quality | Biome |
| Containerization | Docker |
| Local Infrastructure | Docker Compose |
| Orchestration | Kubernetes |
| Deployment | Helm |
| CI/CD | Azure DevOps |
| Infrastructure as Code | Terraform when necessary |

As versões deverão ser selecionadas e fixadas após validação de compatibilidade.

---

## 6. Roadmap Overview

| Phase | Name | Duration | Dependencies |
|---|---|---:|---|
| 01 | Foundation & Interface | 2 weeks | None |
| 02 | Integration Engine | 2 weeks | Phase 01 |
| 03 | Knowledge Engine | 2 weeks | Phase 02 |
| 04 | Project Knowledge Agent | 1 week | Phase 03 |
| 05 | Onboarding Agent | 1 week | Phase 04 |
| 06 | Planning Agent | 2 weeks | Phase 04 |
| 07 | Impact Analyzer | 2 weeks | Phase 03, Phase 04 |
| 08 | DevOps Agent | 2 weeks | Phase 02, Phase 04 |
| 09 | Multi-Agent Orchestration | 2 weeks | Phases 04–08 |
| 10 | Production Readiness | 2 weeks | Phase 09 |

Estimated total duration: 18 weeks.

As estimativas são referências de planejamento, não compromissos de entrega.

A execução será sequencial por padrão.

Atividades independentes poderão ser paralelizadas mediante planejamento e autorização.

---

## 7. Implementation Dependency Graph

```mermaid
flowchart TD
    P1["Phase 01 — Foundation"]
    P2["Phase 02 — Integrations"]
    P3["Phase 03 — Knowledge Engine"]
    P4["Phase 04 — Knowledge Agent"]
    P5["Phase 05 — Onboarding"]
    P6["Phase 06 — Planning"]
    P7["Phase 07 — Impact Analyzer"]
    P8["Phase 08 — DevOps Agent"]
    P9["Phase 09 — Multi-Agent"]
    P10["Phase 10 — Production"]

    P1 --> P2
    P2 --> P3
    P3 --> P4

    P4 --> P5
    P4 --> P6
    P4 --> P7
    P4 --> P8

    P5 --> P9
    P6 --> P9
    P7 --> P9
    P8 --> P9

    P9 --> P10
```

---

# PHASE 01 — FOUNDATION & INTERFACE

## 8. Phase Information

| Property | Value |
|---|---|
| Phase | 01 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Priority | Critical |
| Milestone | Platform Foundation |

## 9. Objective

Construir a fundação técnica e visual da plataforma.

Ao final desta fase, o Engineering AI Hub deverá possuir uma interface navegável, infraestrutura local funcional, API inicial, persistência, autenticação básica de desenvolvimento e estrutura preparada para os agentes.

Nenhuma integração corporativa real será obrigatória nesta fase.

## 10. Epic 01 — Repository Foundation

### Tasks

- [ ] Inspect existing repository.
- [ ] Validate project documentation.
- [ ] Initialize pnpm workspace.
- [ ] Configure Turborepo.
- [ ] Configure TypeScript strict mode.
- [ ] Configure Biome.
- [ ] Configure shared package structure.
- [ ] Configure environment validation.
- [ ] Configure root development scripts.
- [ ] Configure Git ignore rules.
- [ ] Create initial README.
- [ ] Establish architecture conventions.

### Expected Structure

```text
engineering-ai-hub/
  apps/
    web/
    api/
    worker/

  packages/
    ui/
    database/
    contracts/
    config/
    ai-core/
    agents/
    connectors/
    knowledge-engine/
    mcp-client/
    observability/
    security/

  infrastructure/
    docker/
    helm/

  docs/
    assets/

  CLAUDE.md
  AGENTS.md
  PROJECT_SPEC.md
  README.md
  package.json
  pnpm-workspace.yaml
  turbo.json
  biome.json
  .env.example
```

Criar packages conforme suas responsabilidades se tornarem necessárias.

Não gerar implementações vazias apenas para preencher a estrutura.

## 11. Epic 02 — Frontend Foundation

- [ ] Initialize Next.js App Router.
- [ ] Configure Tailwind CSS.
- [ ] Configure shadcn/ui.
- [ ] Configure Lucide icons.
- [ ] Configure application typography.
- [ ] Implement dark theme.
- [ ] Configure design tokens.
- [ ] Configure TanStack Query.
- [ ] Configure Zustand.
- [ ] Configure React Hook Form.
- [ ] Configure Zod.
- [ ] Implement global providers.
- [ ] Implement loading states.
- [ ] Implement error boundaries.
- [ ] Implement responsive layouts.

## 12. Epic 03 — Design System

Utilizar a referência visual:

```text
docs/assets/interface-reference.png
```

### Visual Direction

- Premium dark interface.
- Minimalist layout.
- Consistent spacing.
- Clear typography.
- Accessible contrast.
- Subtle borders.
- Restrained visual effects.
- Responsive components.

### Proposed Design Tokens

```text
Background:       #0D0E16
Surface:          #10111B
Elevated Surface: #171923
Border:           #2B2D3D
Primary:          #8B5CF6
```

### Agent Colors

| Agent | Color |
|---|---|
| Project Knowledge | Purple |
| Onboarding | Green |
| Planning | Blue |
| Impact Analyzer | Orange |
| DevOps | Violet |

### Components

- [ ] Buttons.
- [ ] Inputs.
- [ ] Selects.
- [ ] Cards.
- [ ] Dialogs.
- [ ] Dropdown menus.
- [ ] Status badges.
- [ ] Tooltips.
- [ ] Skeletons.
- [ ] Empty states.
- [ ] Notifications.
- [ ] Navigation components.

## 13. Epic 04 — Application Interface

### Main Navigation

- Início.
- Agentes.
- Conversas.
- Projetos.
- Integrações.
- Conhecimento.
- Histórico.
- Administração.

### Dashboard

- [ ] Application shell.
- [ ] Sidebar.
- [ ] Header.
- [ ] Project selector.
- [ ] User menu.
- [ ] Agent cards.
- [ ] Central conversation panel.
- [ ] Integration status panel.
- [ ] Knowledge summary panel.
- [ ] Responsive behavior.

### Chat Interface

- [ ] Conversation composer.
- [ ] User messages.
- [ ] Assistant messages.
- [ ] Markdown rendering.
- [ ] Code block rendering.
- [ ] Copy code action.
- [ ] Source citation components.
- [ ] Mermaid diagram rendering.
- [ ] Execution status indicators.
- [ ] Loading indicators.
- [ ] Conversation history interface.
- [ ] Explicit demonstration mode.

### Integration Interface

- [ ] Integration catalog.
- [ ] Integration cards.
- [ ] Connection status.
- [ ] Configuration interface.
- [ ] GitHub card.
- [ ] GitLab card.
- [ ] Azure DevOps card.
- [ ] Jira card.
- [ ] Confluence card.
- [ ] Kubernetes card.
- [ ] Jenkins card.
- [ ] OpenObserve card.

Dados simulados deverão ser claramente identificados.

## 14. Epic 05 — Backend Foundation

- [ ] Initialize NestJS.
- [ ] Configure modular architecture.
- [ ] Configure environment validation.
- [ ] Configure Swagger.
- [ ] Configure Pino.
- [ ] Configure global validation.
- [ ] Configure exception filters.
- [ ] Configure correlation IDs.
- [ ] Configure API versioning.
- [ ] Implement health endpoints.
- [ ] Implement shared API contracts.
- [ ] Implement basic organization module.
- [ ] Implement basic project module.
- [ ] Implement agent catalog module.

### Initial API Routes

```text
GET /health/live
GET /health/ready

GET /api/v1/me
GET /api/v1/organizations
GET /api/v1/projects
GET /api/v1/projects/:projectId
GET /api/v1/agents
```

As rotas deverão ser reconciliadas com a arquitetura implementada.

## 15. Epic 06 — Database Foundation

- [ ] Configure PostgreSQL.
- [ ] Enable pgvector.
- [ ] Configure Prisma.
- [ ] Implement initial database schema.
- [ ] Implement migrations.
- [ ] Implement development seeds.
- [ ] Implement User model.
- [ ] Implement Organization model.
- [ ] Implement OrganizationMember model.
- [ ] Implement Project model.
- [ ] Implement ProjectMember model.
- [ ] Implement initial authorization models.
- [ ] Validate database connectivity.

## 16. Epic 07 — Authentication Foundation

- [ ] Define authentication abstraction.
- [ ] Implement local development authentication.
- [ ] Prepare OIDC integration.
- [ ] Implement authentication guards.
- [ ] Implement RBAC foundation.
- [ ] Implement project authorization.
- [ ] Implement protected frontend routes.
- [ ] Implement secure session handling.
- [ ] Validate unauthorized access.
- [ ] Validate project isolation.

Mock authentication shall be restricted to local and test environments.

## 17. Epic 08 — Worker Foundation

- [ ] Initialize Worker application.
- [ ] Configure Redis.
- [ ] Configure BullMQ.
- [ ] Implement shared job contracts.
- [ ] Implement demonstration job.
- [ ] Configure retry behavior.
- [ ] Configure graceful shutdown.
- [ ] Configure job correlation IDs.

## 18. Epic 09 — Local Infrastructure

- [ ] Configure Docker Compose.
- [ ] Configure PostgreSQL with pgvector.
- [ ] Configure Redis.
- [ ] Configure MinIO.
- [ ] Configure persistent volumes.
- [ ] Configure infrastructure health checks.
- [ ] Create environment examples.
- [ ] Create local startup scripts.
- [ ] Validate reproducible startup.

## 19. Epic 10 — Testing Foundation

- [ ] Configure Vitest.
- [ ] Configure Jest.
- [ ] Configure Playwright.
- [ ] Configure database integration testing.
- [ ] Implement frontend smoke tests.
- [ ] Implement backend smoke tests.
- [ ] Implement authentication tests.
- [ ] Implement project isolation tests.
- [ ] Implement dashboard E2E test.
- [ ] Configure initial CI validation.

## 20. Phase 01 Acceptance Criteria

- [ ] Monorepo starts successfully.
- [ ] Frontend is accessible.
- [ ] Interface follows visual reference.
- [ ] Navigation is functional.
- [ ] Five agent cards are available.
- [ ] Demonstration chat is functional.
- [ ] API health endpoints respond.
- [ ] PostgreSQL is operational.
- [ ] Redis is operational.
- [ ] Worker processes a demonstration job.
- [ ] Authentication foundation is functional.
- [ ] Project isolation is validated.
- [ ] Mock data is explicitly identified.
- [ ] Applicable automated tests pass.
- [ ] Application build succeeds.
- [ ] Documentation is updated.

### Phase 01 Deliverable

Uma plataforma navegável, visualmente consistente, com infraestrutura local funcional e arquitetura preparada para integração de inteligência artificial.

### Out of Scope

- Real corporate repository indexing.
- Production LLM integration.
- Complete RAG pipeline.
- Functional specialized AI agents.
- Production Kubernetes deployment.
- Multi-agent orchestration.

---

# PHASE 02 — INTEGRATION ENGINE

## 21. Phase Information

| Property | Value |
|---|---|
| Phase | 02 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependency | Phase 01 |
| Milestone | Corporate Connectivity |

## 22. Objective

Construir uma camada padronizada de integração com sistemas corporativos, permitindo que a plataforma descubra, consulte e sincronize recursos autorizados.

## 23. Epic 01 — Connector Architecture

- [ ] Define connector interfaces.
- [ ] Implement connector registry.
- [ ] Implement provider adapters.
- [ ] Implement connection validation.
- [ ] Implement connection health checks.
- [ ] Implement credential references.
- [ ] Implement timeout policies.
- [ ] Implement retry policies.
- [ ] Implement rate limit handling.
- [ ] Implement integration audit events.
- [ ] Implement project-specific integration scopes.

### Connector Contract

```typescript
interface IntegrationConnector {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  validateConnection(): Promise<boolean>;
  discoverResources(): Promise<unknown[]>;
  synchronize(): Promise<void>;
  healthCheck(): Promise<boolean>;
}
```

Este contrato é ilustrativo.

A implementação deverá utilizar tipos específicos, contexto de autorização, cancelamento e tratamento estruturado de erros.

## 24. Epic 02 — Git Integration

Priorizar o provedor utilizado pelo projeto piloto.

### Azure DevOps Repositories

- [ ] Implement approved authentication.
- [ ] Discover organizations and projects.
- [ ] Discover authorized repositories.
- [ ] List branches.
- [ ] Read repository metadata.
- [ ] Read authorized files.
- [ ] Read commit information.
- [ ] Support incremental synchronization.

### GitHub

- [ ] Implement GitHub App or approved authentication.
- [ ] Discover authorized repositories.
- [ ] Read branches.
- [ ] Read files.
- [ ] Read commit metadata.
- [ ] Support incremental synchronization.

### GitLab

- [ ] Define provider adapter.
- [ ] Implement authorized repository discovery when required.
- [ ] Implement repository reading when required.

Apenas um provedor Git funcional será obrigatório para o primeiro MVP.

## 25. Epic 03 — Documentation Integration

### Confluence

- [ ] Implement approved authentication.
- [ ] Discover authorized spaces.
- [ ] Discover authorized pages.
- [ ] Retrieve page content.
- [ ] Retrieve page metadata.
- [ ] Preserve source permissions.
- [ ] Support incremental updates.

### Jira

- [ ] Implement approved authentication.
- [ ] Discover authorized projects.
- [ ] Read authorized issues.
- [ ] Read issue metadata.
- [ ] Read authorized comments when required.

Jira poderá ser aprofundado durante a fase do Planning Agent.

## 26. Epic 04 — MCP Foundation

- [ ] Configure MCP TypeScript SDK.
- [ ] Implement MCP client abstraction.
- [ ] Implement approved server registry.
- [ ] Implement tool discovery.
- [ ] Implement tool schema validation.
- [ ] Implement tool allowlists.
- [ ] Implement execution timeouts.
- [ ] Implement response size limits.
- [ ] Implement authorization policies.
- [ ] Implement tool execution audit.
- [ ] Implement mock MCP server.
- [ ] Validate approved MCP transport.

Não habilitar servidores MCP desconhecidos ou execução arbitrária de comandos.

## 27. Epic 05 — Integration Management

- [ ] Persist integration configuration.
- [ ] Implement integration configuration interface.
- [ ] Implement connection testing.
- [ ] Implement resource selection.
- [ ] Implement synchronization status.
- [ ] Implement integration error reporting.
- [ ] Implement integration disabling.
- [ ] Implement credential revocation handling.

## 28. Phase 02 Acceptance Criteria

- [ ] Connector architecture is functional.
- [ ] At least one authorized Git provider is operational.
- [ ] At least one authorized documentation source is operational.
- [ ] Repository discovery works.
- [ ] Authorized document retrieval works.
- [ ] Integration permissions are enforced.
- [ ] Credentials are not exposed.
- [ ] Integration failures are handled.
- [ ] MCP foundation is validated.
- [ ] Integration audit events are persisted.
- [ ] Automated tests pass.

### Phase 02 Deliverable

Uma plataforma capaz de conectar e consultar fontes técnicas autorizadas.

Caso as credenciais corporativas ainda não estejam disponíveis, utilizar ambientes sandbox e fixtures, mantendo a integração real como pendente de validação.

---

# PHASE 03 — KNOWLEDGE ENGINE

## 29. Phase Information

| Property | Value |
|---|---|
| Phase | 03 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependency | Phase 02 |
| Milestone | Context Engineering |

## 30. Objective

Construir o mecanismo de engenharia de contexto responsável por transformar código-fonte e documentação técnica autorizada em conhecimento pesquisável e rastreável.

## 31. Epic 01 — Knowledge Ingestion

- [ ] Implement knowledge source management.
- [ ] Implement repository ingestion.
- [ ] Implement documentation ingestion.
- [ ] Implement file filtering.
- [ ] Implement supported file type detection.
- [ ] Implement secret detection.
- [ ] Implement sensitive content filtering.
- [ ] Implement content normalization.
- [ ] Implement content hashing.
- [ ] Implement document versioning.
- [ ] Implement ingestion audit.

### Initial Supported Content

- TypeScript.
- JavaScript.
- JSON.
- YAML.
- Markdown.
- SQL.
- Dockerfiles.
- Kubernetes manifests.
- Technical documentation.
- API specifications.
- Architecture documents.

Não indexar credenciais, arquivos de ambiente, dados de pacientes ou conteúdo não autorizado.

## 32. Epic 02 — Chunking Engine

- [ ] Implement document chunking.
- [ ] Implement code-aware chunking.
- [ ] Preserve file paths.
- [ ] Preserve line ranges.
- [ ] Preserve code symbols when available.
- [ ] Preserve repository metadata.
- [ ] Preserve commit references.
- [ ] Preserve source URLs.
- [ ] Implement chunk deduplication.
- [ ] Implement chunk versioning.

Avaliar Tree-sitter ou ferramentas equivalentes quando necessário.

## 33. Epic 03 — Embedding Engine

- [ ] Define embedding provider interface.
- [ ] Implement mock embedding provider.
- [ ] Implement approved embedding provider.
- [ ] Implement batch processing.
- [ ] Implement embedding version tracking.
- [ ] Implement dimension validation.
- [ ] Implement retry handling.
- [ ] Implement embedding cost tracking.
- [ ] Persist embeddings in pgvector.

## 34. Epic 04 — Hybrid Retrieval

- [ ] Implement semantic search.
- [ ] Implement PostgreSQL full-text search.
- [ ] Implement metadata filters.
- [ ] Implement organization filtering.
- [ ] Implement project filtering.
- [ ] Implement source permission filtering.
- [ ] Implement hybrid result fusion.
- [ ] Implement result deduplication.
- [ ] Implement optional reranking.
- [ ] Implement context token budgeting.
- [ ] Implement source citation generation.

### Retrieval Architecture

```mermaid
flowchart TD
    Q["User Query"]
    A["Authorization"]
    S["Semantic Search"]
    F["Full-Text Search"]
    R["Result Fusion"]
    K["Optional Reranking"]
    C["Context Builder"]
    E["Authorized Evidence"]

    Q --> A
    A --> S
    A --> F
    S --> R
    F --> R
    R --> K --> C --> E
```

A autorização deverá ser aplicada antes da recuperação de conteúdo.

## 35. Epic 05 — Incremental Indexing

- [ ] Detect changed files.
- [ ] Detect removed files.
- [ ] Detect changed documents.
- [ ] Avoid duplicate embeddings.
- [ ] Update affected chunks.
- [ ] Remove obsolete content.
- [ ] Synchronize source permissions.
- [ ] Handle access revocation.
- [ ] Implement reindexing jobs.
- [ ] Implement synchronization metrics.

## 36. Epic 06 — Knowledge Management Interface

- [ ] Knowledge source listing.
- [ ] Repository indexing status.
- [ ] Document indexing status.
- [ ] Chunk count visualization.
- [ ] Last synchronization information.
- [ ] Indexing failure reporting.
- [ ] Authorized reindexing action.
- [ ] Knowledge search interface.
- [ ] Source preview interface.

## 37. Epic 07 — RAG Evaluation

- [ ] Create synthetic evaluation dataset.
- [ ] Define expected source references.
- [ ] Evaluate retrieval relevance.
- [ ] Evaluate context precision.
- [ ] Evaluate context recall.
- [ ] Evaluate citation accuracy.
- [ ] Evaluate permission isolation.
- [ ] Evaluate retrieval latency.
- [ ] Record initial baseline.

## 38. Phase 03 Acceptance Criteria

- [ ] Authorized repositories can be indexed.
- [ ] Authorized documentation can be indexed.
- [ ] Embeddings are persisted.
- [ ] Hybrid retrieval is functional.
- [ ] Source references are preserved.
- [ ] Incremental indexing works.
- [ ] Removed documents become inaccessible.
- [ ] Revoked permissions are respected.
- [ ] Retrieval evaluation baseline exists.
- [ ] Sensitive content is excluded.
- [ ] Automated tests pass.

### Phase 03 Deliverable

Uma base de conhecimento técnico pesquisável, atualizável, permissionada e preparada para fornecer contexto aos agentes.

---

# PHASE 04 — PROJECT KNOWLEDGE AGENT

## 39. Phase Information

| Property | Value |
|---|---|
| Phase | 04 |
| Estimated Duration | 1 week |
| Status | NOT_STARTED |
| Dependency | Phase 03 |
| Milestone | First Functional MVP |

## 40. Objective

Implementar o primeiro agente funcional do Engineering AI Hub.

O Project Knowledge Agent deverá responder perguntas técnicas utilizando código-fonte e documentação autorizados, apresentando evidências e referências verificáveis.

## 41. Epic 01 — AI Core

- [ ] Implement LLM provider abstraction.
- [ ] Implement mock LLM provider.
- [ ] Implement approved LLM provider.
- [ ] Implement model configuration.
- [ ] Implement prompt versioning.
- [ ] Implement structured output support.
- [ ] Implement execution timeouts.
- [ ] Implement bounded retries.
- [ ] Implement token tracking.
- [ ] Implement cost tracking.
- [ ] Implement execution budgets.
- [ ] Implement execution audit.

## 42. Epic 02 — Knowledge Agent Workflow

```mermaid
flowchart TD
    A["User Question"]
    B["Validate User and Project"]
    C["Analyze Question"]
    D["Retrieve Authorized Context"]
    E["Build Evidence Context"]
    F["Generate Answer"]
    G["Validate Citations"]
    H["Stream Response"]
    I["Persist Execution Metadata"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I
```

### Tasks

- [ ] Implement LangGraph workflow.
- [ ] Implement agent system prompt.
- [ ] Implement query analysis.
- [ ] Implement RAG retrieval tool.
- [ ] Implement context assembly.
- [ ] Implement answer generation.
- [ ] Implement citation validation.
- [ ] Implement insufficient-context behavior.
- [ ] Implement prompt injection protections.
- [ ] Implement execution cancellation.

## 43. Epic 03 — Conversational Experience

- [ ] Persist conversations.
- [ ] Persist messages.
- [ ] Implement SSE streaming.
- [ ] Implement execution progress events.
- [ ] Implement source citation display.
- [ ] Implement Markdown responses.
- [ ] Implement code examples.
- [ ] Implement Mermaid diagrams.
- [ ] Implement conversation history.
- [ ] Implement response regeneration.
- [ ] Implement user feedback.
- [ ] Implement execution cancellation interface.

## 44. Example Questions

O agente deverá ser capaz de responder, quando houver evidências suficientes:

- Como funciona a arquitetura deste projeto?
- Onde está implementado determinado endpoint?
- Como funciona a comunicação entre frontend e backend?
- Quais serviços utilizam Redis?
- Como funciona o processo de publicação?
- Onde estão configurados os CronJobs?
- Quais são as dependências de determinado módulo?
- Como determinada regra de negócio foi implementada?
- Quais são as fontes técnicas utilizadas nesta resposta?

## 45. Phase 04 Acceptance Criteria

- [ ] Knowledge Agent is functional.
- [ ] Agent retrieves authorized context.
- [ ] Responses contain verifiable citations.
- [ ] Unsupported answers are identified.
- [ ] Streaming is functional.
- [ ] Conversation history is persisted.
- [ ] Token usage is recorded.
- [ ] Execution costs are recorded.
- [ ] Authorization is enforced.
- [ ] Execution cancellation works.
- [ ] AI evaluation baseline is available.
- [ ] Automated tests pass.

### Phase 04 Deliverable

Primeiro MVP funcional do Engineering AI Hub.

---

## 46. Milestone 01 — First Functional MVP

### Expected Capabilities

- Corporate-style application interface.
- Project selection.
- Authentication.
- Authorized repository integration.
- Authorized documentation integration.
- Knowledge indexing.
- Hybrid RAG.
- Project Knowledge Agent.
- Real-time response streaming.
- Source citations.
- Conversation history.
- Basic observability.
- AI execution cost tracking.
- Basic security governance.

### Demonstration Scenario

Utilizar um projeto autorizado ou um projeto sintético representativo.

Exemplo de demonstração:

1. Selecionar o projeto.
2. Conectar um repositório autorizado.
3. Selecionar a branch.
4. Conectar uma fonte de documentação.
5. Indexar o conhecimento.
6. Perguntar sobre a arquitetura.
7. Visualizar a resposta.
8. Visualizar referências ao código.
9. Visualizar um diagrama técnico.
10. Demonstrar uma consulta específica sobre uma regra de negócio.
11. Demonstrar o histórico e os custos da execução.

### MVP Validation Gate

Apresentar o MVP ao Tech Lead e coletar feedback antes de ampliar o escopo.

Não considerar um agente alimentado exclusivamente por mocks como um MVP de integração corporativa validado.

---

# PHASE 05 — ONBOARDING AGENT

## 47. Phase Information

| Property | Value |
|---|---|
| Phase | 05 |
| Estimated Duration | 1 week |
| Status | NOT_STARTED |
| Dependency | Phase 04 |
| Milestone | Developer Enablement |

## 48. Objective

Reduzir o tempo necessário para que novos desenvolvedores compreendam a arquitetura, os processos e as responsabilidades de um projeto.

## 49. Implementation Tasks

- [ ] Implement Onboarding Agent workflow.
- [ ] Implement onboarding-specific prompt.
- [ ] Implement architecture discovery.
- [ ] Implement technology stack discovery.
- [ ] Implement repository structure explanation.
- [ ] Implement environment setup guidance.
- [ ] Implement development workflow explanation.
- [ ] Implement integration overview.
- [ ] Implement onboarding guide generation.
- [ ] Implement onboarding checklist.
- [ ] Implement onboarding progress persistence.
- [ ] Implement architecture diagram generation.
- [ ] Implement source citations.
- [ ] Implement onboarding evaluation dataset.

## 50. Expected Onboarding Guide

```text
1. Project Overview
2. Business Context
3. Architecture
4. Technology Stack
5. Repository Structure
6. Local Environment
7. Development Workflow
8. Testing Strategy
9. Deployment Process
10. Corporate Integrations
11. Important Technical References
12. Onboarding Checklist
```

## 51. Phase 05 Acceptance Criteria

- [ ] Agent generates evidence-based onboarding guides.
- [ ] Architecture information is traceable.
- [ ] Setup instructions are based on authorized documentation.
- [ ] Missing prerequisites are identified.
- [ ] Onboarding progress can be persisted.
- [ ] Agent does not invent credentials or commands.
- [ ] Automated tests and evaluations pass.

### Phase 05 Deliverable

Agente especializado em onboarding técnico de desenvolvedores.

---

# PHASE 06 — PLANNING AGENT

## 52. Phase Information

| Property | Value |
|---|---|
| Phase | 06 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependency | Phase 04 |
| Milestone | Intelligent Technical Planning |

## 53. Objective

Transformar requisitos de negócio em planos técnicos estruturados, considerando arquitetura, dependências, regras existentes e critérios de aceite.

## 54. Epic 01 — Requirement Analysis

- [ ] Implement Planning Agent workflow.
- [ ] Implement requirement interpretation.
- [ ] Identify missing requirements.
- [ ] Identify technical assumptions.
- [ ] Identify affected modules.
- [ ] Retrieve relevant project context.
- [ ] Identify implementation dependencies.
- [ ] Identify technical risks.

## 55. Epic 02 — Technical Plan Generation

- [ ] Generate implementation strategy.
- [ ] Generate technical tasks.
- [ ] Generate subtasks.
- [ ] Generate acceptance criteria.
- [ ] Generate testing strategy.
- [ ] Generate dependency relationships.
- [ ] Generate deployment considerations.
- [ ] Generate security considerations.
- [ ] Persist technical plans.
- [ ] Support plan editing.
- [ ] Support plan versioning.

## 56. Epic 03 — Work Management Integration

### Azure DevOps Boards

- [ ] Read authorized work items.
- [ ] Read work item descriptions.
- [ ] Read relevant acceptance criteria.
- [ ] Generate proposed work items.
- [ ] Preview proposed changes.

### Jira

- [ ] Read authorized issues.
- [ ] Read issue requirements.
- [ ] Generate proposed stories.
- [ ] Generate proposed subtasks.
- [ ] Preview proposed changes.

## 57. Epic 04 — Human Approval

- [ ] Implement approval requests.
- [ ] Implement approval decisions.
- [ ] Implement exact payload preview.
- [ ] Implement approval expiration.
- [ ] Implement approval audit.
- [ ] Revalidate authorization before execution.
- [ ] Prevent unauthorized external writes.

A publicação de tarefas no Jira ou Azure DevOps deverá permanecer desabilitada até autorização corporativa.

## 58. Expected Planning Output

```text
Technical Plan

1. Requirement Summary
2. Assumptions
3. Existing Architecture
4. Affected Components
5. Proposed Solution
6. Implementation Tasks
7. Task Dependencies
8. Acceptance Criteria
9. Testing Strategy
10. Security Considerations
11. Deployment Considerations
12. Technical Risks
13. Source References
```

## 59. Phase 06 Acceptance Criteria

- [ ] Agent generates structured technical plans.
- [ ] Plans consider existing project context.
- [ ] Assumptions are explicitly identified.
- [ ] Tasks and acceptance criteria are editable.
- [ ] Plans can be persisted.
- [ ] Plans contain technical evidence.
- [ ] External writes require approval.
- [ ] Unauthorized writes are blocked.
- [ ] Automated tests and evaluations pass.

### Phase 06 Deliverable

Agente especializado em transformar requisitos em planos de implementação técnica.

---

# PHASE 07 — IMPACT ANALYZER

## 60. Phase Information

| Property | Value |
|---|---|
| Phase | 07 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependencies | Phase 03, Phase 04 |
| Milestone | Change Impact Intelligence |

## 61. Objective

Identificar possíveis impactos técnicos decorrentes de alterações em código, contratos, configurações e regras de negócio.

A análise deverá combinar evidências determinísticas com interpretação assistida por inteligência artificial.

## 62. Epic 01 — Static Analysis Engine

- [ ] Implement TypeScript AST analysis.
- [ ] Discover module dependencies.
- [ ] Discover imports and exports.
- [ ] Discover relevant code symbols.
- [ ] Identify API endpoints.
- [ ] Identify service dependencies.
- [ ] Identify shared packages.
- [ ] Identify configuration references.
- [ ] Persist dependency snapshots.
- [ ] Implement incremental dependency analysis.

## 63. Epic 02 — Dependency Graph

- [ ] Implement dependency node model.
- [ ] Implement dependency edge model.
- [ ] Implement graph traversal.
- [ ] Implement direct dependency discovery.
- [ ] Implement indirect dependency discovery.
- [ ] Implement dependency graph versioning.
- [ ] Implement graph visualization.
- [ ] Implement source references.

Utilizar PostgreSQL inicialmente.

Não introduzir um banco de dados de grafos sem necessidade comprovada.

## 64. Epic 03 — Change Analysis

- [ ] Implement commit analysis.
- [ ] Implement Git diff analysis.
- [ ] Implement Pull Request analysis.
- [ ] Identify changed files.
- [ ] Identify affected symbols.
- [ ] Identify affected modules.
- [ ] Identify potentially affected API contracts.
- [ ] Identify potentially affected tests.
- [ ] Identify configuration changes.
- [ ] Identify deployment considerations.

## 65. Epic 04 — Impact Agent

- [ ] Implement Impact Analyzer workflow.
- [ ] Combine static analysis with RAG.
- [ ] Generate impact summaries.
- [ ] Classify technical risks.
- [ ] Distinguish evidence from inference.
- [ ] Generate recommended validation scenarios.
- [ ] Generate dependency diagrams.
- [ ] Persist impact reports.

## 66. Expected Impact Report

```text
Impact Analysis

1. Change Summary
2. Modified Files
3. Direct Dependencies
4. Indirect Dependencies
5. Affected Modules
6. Potential API Impacts
7. Potential Database Impacts
8. Configuration Impacts
9. Deployment Impacts
10. Recommended Tests
11. Risk Assessment
12. Evidence
13. Analysis Limitations
```

## 67. Phase 07 Acceptance Criteria

- [ ] Dependency snapshots are generated.
- [ ] Supported dependencies are discoverable.
- [ ] Git changes can be analyzed.
- [ ] Direct impacts are identified.
- [ ] Potential indirect impacts are identified.
- [ ] Dependency graphs are visualized.
- [ ] Evidence and inference are distinguished.
- [ ] Analysis limitations are documented.
- [ ] Automated tests and evaluations pass.

### Phase 07 Deliverable

Agente capaz de auxiliar desenvolvedores na avaliação de impactos antes de implementar ou publicar alterações.

---

# PHASE 08 — DEVOPS AGENT

## 68. Phase Information

| Property | Value |
|---|---|
| Phase | 08 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependencies | Phase 02, Phase 04 |
| Milestone | Operational Intelligence |

## 69. Objective

Construir um agente especializado em investigações operacionais, capaz de correlacionar logs, métricas, traces, deployments, pipelines e alterações de código.

## 70. Epic 01 — OpenObserve Integration

OpenObserve será uma integração prioritária do DevOps Agent.

- [ ] Implement approved OpenObserve authentication.
- [ ] Implement authorized organization selection.
- [ ] Implement authorized stream discovery.
- [ ] Implement bounded log queries.
- [ ] Implement metrics queries.
- [ ] Implement trace queries.
- [ ] Implement error aggregation.
- [ ] Implement time range filtering.
- [ ] Implement service filtering.
- [ ] Implement environment filtering.
- [ ] Implement result size limits.
- [ ] Implement sensitive data sanitization.
- [ ] Implement query audit.

Utilizar API REST ou servidor MCP aprovado, conforme capacidades disponíveis.

Não indexar indiscriminadamente logs operacionais na base RAG.

## 71. Epic 02 — Kubernetes Integration

- [ ] Configure restricted read-only identity.
- [ ] Discover authorized namespaces.
- [ ] Read deployment metadata.
- [ ] Read pod status.
- [ ] Read authorized pod events.
- [ ] Read service metadata.
- [ ] Read Job and CronJob status.
- [ ] Read HPA information.
- [ ] Read authorized logs when approved.
- [ ] Implement Kubernetes evidence references.

Não conceder acesso a Secrets, execução de comandos em pods ou alterações de workloads.

## 72. Epic 03 — CI/CD Integration

### Azure DevOps Pipelines

- [ ] Read authorized pipeline executions.
- [ ] Read build status.
- [ ] Read deployment status.
- [ ] Read failed stages.
- [ ] Read authorized execution logs.
- [ ] Correlate pipeline executions with commits.

### Jenkins

- [ ] Read authorized jobs.
- [ ] Read build status.
- [ ] Read build metadata.
- [ ] Read authorized build logs.
- [ ] Correlate builds with deployments.

## 73. Epic 04 — Operational Investigation Engine

- [ ] Implement DevOps Agent workflow.
- [ ] Implement incident context collection.
- [ ] Implement investigation time window.
- [ ] Implement evidence collection.
- [ ] Implement error pattern analysis.
- [ ] Implement deployment correlation.
- [ ] Implement commit correlation.
- [ ] Implement operational hypothesis generation.
- [ ] Implement evidence-based recommendations.
- [ ] Persist investigation metadata.

## 74. Investigation Workflow

```mermaid
flowchart TD
    A["Operational Question"]
    B["Validate Scope"]
    C["Collect Authorized Evidence"]
    D["OpenObserve"]
    E["Kubernetes"]
    F["CI/CD"]
    G["Git History"]
    H["Correlate Evidence"]
    I["Generate Hypotheses"]
    J["Recommend Validation"]
    K["Investigation Report"]

    A --> B --> C

    C --> D
    C --> E
    C --> F
    C --> G

    D --> H
    E --> H
    F --> H
    G --> H

    H --> I --> J --> K
```

## 75. Example Questions

- Por que determinado serviço apresentou aumento de erros?
- Existem erros recorrentes de timeout?
- Quais deployments ocorreram no período investigado?
- Existe correlação entre uma publicação e o aumento de erros?
- Por que determinado pipeline falhou?
- Existem pods reiniciando?
- Existem CronJobs apresentando falhas?
- Quais serviços apresentam aumento de latência?
- Quais hipóteses são sustentadas pelas evidências disponíveis?

## 76. Expected Investigation Report

```text
Operational Investigation

1. Incident Summary
2. Investigation Scope
3. Time Range
4. Affected Services
5. Observed Errors
6. Relevant Metrics
7. Relevant Traces
8. Recent Deployments
9. Related Commits
10. Evidence Correlation
11. Root Cause Hypotheses
12. Recommended Validation
13. Recommended Remediation
14. Evidence References
15. Investigation Limitations
```

## 77. Phase 08 Acceptance Criteria

- [ ] OpenObserve queries are functional.
- [ ] Queries respect authorized scope.
- [ ] Kubernetes read-only integration works.
- [ ] At least one authorized CI/CD integration works.
- [ ] Operational evidence is correlated.
- [ ] Sensitive content is sanitized.
- [ ] Hypotheses are distinguished from confirmed causes.
- [ ] Investigation reports are persisted.
- [ ] Production mutations remain blocked.
- [ ] Automated tests and evaluations pass.

### Phase 08 Deliverable

Agente de investigação operacional integrado ao ecossistema DevOps autorizado.

---

# PHASE 09 — MULTI-AGENT ORCHESTRATION

## 78. Phase Information

| Property | Value |
|---|---|
| Phase | 09 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependencies | Phases 04–08 |
| Milestone | Unified Engineering Intelligence |

## 79. Objective

Permitir colaboração controlada entre os cinco agentes especializados, utilizando LangGraph para coordenar fluxos complexos de engenharia.

## 80. Epic 01 — Supervisor Agent

- [ ] Implement supervisor workflow.
- [ ] Implement intent classification.
- [ ] Implement agent routing.
- [ ] Implement agent capability registry.
- [ ] Implement execution delegation.
- [ ] Implement structured agent communication.
- [ ] Implement response consolidation.
- [ ] Implement execution state persistence.

## 81. Epic 02 — Workflow Governance

- [ ] Implement maximum workflow steps.
- [ ] Implement maximum tool calls.
- [ ] Implement maximum execution duration.
- [ ] Implement global token limits.
- [ ] Implement global execution budgets.
- [ ] Implement distributed concurrency limits.
- [ ] Implement loop detection.
- [ ] Implement workflow cancellation.
- [ ] Implement checkpoint persistence.
- [ ] Implement controlled workflow recovery.

## 82. Epic 03 — Shared Context

- [ ] Implement shared execution context.
- [ ] Implement evidence propagation.
- [ ] Implement source permission propagation.
- [ ] Implement context deduplication.
- [ ] Implement bounded context sharing.
- [ ] Implement execution correlation.
- [ ] Implement context isolation between projects.

A delegação entre agentes não poderá ampliar permissões.

## 83. Epic 04 — Multi-Agent Interface

- [ ] Display active agents.
- [ ] Display execution progress.
- [ ] Display tool execution status.
- [ ] Display workflow timeline.
- [ ] Display generated artifacts.
- [ ] Display consolidated sources.
- [ ] Display execution costs.
- [ ] Display approval requests.
- [ ] Display final consolidated response.

## 84. Example Multi-Agent Workflow

### User Request

"Analise este requisito, identifique os impactos técnicos e gere um plano de implementação considerando os riscos operacionais."

### Execution Flow

```mermaid
flowchart TD
    U["User Request"]
    S["Supervisor"]

    K["Project Knowledge Agent"]
    I["Impact Analyzer"]
    P["Planning Agent"]
    D["DevOps Agent"]

    C["Response Consolidation"]
    R["Technical Report"]

    U --> S
    S --> K
    K --> I
    I --> P
    I --> D
    P --> C
    D --> C
    C --> R
```

## 85. Phase 09 Acceptance Criteria

- [ ] Supervisor routes requests correctly.
- [ ] Agents collaborate through structured contracts.
- [ ] Shared context respects authorization.
- [ ] Workflow execution is bounded.
- [ ] Execution loops are prevented.
- [ ] Execution costs are consolidated.
- [ ] Workflow cancellation works.
- [ ] Workflow progress is visible.
- [ ] Evidence remains traceable.
- [ ] Multi-agent evaluations pass.

### Phase 09 Deliverable

Uma plataforma integrada de inteligência de engenharia com colaboração entre agentes especializados.

---

# PHASE 10 — PRODUCTION READINESS

## 86. Phase Information

| Property | Value |
|---|---|
| Phase | 10 |
| Estimated Duration | 2 weeks |
| Status | NOT_STARTED |
| Dependency | Phase 09 |
| Milestone | Corporate Production Readiness |

## 87. Objective

Preparar a plataforma para implantação corporativa controlada, garantindo segurança, confiabilidade, desempenho, observabilidade e governança.

Controles fundamentais de segurança deverão existir desde as fases iniciais. Esta fase consolida e valida a prontidão operacional.

## 88. Epic 01 — Security Hardening

- [ ] Complete corporate OIDC integration.
- [ ] Validate RBAC.
- [ ] Validate resource-level authorization.
- [ ] Validate organization isolation.
- [ ] Validate project isolation.
- [ ] Validate RAG permission enforcement.
- [ ] Validate MCP tool authorization.
- [ ] Validate prompt injection protections.
- [ ] Validate secret management.
- [ ] Validate sensitive data sanitization.
- [ ] Validate audit completeness.
- [ ] Validate emergency kill switches.
- [ ] Validate approval workflows.
- [ ] Validate retention policies.

## 89. Epic 02 — Infrastructure

- [ ] Finalize production Dockerfiles.
- [ ] Validate immutable container images.
- [ ] Implement Helm Charts.
- [ ] Configure Kubernetes deployments.
- [ ] Configure Kubernetes services.
- [ ] Configure ingress.
- [ ] Configure TLS.
- [ ] Configure health probes.
- [ ] Configure resource limits.
- [ ] Configure autoscaling.
- [ ] Configure network policies.
- [ ] Configure restricted service accounts.
- [ ] Configure approved secret management.
- [ ] Configure database migration jobs.

## 90. Epic 03 — CI/CD

- [ ] Configure Azure DevOps pipelines.
- [ ] Configure automated quality gates.
- [ ] Configure dependency scanning.
- [ ] Configure secret scanning.
- [ ] Configure container scanning.
- [ ] Configure artifact publishing.
- [ ] Configure environment promotion.
- [ ] Configure deployment approvals.
- [ ] Configure smoke tests.
- [ ] Configure rollback procedures.

## 91. Epic 04 — Observability

- [ ] Complete OpenTelemetry instrumentation.
- [ ] Configure OpenObserve integration.
- [ ] Configure operational dashboards.
- [ ] Configure AI execution dashboards.
- [ ] Configure approved Langfuse integration.
- [ ] Configure cost dashboards.
- [ ] Configure operational alerts.
- [ ] Configure security alerts.
- [ ] Configure correlation IDs across services.

## 92. Epic 05 — Performance and Reliability

- [ ] Execute API load tests.
- [ ] Execute concurrent chat tests.
- [ ] Execute SSE connection tests.
- [ ] Execute RAG retrieval benchmarks.
- [ ] Execute indexing throughput tests.
- [ ] Execute worker concurrency tests.
- [ ] Execute provider failure scenarios.
- [ ] Execute database recovery scenarios.
- [ ] Execute Redis failure scenarios.
- [ ] Validate graceful shutdown.
- [ ] Validate budget enforcement across replicas.

## 93. Epic 06 — AI Quality Assurance

- [ ] Consolidate evaluation datasets.
- [ ] Evaluate Knowledge Agent.
- [ ] Evaluate Onboarding Agent.
- [ ] Evaluate Planning Agent.
- [ ] Evaluate Impact Analyzer.
- [ ] Evaluate DevOps Agent.
- [ ] Evaluate multi-agent workflows.
- [ ] Evaluate hallucination resistance.
- [ ] Evaluate citation accuracy.
- [ ] Evaluate authorization boundaries.
- [ ] Evaluate execution latency.
- [ ] Evaluate execution costs.
- [ ] Establish regression baselines.

## 94. Epic 07 — Operational Documentation

- [ ] Complete deployment documentation.
- [ ] Complete architecture documentation.
- [ ] Complete security documentation.
- [ ] Complete integration documentation.
- [ ] Complete agent documentation.
- [ ] Create operational runbooks.
- [ ] Create backup procedures.
- [ ] Create recovery procedures.
- [ ] Create incident escalation procedures.
- [ ] Create administrator guide.
- [ ] Create user guide.

## 95. Phase 10 Acceptance Criteria

- [ ] Corporate security requirements are validated.
- [ ] Production infrastructure is approved.
- [ ] Container images pass security validation.
- [ ] Deployment pipeline is functional.
- [ ] Database migrations are validated.
- [ ] Backup and recovery are tested.
- [ ] Performance baseline is established.
- [ ] AI evaluation baseline is established.
- [ ] Operational dashboards are available.
- [ ] Execution budgets are enforced.
- [ ] Operational runbooks are available.
- [ ] Required corporate approvals are obtained.
- [ ] Production smoke tests pass after authorized deployment.

### Phase 10 Deliverable

Engineering AI Hub preparado para utilização corporativa, sujeito à aprovação formal dos responsáveis pela infraestrutura, segurança e operação.

---

# PROJECT GOVERNANCE

## 96. Milestones

| Milestone | Phase | Deliverable |
|---|---|---|
| M01 | 01 | Platform foundation |
| M02 | 02 | Corporate connectivity |
| M03 | 03 | Knowledge engine |
| M04 | 04 | First functional MVP |
| M05 | 05 | Developer onboarding |
| M06 | 06 | Technical planning |
| M07 | 07 | Change impact intelligence |
| M08 | 08 | Operational intelligence |
| M09 | 09 | Multi-agent collaboration |
| M10 | 10 | Production readiness |

## 97. Weekly Development Plan

| Week | Primary Focus |
|---|---|
| 01 | Monorepo, frontend foundation and design system |
| 02 | Backend, database, authentication, worker and local infrastructure |
| 03 | Connector architecture and primary Git integration |
| 04 | Documentation integration and MCP foundation |
| 05 | Knowledge ingestion, chunking and embeddings |
| 06 | Hybrid retrieval, indexing and RAG evaluation |
| 07 | Project Knowledge Agent and first MVP |
| 08 | Onboarding Agent |
| 09 | Planning Agent and technical plan generation |
| 10 | Work management integrations and approval workflow |
| 11 | Static analysis and dependency graph |
| 12 | Impact Analyzer and change analysis |
| 13 | OpenObserve and operational evidence collection |
| 14 | Kubernetes, CI/CD and DevOps Agent |
| 15 | Supervisor and multi-agent routing |
| 16 | Workflow governance and multi-agent interface |
| 17 | Security, infrastructure and deployment hardening |
| 18 | Performance, AI evaluation and production readiness |

O planejamento semanal deverá ser revisado após cada milestone.

## 98. Priority Classification

### P0 — Critical

- Architecture foundation.
- Authentication.
- Authorization.
- Project isolation.
- Primary repository integration.
- Knowledge ingestion.
- Hybrid RAG.
- Project Knowledge Agent.
- Security controls.
- Source citations.

### P1 — High

- Onboarding Agent.
- Planning Agent.
- Impact Analyzer.
- DevOps Agent.
- OpenObserve integration.
- MCP governance.
- Observability.
- Execution cost tracking.

### P2 — Medium

- Advanced reranking.
- Additional Git providers.
- Advanced evaluation dashboards.
- Additional workflow templates.
- Extended dependency analysis.
- Advanced onboarding progress.

### P3 — Future

- Microsoft Teams integration.
- Slack integration.
- Advanced notifications.
- Additional AI providers.
- Self-hosted LLM infrastructure.
- Dedicated vector database.
- Dedicated graph database.
- Advanced infrastructure automation.

Prioridade não autoriza antecipação de fase.

## 99. MVP Scope Control

### Required for First MVP

- Platform interface.
- Authentication foundation.
- Project management.
- One Git integration.
- One documentation integration.
- Knowledge ingestion.
- Embedding generation.
- Hybrid retrieval.
- Knowledge Agent.
- Source citations.
- Conversation persistence.
- SSE streaming.
- Basic AI observability.
- Execution cost tracking.
- Authorization enforcement.

### Not Required for First MVP

- All five functional agents.
- Multi-agent orchestration.
- Production Kubernetes deployment.
- Complete Jira integration.
- Complete Teams integration.
- Complete Slack integration.
- Automatic production remediation.
- Advanced graph infrastructure.
- Multi-cloud provisioning.
- Custom model training.
- Fine-tuning.

Não ampliar o MVP sem justificativa técnica e autorização.

## 100. Project Success Metrics

### Knowledge Agent

- Citation accuracy.
- Answer relevance.
- Answer faithfulness.
- Retrieval precision.
- Retrieval recall.
- Response latency.
- Cost per execution.

### Onboarding Agent

- Time required to locate technical information.
- Onboarding checklist completion.
- Guide accuracy.
- Developer feedback.

### Planning Agent

- Technical plan completeness.
- Acceptance criteria quality.
- Task relevance.
- Human correction rate.
- Planning time reduction.

### Impact Analyzer

- Supported dependency detection.
- Impact identification accuracy.
- False positive rate.
- Recommended test relevance.

### DevOps Agent

- Investigation time.
- Evidence relevance.
- Hypothesis quality.
- Operational correlation accuracy.
- Investigation cost.

### Platform

- Agent adoption.
- Active users.
- Execution success rate.
- Authorization denial correctness.
- Security incidents.
- Infrastructure costs.
- AI execution costs.

Não declarar ganhos de produtividade sem baseline e medições reais.

## 101. Proposed Initial Quality Targets

| Metric | Proposed Target |
|---|---|
| Cross-project unauthorized access | Zero successful unauthorized accesses in tests |
| Unauthorized external writes | Zero successful unauthorized writes in tests |
| Sensitive credential exposure | Zero detected exposures in approved test scenarios |
| Citation validity | At least 95% on curated evaluation dataset |
| Retrieval recall@10 | At least 80% on curated dataset |
| Grounded answer rate | At least 90% on curated dataset |
| Critical workflow tests | 100% passing |
| Non-AI API latency | P95 below 500 ms under defined pilot load |
| First-token latency | P95 below 5 seconds under defined pilot conditions |

As metas deverão ser calibradas conforme os modelos utilizados, tamanho do contexto, volume de dados e infraestrutura disponível.

Não considerar estas metas resultados já alcançados.

## 102. Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| Unauthorized corporate data exposure | Critical | Data classification and authorization |
| Corporate credentials unavailable | High | Sandbox and explicit integration blockers |
| Poor retrieval quality | High | RAG evaluations and incremental improvements |
| AI hallucinations | High | Evidence-based answers and citations |
| Prompt injection | Critical | Deterministic authorization and input isolation |
| Excessive AI costs | High | Budgets, limits and cost monitoring |
| Integration API limitations | Medium | Provider adapters and controlled retries |
| Large repository indexing | High | Incremental ingestion and background processing |
| Excessive architecture complexity | High | Modular monolith and progressive implementation |
| Multi-agent execution loops | High | Workflow limits and cancellation |
| Permission synchronization failures | Critical | Fail-closed authorization and revocation |
| Corporate infrastructure approval delays | High | Local-first development strategy |

## 103. Phase Execution Protocol

Antes de iniciar uma fase, Claude Code deverá:

1. Ler CLAUDE.md.
2. Ler AGENTS.md.
3. Ler PROJECT_SPEC.md.
4. Consultar este roadmap.
5. Consultar IMPLEMENTATION_STATUS.md.
6. Consultar os documentos técnicos aplicáveis.
7. Inspecionar o código existente.
8. Identificar dependências.
9. Identificar tarefas já implementadas.
10. Identificar possíveis conflitos.
11. Elaborar plano de implementação.
12. Confirmar que a fase está autorizada.

Durante a implementação:

1. Implementar somente o escopo autorizado.
2. Preservar funcionalidades existentes.
3. Reutilizar componentes e contratos.
4. Implementar testes aplicáveis.
5. Validar alterações incrementalmente.
6. Documentar decisões relevantes.
7. Registrar bloqueios.
8. Manter o estado da implementação atualizado.

Após a implementação:

1. Executar validações aplicáveis.
2. Revisar critérios de aceite.
3. Registrar resultados reais.
4. Documentar limitações.
5. Atualizar IMPLEMENTATION_STATUS.md.
6. Apresentar relatório final.
7. Solicitar autorização antes de avançar.

## 104. Development Agent Responsibilities

| Development Agent | Primary Responsibility |
|---|---|
| Software Architect | Architecture and technical decisions |
| Frontend Engineer | Interface and user experience |
| Backend Engineer | API and business logic |
| AI Engineer | LLM and agent workflows |
| Knowledge Engineer | RAG and context engineering |
| Integration Engineer | Corporate connectors and MCP |
| DevOps Engineer | Infrastructure and deployment |
| Security Engineer | Security and governance |
| QA Engineer | Testing and validation |
| Code Reviewer | Code quality and regression review |
| Documentation Engineer | Technical documentation |

Estes representam papéis de desenvolvimento do Claude Code.

Não confundir com os cinco agentes funcionais do produto.

A criação de subagentes deverá seguir a necessidade real de cada fase.

## 105. Quality Gates

### Gate 01 — Code Quality

- [ ] Biome validation passes.
- [ ] TypeScript validation passes.
- [ ] No unjustified type safety bypasses.
- [ ] Architecture conventions are respected.

### Gate 02 — Testing

- [ ] Applicable unit tests pass.
- [ ] Applicable integration tests pass.
- [ ] Applicable end-to-end tests pass.
- [ ] Regression tests pass.

### Gate 03 — Security

- [ ] No unauthorized credential exposure.
- [ ] Authorization is enforced.
- [ ] Project isolation is preserved.
- [ ] External writes are controlled.
- [ ] Sensitive data policies are respected.

### Gate 04 — AI Quality

Quando aplicável:

- [ ] Agent responses are evidence-based.
- [ ] Citations are valid.
- [ ] Context permissions are enforced.
- [ ] Execution limits are enforced.
- [ ] Relevant evaluations pass.

### Gate 05 — Documentation

- [ ] Relevant documentation is updated.
- [ ] Architectural decisions are documented.
- [ ] Known limitations are documented.
- [ ] Implementation status is updated.

## 106. Validation Commands

### Standard Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Additional Validation

```bash
pnpm test:integration
pnpm test:e2e
pnpm test:security
pnpm test:ai
```

Os comandos deverão corresponder aos scripts efetivamente implementados no repositório.

Não declarar sucesso de comandos inexistentes ou não executados.

## 107. Definition of Ready

Uma tarefa estará pronta para implementação quando:

- [ ] Objective is clear.
- [ ] Scope is defined.
- [ ] Dependencies are identified.
- [ ] Acceptance criteria are defined.
- [ ] Security considerations are identified.
- [ ] Required resources are available.
- [ ] Implementation phase is authorized.

## 108. Definition of Done

Uma tarefa será considerada concluída quando:

- [ ] Implementation is complete.
- [ ] Acceptance criteria are satisfied.
- [ ] Relevant tests are implemented.
- [ ] Applicable tests pass.
- [ ] Code quality checks pass.
- [ ] Security requirements are respected.
- [ ] Documentation is updated.
- [ ] Known limitations are documented.
- [ ] Implementation status is updated.

Uma tarefa implementada, mas não validada, deverá permanecer com status IMPLEMENTED ou IN_REVIEW.

## 109. Phase Completion Report

```markdown
# Phase Completion Report

## Phase Information

- Phase:
- Status:
- Implementation period:

## Summary

Describe the implemented capabilities.

## Completed Tasks

- Task ID:
- Description:
- Evidence:

## Modified Files

List relevant files and packages.

## Architecture Decisions

Describe relevant technical decisions.

## Validation Results

| Validation | Result |
|---|---|
| Lint | PASS / FAIL / NOT RUN |
| Typecheck | PASS / FAIL / NOT RUN |
| Unit Tests | PASS / FAIL / NOT RUN |
| Integration Tests | PASS / FAIL / NOT RUN |
| E2E Tests | PASS / FAIL / NOT RUN |
| Build | PASS / FAIL / NOT RUN |
| Security | PASS / FAIL / NOT RUN |
| AI Evaluations | PASS / FAIL / NOT RUN |

## Acceptance Criteria

List validated and pending criteria.

## Security Considerations

Describe implemented controls.

## Known Limitations

Describe unresolved limitations.

## Blockers

Describe missing approvals, credentials or infrastructure.

## Next Phase

Describe the recommended next phase.

## Approval

Await explicit user approval before proceeding.
```

## 110. Roadmap Change Management

Alterações no roadmap deverão ser registradas quando:

- Novas dependências forem identificadas.
- Requisitos forem modificados.
- Integrações estiverem indisponíveis.
- Restrições corporativas forem identificadas.
- Riscos técnicos forem descobertos.
- Estimativas precisarem ser revisadas.
- Decisões arquiteturais forem alteradas.

### Change Record

```markdown
## Roadmap Change

- Change ID:
- Date:
- Affected phase:
- Previous plan:
- Proposed change:
- Reason:
- Technical impact:
- Security impact:
- Schedule impact:
- Approval status:
```

Claude Code não deverá alterar silenciosamente o escopo aprovado.

## 111. Future Roadmap — Post Production

As seguintes capacidades poderão ser avaliadas após a primeira versão corporativa:

### Engineering Intelligence

- Automated architecture documentation.
- Architecture drift detection.
- Technical debt intelligence.
- Pull Request review assistance.
- API contract intelligence.
- Test coverage intelligence.
- Engineering productivity analytics.

### Collaboration

- Microsoft Teams integration.
- Slack integration.
- Scheduled technical summaries.
- Approved knowledge notifications.
- Shared investigation reports.

### Advanced AI

- Advanced agent routing.
- Specialized workflow templates.
- Additional approved model providers.
- Advanced reranking.
- Graph-enhanced RAG.
- Model evaluation automation.

### Infrastructure

- Queue-based autoscaling.
- Advanced disaster recovery.
- Dedicated vector infrastructure when justified.
- Dedicated graph infrastructure when justified.
- Approved local model deployment.

Estas funcionalidades não fazem parte do escopo inicial.

## 112. Initial Implementation Directive

Ao iniciar o desenvolvimento:

- Implement exclusively Phase 01.
- Inspect the existing repository.
- Read all required project instructions.
- Analyze the visual reference.
- Reconcile tasks with IMPLEMENTATION_STATUS.md.
- Establish the initial monorepo.
- Implement the application foundation.
- Implement the initial interface.
- Implement the backend foundation.
- Implement local infrastructure.
- Implement applicable automated tests.
- Validate the implementation.
- Update project documentation.
- Present the Phase 01 completion report.

Do not advance to Phase 02 without explicit authorization.

## 113. Final Roadmap Statement

Build the foundation first.

Connect authorized knowledge sources.

Transform knowledge into reliable context.

Deliver one functional agent.

Validate business value.

Expand specialized capabilities.

Orchestrate agents responsibly.

Enforce security continuously.

Measure quality and cost.

Scale only when necessary.

Never invent implementation progress.

Never bypass authorization.

Never advance without validation.

Every phase must deliver measurable value.