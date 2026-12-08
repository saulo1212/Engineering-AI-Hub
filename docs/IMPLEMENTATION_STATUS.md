# Engineering AI Hub — Implementation Status

## 1. Document Information

| Property | Value |
|---|---|
| Project | Engineering AI Hub |
| Document | Implementation Status |
| Version | 1.3.0 |
| Project Status | In Progress |
| Current Phase | Phase 02 — Integration Engine |
| Current Sprint | Sprint 02 — In Progress |
| Last Updated | 2026-12-07 |
| Development Agent | Claude Code |
| Architecture | Modular Monolith |
| Repository Strategy | Monorepo |
| Overall Progress | Phase 01: COMPLETED (140/140) · Phase 02: 87% (46/53 tarefas validadas) |

Este documento representa o estado persistente da implementação do Engineering AI Hub.

Deverá ser atualizado pelo Claude Code ao final de cada tarefa, sessão de desenvolvimento ou alteração relevante.

Não registrar funcionalidades como concluídas sem evidências de implementação e validação.

---

## 2. Project Context

O Engineering AI Hub é uma plataforma corporativa interna de inteligência artificial aplicada à engenharia de software.

A plataforma será composta por cinco agentes especializados:

- Project Knowledge Agent.
- Onboarding Agent.
- Planning Agent.
- Impact Analyzer.
- DevOps Agent.

O projeto utilizará:

- Large Language Models.
- Retrieval-Augmented Generation.
- Model Context Protocol.
- Agentic AI.
- Context Engineering.
- Static Code Analysis.
- Corporate Integrations.
- Human-in-the-loop.
- Security and Governance.

A implementação deverá seguir os requisitos definidos no `PROJECT_SPEC.md`.

---

## 3. Status Definitions

Utilizar os seguintes status para representar tarefas, fases e funcionalidades.

| Status | Description |
|---|---|
| NOT_STARTED | Implementação não iniciada |
| IN_PROGRESS | Implementação em andamento |
| IMPLEMENTED | Código implementado, aguardando validação |
| IN_REVIEW | Aguardando revisão |
| VALIDATED | Implementação validada |
| COMPLETED | Implementação concluída e critérios de aceite atendidos |
| BLOCKED | Implementação bloqueada |
| DEFERRED | Implementação adiada |
| CANCELLED | Implementação cancelada |

Não confundir código implementado com funcionalidade concluída.

---

## 4. Executive Summary

### Current Situation

A Fase 01 está **COMPLETED** e a Fase 02 foi aprovada pelo responsável em 2026-12-05 (P01-148). Relatório: [`docs/reports/phase-01-completion-report.md`](reports/phase-01-completion-report.md). A fundação do monorepo, do frontend, da API, do worker, do modelo de dados e da autenticação de desenvolvimento está implementada, e lint, typecheck, testes unitários/HTTP, E2E (API mockada) e build de produção foram executados com sucesso em 2026-12-04.

Desde a Session 002, Docker está disponível (BLK-001 resolvido): PostgreSQL 17 + pgvector 0.8.7 e Redis 8.4.8 sobem via Docker Compose, a migration inicial e o seed foram aplicados, e o fluxo ponta a ponta (login, isolamento, auditoria append-only, job API → Redis → worker) foi validado contra infraestrutura real, primeiro manualmente e depois pela suíte automatizada `pnpm test:integration` (31 testes; P01-125, P01-111, P01-112). A estratégia da suíte foi aprovada (ADR-0022).

### Current Objective

Fase 02 — Integration Engine, em andamento desde 2026-12-05. Decisões do responsável:
- GitHub como primeiro provedor Git;
- Markdown do repositório como primeira fonte de documentação;
- credenciais por referência a variáveis `EAH_SECRET_*` (ADR-0025).

- O incremento 1 (pacote `@eah/connectors` com o conector GitHub) está implementado e testado com a API simulada.
- O incremento 2 (modelo de dados de integração e repositório, API de gestão de conexões com auditoria fail-closed; ADR-0026) está implementado e validado com testes HTTP e de integração contra PostgreSQL.
- O incremento 3 (descoberta, seleção de repositórios e sincronização incremental no worker pela fila `integration-sync`; ADR-0027) está implementado e validado com provedor simulado, PostgreSQL e Redis reais. A chamada real ao GitHub continua dependendo de BLK-003.
- O incremento 5 (fundação MCP: pacote `@eah/mcp-client` com registry homologado, client manager, descoberta com pinagem de schema, autorização determinística, execução limitada, sanitização, auditoria e servidor mock; ADR-0028) está implementado e validado com o servidor mock, inclusive por socket real em loopback. Ainda não há consumidor (agentes a partir da Fase 04) nem servidor MCP corporativo homologado.
- O incremento 4 (UI de configuração de integrações: criação de conexão por referência de credencial, página de detalhes com teste, credencial, habilitação, seleção de repositórios e execuções de sincronização; componentes Input, Dialog e notificações) está implementado e validado com testes de componente e E2E com a API simulada.

### Current Blockers

Nenhum. BLK-002 (object storage) foi adiado para a Fase 03 por decisão do responsável.

### Next Action

- Restante da Fase 02 a decidir com o responsável: Azure DevOps (P02-018), GitLab (P02-019), Jira (P02-022) e o fechamento (P02-053). P02-049 foi validada em 2026-12-07 (BLK-003 resolvido).

---

## 5. Overall Roadmap Progress

| Phase | Description | Status | Progress |
|---|---|---|---|
| 01 | Foundation and UI | COMPLETED | 100% (140/140 tarefas aplicáveis validadas; 7 adiadas para as Fases 02–04) |
| 02 | Integration Engine | IN_PROGRESS | 87% (46/53 tarefas validadas) |
| 03 | Knowledge Engine | NOT_STARTED | 0% |
| 04 | Project Knowledge Agent | NOT_STARTED | 0% |
| 05 | Onboarding Agent | NOT_STARTED | 0% |
| 06 | Planning Agent | NOT_STARTED | 0% |
| 07 | Impact Analyzer | NOT_STARTED | 0% |
| 08 | DevOps Agent | NOT_STARTED | 0% |
| 09 | Multi-Agent Orchestration | NOT_STARTED | 0% |
| 10 | Production Readiness | NOT_STARTED | 0% |

### Milestones

| Milestone | Required Phases | Status |
|---|---|---|
| Technical Foundation | 01 | COMPLETED (2026-12-05) |
| Corporate Connectivity | 01–02 | IN_PROGRESS |
| Knowledge Infrastructure | 01–03 | NOT_STARTED |
| First Functional MVP | 01–04 | NOT_STARTED |
| Engineering Productivity | 01–07 | NOT_STARTED |
| Operational Intelligence | 01–08 | NOT_STARTED |
| Complete AI Platform | 01–09 | NOT_STARTED |
| Production Readiness | 01–10 | NOT_STARTED |

O progresso da Fase 01 é a razão entre as tarefas validadas (`[x]`) e as tarefas aplicáveis da seção 7. P01-121 foi cancelada (ADR-0017). As tarefas adiadas (P01-030, 032, 038, 066, 071, 072, 116) saíram do denominador, por decisão do responsável em 2026-12-05.

---

## 6. Current Phase

### Phase 01 — Foundation and UI

| Property | Value |
|---|---|
| Status | COMPLETED |
| Progress | 100% — 140 validadas, 7 adiadas, 1 cancelada |
| Started At | 2026-12-04 |
| Completed At | 2026-12-05 |
| Estimated Duration | 2 weeks — Initial estimate |
| Approval Status | APPROVED (2026-12-05) — Fase 02 autorizada pelo responsável |

### Phase Objective

Construir a fundação técnica e visual necessária para a evolução da plataforma.

### Phase Restrictions

- Não implementar integrações corporativas reais.
- Não implementar agentes completos.
- Não implementar RAG completo.
- Não implementar workflows multiagente.
- Não conectar ambientes corporativos.
- Não utilizar dados reais de pacientes.
- Não avançar para a Fase 02 sem autorização.

Mocks, fixtures e contratos iniciais poderão ser utilizados quando necessários, desde que identificados como demonstração.

---

## 7. Phase 01 — Task Checklist

Legenda: `[x]` implementado **e** validado (evidência na seção 22). `[ ]` com anotação: IMPLEMENTED (aguardando validação), BLOCKED, NOT_STARTED, DEFERRED ou CANCELLED.

### 7.1. Repository and Monorepo

- [x] P01-001 — Initialize repository structure.
- [x] P01-002 — Configure pnpm workspaces.
- [x] P01-003 — Configure Turborepo.
- [x] P01-004 — Configure TypeScript (`packages/config/tsconfig/*`).
- [x] P01-005 — Configure Biome.
- [x] P01-006 — Configure shared packages (`config`, `contracts`, `database`).
- [x] P01-007 — Configure environment variables (validação Zod em `packages/config/src/env`).
- [x] P01-008 — Create `.env.example`.
- [x] P01-009 — Configure `.gitignore`.
- [x] P01-010 — Configure root development scripts.

### 7.2. Frontend Foundation

- [x] P01-011 — Initialize Next.js (16.5).
- [x] P01-012 — Configure App Router.
- [x] P01-013 — Configure Tailwind CSS (4.3).
- [x] P01-014 — Configure shadcn/ui (`components.json`, componentes Radix em `apps/web/src/components/ui`).
- [x] P01-015 — Configure Lucide React.
- [x] P01-016 — Configure typography (Geist).
- [x] P01-017 — Configure dark theme.
- [x] P01-018 — Configure design tokens (`apps/web/src/app/globals.css`, `@theme`).
- [x] P01-019 — Configure TanStack Query.
- [x] P01-020 — Configure Zustand.
- [x] P01-021 — Configure React Hook Form.
- [x] P01-022 — Configure Zod.
- [x] P01-023 — Configure application providers.
- [x] P01-024 — Implement error boundaries (`global-error.tsx`, `(platform)/error.tsx`).
- [x] P01-025 — Implement loading states.

### 7.3. Design System

- [x] P01-026 — Implement color palette (inclui cores por agente).
- [x] P01-027 — Implement typography system.
- [x] P01-028 — Implement spacing tokens (escala Tailwind + `--radius-card`/`--radius-control`).
- [x] P01-029 — Implement buttons.
- [ ] P01-030 — Implement inputs — DEFERRED para a Fase 02 (primeiro consumidor: formulários de integração; há campos específicos no composer e no login).
- [x] P01-031 — Implement cards.
- [ ] P01-032 — Implement dialogs — DEFERRED para a Fase 02.
- [x] P01-033 — Implement dropdown menus.
- [x] P01-034 — Implement badges.
- [x] P01-035 — Implement tooltips.
- [x] P01-036 — Implement skeletons.
- [x] P01-037 — Implement empty states.
- [ ] P01-038 — Implement notification components — DEFERRED para a Fase 02 (o botão de notificações é exibido como indisponível).

### 7.4. Dashboard and Application Layout

- [x] P01-039 — Analyze official visual reference.
- [x] P01-040 — Implement application shell.
- [x] P01-041 — Implement sidebar (com drawer mobile).
- [x] P01-042 — Implement header.
- [x] P01-043 — Implement project selector.
- [x] P01-044 — Implement user profile menu (com logout).
- [x] P01-045 — Implement dashboard.
- [x] P01-046 — Implement responsive layout (E2E em viewport desktop 1672×941 e mobile Pixel 7).
- [x] P01-047 — Implement navigation.
- [x] P01-048 — Validate visual consistency (screenshots do E2E comparados com a referência).

### 7.5. Agent Interface

- [x] P01-049 — Implement Project Knowledge Agent card.
- [x] P01-050 — Implement Onboarding Agent card.
- [x] P01-051 — Implement Planning Agent card.
- [x] P01-052 — Implement Impact Analyzer card.
- [x] P01-053 — Implement DevOps Agent card.
- [x] P01-054 — Implement agent selection.
- [x] P01-055 — Implement agent information (`/agents`, `/agents/[agentId]`).
- [x] P01-056 — Implement agent availability states (`PLANNED`, `DEMO`, `AVAILABLE`).

### 7.6. Chat Interface

- [x] P01-057 — Implement conversation layout.
- [x] P01-058 — Implement message composer (RHF + Zod, Ctrl/⌘+Enter).
- [x] P01-059 — Implement user message component.
- [x] P01-060 — Implement assistant message component.
- [x] P01-061 — Implement Markdown rendering (sem HTML bruto; links `javascript:` neutralizados).
- [x] P01-062 — Implement code block rendering (highlight + copiar).
- [x] P01-063 — Implement citation components.
- [x] P01-064 — Implement Mermaid rendering (`securityLevel: 'strict'`, carregamento sob demanda).
- [x] P01-065 — Implement execution indicators (eventos `tool.status`).
- [ ] P01-066 — Implement conversation history interface — DEFERRED para a Fase 04 (exige persistência de conversas; as rotas exibem "planejado").
- [x] P01-067 — Implement demonstration mode (ADR-0021).

### 7.7. Integration Interface

- [x] P01-068 — Implement integrations page.
- [x] P01-069 — Implement integration cards.
- [x] P01-070 — Implement connection status indicators.
- [ ] P01-071 — Implement integration configuration interface — DEFERRED para a Fase 02 (o botão "Configurar" aparece indisponível, indicando a fase).
- [ ] P01-072 — Implement integration details — DEFERRED para a Fase 02 (o catálogo exibe só descrição e categoria).
- [x] P01-073 — Include OpenObserve.
- [x] P01-074 — Identify simulated integrations (`SIMULATED`, nunca `CONNECTED`).

### 7.8. Backend Foundation

- [x] P01-075 — Initialize NestJS (12.6, ESM).
- [x] P01-076 — Configure application modules.
- [x] P01-077 — Configure environment validation (fail fast).
- [x] P01-078 — Configure Swagger (`/api/docs`, schemas gerados de Zod).
- [x] P01-079 — Configure Pino (com redaction).
- [x] P01-080 — Configure global validation (`ZodValidationPipe`).
- [x] P01-081 — Configure exception handling (`AllExceptionsFilter`, envelope padronizado).
- [x] P01-082 — Configure correlation IDs (`x-correlation-id`).
- [x] P01-083 — Configure health endpoints (`/health/live`, `/health/ready`).
- [x] P01-084 — Configure API versioning (`/api/v1`).
- [x] P01-085 — Configure shared contracts (`@eah/contracts`).

### 7.9. Database Foundation

- [x] P01-086 — Configure PostgreSQL (`docker-compose.yml`, pgvector 0.8.7/pg17; container saudável).
- [x] P01-087 — Configure Prisma (7.10.1; `prisma validate` e `prisma generate` OK).
- [x] P01-088 — Enable pgvector extension (`vector` 0.8.7 ativa no banco).
- [x] P01-089 — Create initial database schema (multi-arquivo; `prisma validate` OK).
- [x] P01-090 — Create initial migrations (`20261204000000_init_identity_organization_rbac` aplicada com `pnpm db:deploy`).
- [x] P01-091 — Create development seed (sintético; idempotência verificada: contagens idênticas após segunda execução).
- [x] P01-092 — Implement organization model.
- [x] P01-093 — Implement user model.
- [x] P01-094 — Implement project model.
- [x] P01-095 — Implement membership model (FKs compostas garantem a mesma organização).
- [x] P01-096 — Validate database connectivity (`/health/ready` com `database: ok`).

### 7.10. Authentication and Authorization

- [x] P01-097 — Define authentication architecture (ADR-0018).
- [x] P01-098 — Implement OIDC integration foundation (Authorization Code + PKCE com openid-client, assinatura do ID token verificada com jose, Keycloak local, login somente com vínculo prévio `issuer + subject` — ADR-0023).
- [x] P01-099 — Implement authentication guards (global, secure by default).
- [x] P01-100 — Implement RBAC foundation.
- [x] P01-101 — Implement project authorization (ADR-0015).
- [x] P01-102 — Implement protected routes (API: guard; web: `proxy.ts` + redirecionamento em 401).
- [x] P01-103 — Implement secure session handling (token opaco, hash no Redis, rotação, cookie HttpOnly).
- [x] P01-104 — Validate unauthorized access (testes HTTP: 401, 403, 404, CSRF).
- [x] P01-105 — Validate project isolation (testes HTTP e unitários com repositórios em memória).

Utilizar um provedor local ou sandbox autorizado para desenvolvimento quando o provedor corporativo ainda não estiver disponível.

### 7.11. Worker and Queue Foundation

- [x] P01-106 — Initialize worker application.
- [x] P01-107 — Configure Redis (`/health/ready` com `redis: ok`; sessões no Redis).
- [x] P01-108 — Configure BullMQ (fila `system`; worker conectado ao Redis real).
- [x] P01-109 — Configure job contracts.
- [x] P01-110 — Implement sample background job (`demo.echo`; fluxo API → fila → worker → resultado validado, correlation ID propagado, leitura por outro usuário retorna 404).
- [x] P01-111 — Configure retry foundation (3 tentativas com backoff exponencial de 1 s → 2 s, validados em Redis real; payload inválido e job desconhecido falham sem retry).
- [x] P01-112 — Configure graceful shutdown (`apps/worker/src/shutdown.ts`: aguarda o job ativo, para de consumir, fecha o Redis e sai com 0; timeout e erro saem com 1. A entrega real de SIGTERM só pode ser validada em Linux — ver ISSUE-005).

### 7.12. Local Infrastructure

- [x] P01-113 — Create Docker Compose.
- [x] P01-114 — Configure PostgreSQL container (porta ligada a 127.0.0.1).
- [x] P01-115 — Configure Redis container (AOF, `noeviction`).
- [ ] P01-116 — Configure MinIO — DEFERRED para a Fase 03 (BLK-002; decisão do responsável).
- [x] P01-117 — Configure persistent volumes (`postgres-data`, `redis-data`).
- [x] P01-118 — Configure container health checks (ambos `healthy`).
- [x] P01-119 — Validate local environment startup (critérios da seção 31 verificados manualmente).

### 7.13. Testing Foundation

- [x] P01-120 — Configure Vitest (todos os workspaces com testes).
- [ ] P01-121 — Configure Jest — CANCELLED (ADR-0017: Vitest também no backend).
- [x] P01-122 — Configure Playwright.
- [x] P01-123 — Implement frontend smoke tests.
- [x] P01-124 — Implement backend smoke tests.
- [x] P01-125 — Implement database integration tests (`pnpm test:integration`: 25 testes na API e 3 no worker; ADR-0022 ACCEPTED).
- [x] P01-126 — Implement authorization tests.
- [x] P01-127 — Implement dashboard E2E tests (API mockada na rede do navegador).

### 7.14. Documentation

- [x] P01-128 — Validate `PROJECT_SPEC.md`.
- [x] P01-129 — Validate `CLAUDE.md`.
- [x] P01-130 — Validate `AGENTS.md` (consistente; runner de testes e comandos de integração/E2E atualizados).
- [x] P01-131 — Validate `docs/ARCHITECTURE.md` (seção 43 — Phase 01 Implementation Conformance).
- [x] P01-132 — Validate `docs/SECURITY.md`.
- [x] P01-133 — Validate `docs/ROADMAP.md`.
- [x] P01-134 — Create or update `README.md`.
- [x] P01-135 — Create initial ADRs (`docs/adr/`).
- [x] P01-136 — Document local environment setup (README).
- [x] P01-137 — Update implementation status.

### 7.15. Final Validation

- [x] P01-138 — Execute lint.
- [x] P01-139 — Execute typecheck.
- [x] P01-140 — Execute unit tests.
- [x] P01-141 — Execute integration tests (testes HTTP com adaptadores em memória + `pnpm test:integration` com PostgreSQL/Redis/Keycloak reais: 40/40).
- [x] P01-142 — Execute E2E tests (API mockada).
- [x] P01-143 — Execute production build.
- [x] P01-144 — Execute security review (`docs/security/phase-01-security-review.md`; ADR-0024).
- [x] P01-145 — Execute visual review (screenshots desktop/mobile comparados com `docs/assets/interface-reference.png`).
- [x] P01-146 — Validate phase acceptance criteria (16/16; ver relatório de conclusão).
- [x] P01-147 — Generate phase completion report (`docs/reports/phase-01-completion-report.md`).
- [x] P01-148 — Request approval for Phase 02 (aprovada pelo responsável em 2026-12-05).

## 7A. Phase 02 — Task Checklist

Fase iniciada em 2026-12-05, depois da aprovação P01-148. IDs derivados dos épicos do `docs/ROADMAP.md` §23–27. Legenda igual à da seção 7.

### 7A.1. Connector Architecture (Epic 01)

- [x] P02-001 — Define connector interfaces (`packages/connectors/src/connector.ts`; ADR-0025).
- [x] P02-002 — Implement connector registry (allowlist de hosts, resolução de credencial; 3 testes).
- [x] P02-003 — Implement provider adapters (GitHub; validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-004 — Implement connection validation (`validateConnection` e `POST …/connections/:id/test`; validado contra o GitHub real em 2026-12-07, P02-049).
- [ ] P02-005 — Implement connection health checks — IMPLEMENTED (`healthCheck` não lança erro; agendamento pendente).
- [x] P02-006 — Implement credential references (`EnvCredentialResolver`, `SecretValue`, `integration_credentials` com uma credencial ativa por integração; ADR-0026).
- [x] P02-007 — Implement timeout policies (10 s por tentativa; cancelamento por AbortSignal).
- [x] P02-008 — Implement retry policies (backoff exponencial em rede/5xx; orçamento de tentativas).
- [x] P02-009 — Implement rate limit handling (`retry-after` e `x-ratelimit-*`; falha rápida com `retryAfterMs`).
- [x] P02-010 — Implement integration audit events (`integration.connection.*` e `integration.credential.*`, gravados na transação da mudança).
- [x] P02-011 — Implement project-specific integration scopes (`project_integrations` `READ_ONLY`; conexão invisível fora do projeto vinculado, 404).
- [x] P02-047 — Content policy for connectors: secrets, keys and build output never read (`path-policy.ts`).
- [x] P02-050 — SSRF protection for outbound connector calls (HTTPS, base URL confinada, sem redirects, allowlist de hosts).
- [x] P02-051 — Response size limits (5 MiB por resposta; 1 MB por arquivo).

### 7A.2. Git Integration (Epic 02)

- [x] P02-012 — GitHub: approved authentication (PAT fine-grained somente leitura, sem acesso a repositórios privados; validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-013 — GitHub: discover authorized repositories (descoberta no worker: 19 repositórios, todos públicos; validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-014 — GitHub: read branches (validado contra o GitHub real em 2026-12-07, P02-049; o sandbox tem só `main`).
- [x] P02-015 — GitHub: read files (`README.md` lido; `.env` recusado pela política antes da chamada; binários e diretórios cobertos por testes; validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-016 — GitHub: read commit metadata (validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-017 — GitHub: incremental synchronization (sandbox selecionado, HEAD de `main` persistido, segunda execução idempotente; validado contra o GitHub real em 2026-12-07, P02-049).
- [ ] P02-018 — Azure DevOps Repositories adapter — NOT_STARTED (depois do GitHub; exige organização sandbox).
- [ ] P02-019 — GitLab adapter definition — NOT_STARTED.
- [x] P02-049 — Validate the GitHub connector against an authorized sandbox repository (`saulo1212/eah-sandbox`; conector direto e fluxo API → fila → worker → PostgreSQL; evidência na Session 007).

### 7A.3. Documentation Integration (Epic 03)

- [x] P02-020 — Repository Markdown as documentation source (`listDocuments` e `readFile`; validado contra o GitHub real em 2026-12-07, P02-049).
- [ ] P02-021 — Confluence — DEFERRED (decisão do responsável, 2026-12-05).
- [ ] P02-022 — Jira — NOT_STARTED (pode ser aprofundado na Fase 06).

### 7A.4. MCP Foundation (Epic 04)

Pacote `packages/mcp-client` (ADR-0028). Validação com o servidor MCP mock (`src/testing/mock-mcp-server.ts`), por fetch injetado e por socket real em loopback; 80 testes.

- [x] P02-023 — Configure MCP TypeScript SDK (`@modelcontextprotocol/client` 2.4.0 fixado; `@modelcontextprotocol/server` 2.4.0 só em dev).
- [x] P02-024 — Implement MCP client abstraction (`McpClientManager`: uma sessão por organização/servidor, credencial por `CredentialResolver`, `capabilities: {}`, health check por `ping`; contrato `CorporateToolExecutor` para os agentes).
- [x] P02-025 — Implement approved server registry (`McpRegistry` a partir de configuração validada com Zod; HTTPS + allowlist de hosts; persistência e UI de aprovação pendentes, TD-019).
- [x] P02-026 — Implement tool discovery (`McpToolDiscovery`: `APPROVED`, `PENDING_REVIEW`, `SCHEMA_CHANGED`, `INVALID_SCHEMA`, `DISABLED`; máximo de 200 ferramentas e 10 páginas; descrições truncadas e tratadas como não confiáveis).
- [x] P02-027 — Implement tool schema validation (hash SHA-256 canônico pinado; schemas externos limitados a objeto, 64 KiB, 12 níveis e `$ref` local; entrada validada antes de qualquer chamada; saída validada contra o snapshot aprovado).
- [x] P02-028 — Implement tool allowlists (somente ferramentas do registry; `listAuthorizedTools` oferece ao agente só o que seria autorizado).
- [x] P02-029 — Implement execution timeouts (`timeout` e `maxTotalTimeout` por ferramenta, de 100 ms a 60 s; cancelamento por `AbortSignal`; conexão com timeout de 10 s).
- [x] P02-030 — Implement response size limits (2 MiB por resposta HTTP, JSON ou SSE, com falha imediata; limite por ferramenta de até 1 MiB, com truncamento de texto).
- [x] P02-031 — Implement authorization policies (`ToolAuthorizationEngine`: organização, aprovação do servidor, agente, permissões RBAC, ambiente, risco e operação; somente `READ`; `HIGH`/aprovação negados com `APPROVAL_UNAVAILABLE`; `CRITICAL` bloqueado).
- [ ] P02-032 — Implement tool execution audit — IMPLEMENTED (porta `McpAuditSink`, eventos sem argumentos nem saída, início fail-closed; o adapter para `audit_events` fica para o primeiro consumidor, TD-020).
- [x] P02-033 — Implement mock MCP server (dados sintéticos; autenticação Bearer; segredo plantado, imagem, lentidão, saída grande, erro, ferramenta destrutiva, drift de schema e excesso de ferramentas).
- [x] P02-034 — Validate approved MCP transport (Streamable HTTP por socket real em loopback com o fetch global; `stdio` e HTTP+SSE legado recusados no schema).

### 7A.5. Integration Management (Epic 05)

- [x] P02-035 — Persist integration configuration (`POST /projects/:projectId/integrations/connections`).
- [x] P02-036 — Implement integration configuration interface (catálogo com conexões configuradas, criação de conexão GitHub e página `/integrations/connections/[connectionId]`; inclui P01-071).
- [x] P02-037 — Implement connection testing (`POST …/:id/test`, 30 s, 10/min; validado contra o GitHub real em 2026-12-07, P02-049).
- [x] P02-038 — Implement resource selection (`PUT …/:id/repositories` a partir dos recursos descobertos, auditado fail-closed; a UI fica para P02-036).
- [x] P02-039 — Implement synchronization status (`integration_sync_runs`: `POST …/:id/sync`, `GET …/:id/sync-runs` e `lastSyncAt` no catálogo; worker validado contra PostgreSQL e Redis reais; a UI fica para P02-036).
- [x] P02-040 — Implement integration error reporting (API: `status` ERROR + `lastErrorCode`; UI: mensagens por tipo de erro do conector, sem texto do provedor).
- [x] P02-041 — Implement integration disabling (`POST …/:id/disable` e `…/enable`; conexão desabilitada não é testada).
- [x] P02-042 — Implement credential revocation handling (`PUT`/`DELETE …/:id/credential`; histórico preservado; resultado de teste com credencial antiga descartado).
- [x] P02-048 — Integration data model and migration (Integration, IntegrationCredential, ProjectIntegration, IntegrationResource, IntegrationSyncRun, Repository, RepositoryBranch; migrations `20261205171220` e `20261205180000`).
- [x] P02-052 — Audit fail-closed path for privileged writes (ADR-0024/0026; rollback verificado contra PostgreSQL).

### 7A.6. Carried over from Phase 01

- [x] P02-043 — Shared input component (P01-030): `Input`, `Textarea`, `Label` e `Field` com `aria-invalid`/`aria-describedby`.
- [x] P02-044 — Dialog component (P01-032): Radix Dialog com foco preso, Escape e título rotulado.
- [x] P02-045 — Notification components (P01-038): `Toaster` (Radix Toast) e `useNotificationStore` (Zustand, no máximo 3 visíveis). O botão de notificações do cabeçalho continua indisponível: não há central de notificações persistidas.
- [x] P02-046 — Integration details (P01-072): status, último erro, credencial (somente o nome da referência), repositórios em uso e execuções.
- [ ] P02-053 — Phase 02 closure: security review, acceptance criteria, completion report — NOT_STARTED.

---

## 8. Application Status

| Application | Technology | Status | Validation |
|---|---|---|---|
| apps/web | Next.js 16.5 | IMPLEMENTED | typecheck, 18 testes, build, 16 E2E (API mockada; headers e CSP) |
| apps/api | NestJS 12.6 | IMPLEMENTED | typecheck, 83 testes unitários/HTTP, 48 de integração (PostgreSQL, Redis, Keycloak), build |
| apps/worker | Node.js / BullMQ 6 | IMPLEMENTED | typecheck, 27 testes unitários, 11 de integração (Redis e PostgreSQL reais), build; filas `system` e `integration-sync` |

---

## 9. Shared Packages Status

| Package | Responsibility | Status |
|---|---|---|
| packages/ui | Shared UI components | DEFERRED — um único consumidor; componentes em `apps/web/src/components/ui` (ADR-0002) |
| packages/database | Prisma and database access | VALIDATED — migration e seed aplicados; testes de integração (ADR-0022) |
| packages/contracts | Shared contracts | VALIDATED — 34 testes |
| packages/config | Shared configuration | VALIDATED — 15 testes |
| packages/ai-core | AI abstractions | NOT_STARTED (Fase 04) |
| packages/agents | Functional agents | NOT_STARTED (Fases 04–08) |
| packages/connectors | Corporate integrations | VALIDATED — contratos, `HttpClient`, credenciais, política de conteúdo, registro e conector GitHub; 39 testes (API simulada); validado contra o GitHub real (P02-049) |
| packages/knowledge-engine | RAG and indexing | NOT_STARTED (Fase 03) |
| packages/mcp-client | MCP integration | IMPLEMENTED — registry, client manager, descoberta, validação de schema, autorização, execução, sanitização, porta de auditoria e servidor mock; 80 testes (mock por fetch e por socket em loopback); sem consumidor até a Fase 04 (ADR-0028) |
| packages/observability | Telemetry | NOT_STARTED |
| packages/security | Security controls | NOT_STARTED — controles atuais vivem em `apps/api` |

Criar pacotes conforme a necessidade da fase atual.

Não criar implementações vazias apenas para marcar tarefas como concluídas.

---

## 10. Functional Agents Status

| Agent | Required Phase | Status |
|---|---|---|
| Project Knowledge Agent | 04 | NOT_STARTED (somente card e chat de demonstração roteirizado) |
| Onboarding Agent | 05 | NOT_STARTED (somente card) |
| Planning Agent | 06 | NOT_STARTED (somente card) |
| Impact Analyzer | 07 | NOT_STARTED (somente card) |
| DevOps Agent | 08 | NOT_STARTED (somente card) |

Nenhuma chamada a LLM existe no código. O chat de demonstração é um roteiro estático rotulado como simulado.

### Agent Capability Matrix

| Capability | Status |
|---|---|
| Agent Registry | NOT_STARTED (há apenas o catálogo estático `AGENT_CATALOG`) |
| Agent Executor | NOT_STARTED |
| Prompt Registry | NOT_STARTED |
| Tool Registry | NOT_STARTED |
| LLM Router | NOT_STARTED |
| Context Builder | NOT_STARTED |
| Citation Builder | NOT_STARTED (contrato de citação SSE definido) |
| Response Validator | NOT_STARTED |
| Execution Budget Manager | NOT_STARTED |
| Human Approval Manager | NOT_STARTED |
| Agent Supervisor | NOT_STARTED |
| Workflow Checkpoints | NOT_STARTED |
| Agent Evaluations | NOT_STARTED |

---

## 11. Corporate Integrations Status

| Integration | Authentication | Connection | Synchronization | Production Approved |
|---|---|---|---|---|
| GitHub | VALIDATED (referência `env:EAH_SECRET_*`; PAT fine-grained somente leitura) | VALIDATED (teste de conexão via API contra o GitHub real) | VALIDATED (descoberta e incremental no worker contra o sandbox; manual; ADR-0027) | No |
| GitLab | Pending | NOT_STARTED | NOT_STARTED | No |
| Azure DevOps | Pending | NOT_STARTED | NOT_STARTED | No |
| Jira | Pending | NOT_STARTED | NOT_STARTED | No |
| Confluence | Pending | NOT_STARTED | NOT_STARTED | No |
| Kubernetes | Pending | NOT_STARTED | Not applicable | No |
| Jenkins | Pending | NOT_STARTED | Not applicable | No |
| OpenObserve | Pending | NOT_STARTED | Not applicable | No |
| Microsoft Teams | Pending | NOT_STARTED | Pending | No |
| Slack | Pending | NOT_STARTED | Pending | No |

A interface lista 8 provedores do catálogo (`INTEGRATION_CATALOG`). Em modo demonstração alguns aparecem como `SIMULATED`, o que **não** representa conexão. Desde o incremento 2, conexões GitHub configuradas aparecem no catálogo como `CONNECTED` ou `ERROR`, conforme o último teste. Desde o incremento 3, `lastSyncAt` mostra a última sincronização concluída. Desde 2026-12-07 há uma conexão GitHub real validada contra o repositório sintético `saulo1212/eah-sandbox` (P02-049).

### Integration Rules

Uma integração somente poderá ser considerada conectada quando:

- A autenticação tiver sido validada.
- As permissões tiverem sido verificadas.
- Uma operação autorizada tiver sido executada.
- Os resultados tiverem sido validados.
- Os testes relevantes tiverem sido executados.

Interfaces simuladas não representam integrações reais.

---

## 12. Knowledge Engine Status

Nenhum componente implementado (Fase 03). Em modo demonstração, `GET /api/v1/projects/:projectId/knowledge/summary` devolve números fictícios rotulados com `mode: "demo"`; em modo live, devolve zeros.

| Component | Status |
|---|---|
| Source Registry | NOT_STARTED |
| Repository Ingestion | NOT_STARTED |
| Document Ingestion | NOT_STARTED |
| Content Classification | NOT_STARTED |
| Secret Detection | NOT_STARTED |
| Data Sanitization | NOT_STARTED |
| Structural Parsing | NOT_STARTED |
| Chunking | NOT_STARTED |
| Metadata Extraction | NOT_STARTED |
| Embedding Generation | NOT_STARTED |
| Vector Storage | NOT_STARTED (extensão `vector` habilitada na migration inicial, não aplicada) |
| Full-Text Search | NOT_STARTED |
| Hybrid Retrieval | NOT_STARTED |
| Reranking | NOT_STARTED |
| Citation Generation | NOT_STARTED |
| Incremental Indexing | NOT_STARTED |
| Permission Synchronization | NOT_STARTED |
| Revoked Content Removal | NOT_STARTED |

---

## 13. MCP Implementation Status

Fundação implementada no pacote `@eah/mcp-client` (ADR-0028). Validada contra o servidor MCP mock; nenhum servidor corporativo foi conectado.

| Component | Status |
|---|---|
| MCP Registry | VALIDATED — configuração validada (Zod), HTTPS + allowlist; sem persistência (TD-019) |
| MCP Client Manager | VALIDATED — pool por organização/servidor, credencial por referência, sem capabilities do cliente, health check |
| Streamable HTTP Transport | VALIDATED — socket real em loopback (P02-034) |
| Local stdio Transport | NOT_ALLOWED — recusado no schema até necessidade concreta e revisão |
| Tool Discovery | VALIDATED — classificação contra o registry, auditada |
| Tool Registry | VALIDATED — nomes internos com namespace, política por ferramenta |
| Tool Allowlist | VALIDATED |
| Permission Validator | VALIDATED — `ToolAuthorizationEngine` |
| Input Validation | VALIDATED — JSON Schema pinado (AJV do SDK) |
| Output Validation | VALIDATED — `outputSchema` do snapshot aprovado |
| Result Sanitization | VALIDATED — redação de segredos, descarte de conteúdo não textual, truncamento |
| Execution Limits | VALIDATED — timeout, cancelamento, tamanho por resposta e por ferramenta |
| Audit Logging | IMPLEMENTED — porta e eventos; persistência em `audit_events` pendente (TD-020) |
| Human Approval | NOT_STARTED — escrita e `HIGH` negados até existir |

---

## 14. LLM Provider Status

| Provider | Adapter | Validated | Corporate Approved |
|---|---|---|---|
| OpenAI | NOT_STARTED | No | Pending |
| Azure OpenAI | NOT_STARTED | No | Pending |
| Anthropic | NOT_STARTED | No | Pending |
| Google Gemini | NOT_STARTED | No | Pending |
| Local Models | NOT_STARTED | No | Pending |

### LLM Infrastructure

- [ ] Provider abstraction.
- [ ] Model configuration.
- [ ] Streaming (o transporte SSE e os contratos de eventos já existem; ainda não há provedor).
- [ ] Tool Calling.
- [ ] Structured Outputs.
- [ ] Token tracking.
- [ ] Cost calculation.
- [ ] Model routing.
- [ ] Approved fallback.
- [ ] Execution cancellation.
- [ ] Budget enforcement.

---

## 15. Database Status

### Database Configuration

| Component | Status |
|---|---|
| PostgreSQL | VALIDATED (compose `pgvector/pgvector:0.8.7-pg17-trixie`, PostgreSQL 17.12) |
| Prisma | VALIDATED (7.10.1, `prisma validate` e `prisma generate`) |
| pgvector | VALIDATED (`vector` 0.8.7) |
| Migrations | VALIDATED — aplicada com `prisma migrate deploy` |
| Development seed | VALIDATED — executado duas vezes, sem duplicações |
| Database integration tests | VALIDATED — `apps/api/test/integration` (banco `_test` dedicado, não destrutivo; ADR-0022 ACCEPTED) |
| Project isolation | VALIDATED — repositórios em memória (testes) e banco real (FK composta rejeita vínculo entre organizações; API retorna 404 para projeto de outra organização) |
| Backup strategy | NOT_STARTED |

### Migration History

| Migration | Description | Status | Date |
|---|---|---|---|
| `20261204000000_init_identity_organization_rbac` | Extensão `vector`; enums; `users`, `organizations`, `organization_members`, `projects`, `project_members`, `permissions`, `roles`, `role_permissions`, `role_assignments`, `audit_events`; índice único parcial `roles_system_code_key`; trigger append-only em `audit_events` | APPLIED (local, `prisma migrate deploy`) | 2026-12-04 |
| `20261205171220_integration_repository_domain` | Aditiva: 7 enums; `integrations`, `integration_credentials`, `project_integrations`, `integration_resources`, `integration_sync_runs`, `repositories`, `repository_branches`; FKs compostas por organização; índice único parcial de credencial ativa; CHECKs | APPLIED (local e banco `_test`) | 2026-12-05 |
| `20261205180000_fix_credential_reference_check` | Corrige a CHECK de `secret_reference` (`{1,256}` excede o limite de repetição 255 do PostgreSQL e rejeitava todo insert) | APPLIED (local e banco `_test`) | 2026-12-05 |
| `20261205200000_integration_sync_active_run` | Aditiva: índice único parcial `integration_sync_runs_active_key` (uma execução `PENDING`/`RUNNING` por projeto e integração) e CHECK de contadores não negativos | APPLIED (local e banco `_test`) | 2026-12-05 |

### Schema Changes

- Schema multi-arquivo em `packages/database/prisma/schema/` (`base`, `identity`, `organization`, `project`, `authorization`, `audit`).
- Chaves UUID v7, `timestamptz`, nomes `snake_case`.
- Desvios de `AuditEvent` documentados em `docs/DATA_MODEL.md` §28.1.
- Domínios de integração e repositório em `integration.prisma`; notas de implementação em `docs/DATA_MODEL.md` §11.6.

Registrar cada migration criada, executada ou revertida.

---

## 16. Infrastructure Status

| Component | Status |
|---|---|
| Docker | VALIDATED — Docker 29.10.1 |
| Docker Compose | VALIDATED |
| PostgreSQL container | VALIDATED (healthy) |
| Redis container | VALIDATED (`redis:8.4.8`, healthy) |
| MinIO | BLOCKED (BLK-002) |
| Kubernetes manifests | NOT_STARTED (Fase 10) |
| Helm charts | NOT_STARTED (Fase 10) |
| CI/CD pipelines | NOT_STARTED — decisão pendente: GitHub Actions ou Azure DevOps |
| OpenTelemetry | NOT_STARTED |
| OpenObserve | NOT_STARTED |
| Langfuse | NOT_STARTED |
| Secret Manager | NOT_STARTED |

---

## 17. Environment Status

| Environment | Availability | Validation |
|---|---|---|
| Local | Parcial — aplicações executam; PostgreSQL/Redis indisponíveis | Smoke da API sem banco; E2E web com API mockada |
| Test | Testes em memória (sem infraestrutura) | 78 testes + 12 E2E aprovados |
| Sandbox | Pending | Not validated |
| Development | Pending | Not validated |
| Staging | Pending | Not validated |
| Production | Pending | Not validated |

Nenhum ambiente corporativo deverá ser conectado sem autorização explícita.

---

## 18. Security Implementation Status

| Control | Status |
|---|---|
| OIDC | VALIDATED (ADR-0023) — Authorization Code + PKCE, state/nonce, assinatura/issuer/audience/expiração do ID token, transação de uso único, rotação de sessão, vínculo prévio obrigatório; testado contra Keycloak 26.8.2 e pelo proxy do Next.js. Logout no IdP pendente (TD-010) |
| RBAC | IMPLEMENTED — catálogo de permissões/roles; testes unitários |
| Resource Authorization | IMPLEMENTED — `ProjectPermissionGuard`; 404/403; negações auditadas |
| Organization Isolation | IMPLEMENTED — testado com repositórios em memória |
| Project Isolation | IMPLEMENTED — testado; reforçado por FKs compostas |
| Secure Session Management | IMPLEMENTED — token opaco de 256 bits, SHA-256 no Redis, rotação no login, revogação, cookie HttpOnly/SameSite=Lax/Secure em produção |
| Credential Management | NOT_STARTED (Fase 02) |
| Secret Detection | NOT_STARTED (Fase 03) |
| Sensitive Data Redaction | PARTIAL — redaction nos logs Pino: cookies, authorization e campos sensíveis na API (`LOG_REDACT_PATHS`); payloads de jobs, senhas e tokens no worker; resultados de ferramentas MCP (`redactText`/`redactValue`, por padrão, best-effort) |
| Prompt Injection Mitigation | NOT_STARTED (Fase 04) |
| MCP Tool Allowlist | VALIDATED — registry homologado e motor de autorização determinístico (ADR-0028) |
| Human Approval | NOT_STARTED |
| Audit Logging | IMPLEMENTED — login, logout e negações; tabela append-only (trigger). Fail-open com o evento completo no log de erro; escritas privilegiadas serão fail-closed (ADR-0024) |
| Rate Limiting | IMPLEMENTED — 120/min global; 10/min login dev; 20/min OIDC e chat demo. Atrás do proxy, o limite é compartilhado (TD-013); armazenamento em memória (TD-014) |
| Token Budgets | NOT_STARTED |
| Cost Budgets | NOT_STARTED |
| SSRF Protection | IMPLEMENTED — conectores (P02-050) e MCP: requisições confinadas à origem aprovada, sem redirects, allowlist de hosts |
| Data Retention | NOT_STARTED |
| Emergency Kill Switch | NOT_STARTED |
| Security Tests | PARTIAL — testes de 401/403/404, CSRF por Origin, isolamento, headers e CSP (E2E, sem violações), XSS no Markdown, OIDC contra o Keycloak, `pnpm audit`. Revisão: `docs/security/phase-01-security-review.md` |

Controles adicionais implementados: Helmet; validação de `Origin` em métodos não seguros (CSRF); limite de 100 kB no body JSON; `x-powered-by` desabilitado; headers de segurança no Next.js, com CSP estática e HSTS em produção (P01-144); Markdown sem HTML bruto; Mermaid em modo `strict`; proteção contra open redirect no login (`safeNextPath`); portas do compose ligadas a `127.0.0.1`; `DEMO_MODE` e `AUTH_MODE=dev` proibidos em produção; mensagens de erro de ambiente sem valores.

Todos os controles deverão respeitar `docs/SECURITY.md`.

---

## 19. Observability Status

| Component | Status |
|---|---|
| Structured Logging | IMPLEMENTED (Pino na API e no worker) |
| Correlation IDs | IMPLEMENTED (`x-correlation-id`; propagado aos jobs; exibido nos erros da UI) |
| Distributed Tracing | NOT_STARTED |
| Application Metrics | NOT_STARTED |
| Queue Metrics | NOT_STARTED |
| Integration Monitoring | NOT_STARTED |
| Agent Execution Tracking | NOT_STARTED |
| Tool Execution Tracking | NOT_STARTED |
| Token Tracking | NOT_STARTED |
| Cost Tracking | NOT_STARTED |
| RAG Evaluations | NOT_STARTED |
| OpenObserve Integration | NOT_STARTED |
| Langfuse Integration | NOT_STARTED |

---

## 20. API Implementation Status

| Module | Implementation | Tests | Documentation |
|---|---|---|---|
| Auth | IMPLEMENTED (dev login, logout, sessões) | Unit + HTTP | Swagger, ADR-0018 |
| Users | IMPLEMENTED (`GET /me`) | HTTP | Swagger |
| Organizations | IMPLEMENTED (leitura) | HTTP | Swagger |
| Projects | IMPLEMENTED (lista e detalhe) | HTTP | Swagger |
| Permissions | IMPLEMENTED (cálculo de permissões efetivas) | Unit + HTTP | ADR-0015 |
| Agents | IMPLEMENTED (catálogo) | HTTP | Swagger |
| Conversations | NOT_STARTED (somente chat demo SSE) | HTTP (SSE demo) | Swagger |
| Integrations | IMPLEMENTED (catálogo por projeto, conexões, sincronização) | HTTP + integração (PostgreSQL) | Swagger, ADR-0026/0027 |
| Repositories | IMPLEMENTED (seleção e leitura por conexão: `…/connections/:id/repositories`) | HTTP + integração (PostgreSQL) | Swagger, ADR-0027 |
| Knowledge | IMPLEMENTED (resumo demo/live) | HTTP | Swagger |
| Executions | NOT_STARTED | — | — |
| Approvals | NOT_STARTED | — | — |
| Usage | NOT_STARTED | — | — |
| Audit | IMPLEMENTED (gravação; sem endpoint de consulta) | HTTP (sink em memória) | DATA_MODEL §28.1 |
| Health | IMPLEMENTED | HTTP + smoke | README |

---

## 21. Frontend Implementation Status

| Screen | Implementation | Tests | Visual Review |
|---|---|---|---|
| Login | IMPLEMENTED (login de desenvolvimento) | E2E (redirecionamento) | Pending |
| Dashboard | IMPLEMENTED | Unit + E2E | Done (desktop e mobile) |
| Agents | IMPLEMENTED | Unit (AgentCard) | Pending |
| Conversations | PLACEHOLDER ("planejado", Fase 04) | — | — |
| Projects | IMPLEMENTED | — | Pending |
| Integrations | IMPLEMENTED (catálogo, conexões configuradas, criação de conexão) | Unit + E2E | Pending |
| Integration details | IMPLEMENTED (`/integrations/connections/[connectionId]`) | Unit + E2E | Pending |
| Knowledge | PLACEHOLDER (Fase 03) | — | — |
| History | PLACEHOLDER (Fase 04) | — | — |
| Administration | PLACEHOLDER | — | — |
| Settings | PLACEHOLDER | — | — |

As páginas PLACEHOLDER usam o componente `PlannedFeature`, que indica explicitamente a fase prevista.

### Visual Reference

`docs/assets/interface-reference.png`

### Visual Acceptance

- [x] Layout matches reference.
- [x] Dark theme implemented.
- [x] Typography consistent.
- [x] Agent colors consistent.
- [x] Sidebar implemented.
- [x] Dashboard implemented.
- [x] Chat interface implemented.
- [x] Integration panel implemented.
- [x] Responsive behavior validated (E2E desktop e mobile).
- [ ] Accessibility validated — PARTIAL: regras a11y do Biome aprovadas, roles/labels usados nos testes; auditoria WCAG AA (contraste, leitor de tela) pendente.

Diferenças intencionais em relação à referência: o banner de modo demonstração; os selos "Demonstração"/"Simulada" em vez de "Conectado"; os ícones genéricos de integrações (sem logotipos de terceiros); as ações indisponíveis com indicação da fase.

---

## 22. Testing and Validation Status

### Latest Validation Results

| Validation | Command | Result | Last Execution |
|---|---|---|---|
| Lint | `pnpm lint` | PASSED (exit 0; 334 arquivos) | 2026-12-07 |
| Typecheck | `pnpm typecheck` | PASSED (exit 0; 12/12 tasks) | 2026-12-07 |
| Unit + HTTP Tests | `pnpm test` | PASSED (exit 0; 308/308) | 2026-12-07 |
| Integration Tests (PostgreSQL/Redis/Keycloak) | `pnpm test:integration` | PASSED (exit 0; 59/59: API 48, worker 11) | 2026-12-05 |
| E2E Tests | `playwright test` (web, build de produção) | PASSED (16/16; última execução na Session 003, web inalterada desde então) | 2026-12-05 |
| Build | `pnpm build` | PASSED (exit 0; 8/8 tasks) | 2026-12-07 |
| Dependency Audit | `pnpm audit --prod` | PASSED — "No known vulnerabilities found" (após override do minimatch, ver seção 25) | 2026-12-07 |
| Security Review | revisão manual + testes | PASSED com ressalvas (P01-144; `docs/security/phase-01-security-review.md`) | 2026-12-05 |

### Test Metrics

| Metric | Current Value |
|---|---|
| Total Tests | 386 (307 Vitest unitários/HTTP + 59 Vitest integração + 20 Playwright) |
| Passed Tests | 386 (unitários/HTTP em 2026-12-07; integração em 2026-12-05; Playwright na Session 005) |
| Failed Tests | 0 |
| Skipped Tests | 0 |
| Unit Test Coverage | Not measured |
| Integration Test Coverage | Not measured |
| E2E Scenarios | 8 cenários × 2 projetos (desktop, mobile) |

Distribuição Vitest (unitários/HTTP), em 2026-12-07: `@eah/api` 83 · `@eah/mcp-client` 80 · `@eah/connectors` 38 · `@eah/contracts` 34 · `@eah/web` 30 · `@eah/worker` 27 · `@eah/config` 15.

### Validation Evidence

- **2026-12-04, `pnpm lint`:** exit 0. "Checked 207 files… No fixes applied", sem erros nem avisos.
- **2026-12-04, `pnpm typecheck --force`:** exit 0, 9 successful.
- **2026-12-04, `pnpm test --force`:** exit 0, 8 tasks; 78 testes aprovados.
- **2026-12-04, `pnpm build --force`:** exit 0, 6 tasks; Next.js gerou 20 páginas estáticas e 3 rotas dinâmicas.
- **2026-12-04, Playwright:** 12 aprovados, em três execuções consecutivas. Instabilidade corrigida: a asserção do diagrama Mermaid (chunk carregado sob demanda) usa timeout de 20 s.
- **2026-12-04, smoke da API sem banco:** `/health/live` 200; `/health/ready` 503 (PostgreSQL/Redis indisponíveis, comportamento esperado); `/api/v1/system/info` 200; `/api/docs` 200; rotas protegidas devolvem 401 no envelope padrão.
- **Limitações:**
  - Os testes HTTP da API usam adaptadores em memória para sessão, identidade, acesso e auditoria.
  - Os E2E mockam a API na rede do navegador.
  - Até a Session 001, não houve teste contra PostgreSQL/Redis reais.
- **2026-12-04 (Session 002), `pnpm test:integration`:** exit 0. API: 4 arquivos e 25 testes. Worker: 1 arquivo e 3 testes.
- **Sensibilidade da suíte:** com o filtro `organizationMember: { status: 'ACTIVE' }` removido de `PrismaAccessRepository.getSnapshot`, o teste de membership revogada falhou como esperado. O código foi restaurado depois.
- **Guard de segurança:** com `TEST_DATABASE_URL` apontando para o banco de desenvolvimento, a suíte recusou a execução ("Refusing to use database \"engineering_ai_hub\"").

---

## 23. Architecture Decision Records

| ADR | Decision | Status |
|---|---|---|
| ADR-0001 | TypeScript as primary language | ACCEPTED |
| ADR-0002 | Modular Monolith | ACCEPTED |
| ADR-0003 | pnpm and Turborepo | ACCEPTED |
| ADR-0004 | Next.js and NestJS (ESM) | ACCEPTED |
| ADR-0005 | PostgreSQL, pgvector and Prisma 7 | ACCEPTED |
| ADR-0006 | Redis and BullMQ | ACCEPTED |
| ADR-007 | Hybrid Retrieval | PROPOSED |
| ADR-008 | MCP Integration | PROPOSED |
| ADR-009 | LLM Provider Abstraction | PROPOSED |
| ADR-010 | LangGraph Orchestration | PROPOSED |
| ADR-011 | SSE Streaming | PROPOSED (transporte do chat demo já usa SSE sobre POST) |
| ADR-012 | OpenObserve | PROPOSED |
| ADR-013 | Langfuse | PROPOSED |
| ADR-014 | Read-only Integrations | PROPOSED |
| ADR-0015 | Resource-level Authorization | ACCEPTED |
| ADR-0016 | Dependency baseline | ACCEPTED |
| ADR-0017 | Vitest as test runner (backend included) | ACCEPTED |
| ADR-0018 | Development auth and server-side sessions | ACCEPTED |
| ADR-0019 | Same-origin `/api/v1` proxy | ACCEPTED |
| ADR-0020 | Zod shared contracts | ACCEPTED |
| ADR-0021 | Demonstration mode | ACCEPTED |
| ADR-0022 | Integration tests against local Docker Compose infrastructure | ACCEPTED |
| ADR-0023 | OIDC authentication (Authorization Code + PKCE) with local Keycloak | ACCEPTED |
| ADR-0024 | Audit failure policy (fail-open in Phase 01; fail-closed for privileged writes) | ACCEPTED |
| ADR-0025 | Connector foundation: contracts, credential references, safe HTTP, GitHub first | ACCEPTED |
| ADR-0026 | Integration connection management and fail-closed audit | ACCEPTED |
| ADR-0027 | Integration discovery, repository selection and synchronization in the worker | ACCEPTED |
| ADR-0028 | MCP foundation: governed gateway, approved registry, Streamable HTTP only | ACCEPTED |

Os arquivos dos ADRs ACCEPTED estão em `docs/adr/`. Os PROPOSED serão escritos nas fases correspondentes.

---

## 24. Documentation Status

| Document | Status |
|---|---|
| PROJECT_SPEC.md | VALIDATED (referência para a Fase 01) |
| CLAUDE.md | VALIDATED |
| AGENTS.md | VALIDATED (P01-130) |
| README.md | CREATED (setup, comandos, endpoints) |
| docs/ARCHITECTURE.md | VALIDATED (P01-131; seção 43 de conformidade) |
| docs/SECURITY.md | VALIDATED |
| docs/IMPLEMENTATION_STATUS.md | UPDATED (Session 003) |
| docs/security/phase-01-security-review.md | CREATED (P01-144) |
| docs/reports/phase-01-completion-report.md | CREATED (P01-147) |
| docs/ROADMAP.md | VALIDATED |
| docs/DATA_MODEL.md | Present — atualizado com os desvios de `AuditEvent` |
| docs/INTEGRATIONS.md | Present — não revisado nesta sessão |
| docs/AI_AGENTS.md | Present — não revisado nesta sessão |
| docs/RAG_PIPELINE.md | Present — não revisado nesta sessão |
| docs/MCP_ARCHITECTURE.md | Present — não revisado nesta sessão |
| docs/TESTING.md | Present — não revisado nesta sessão |
| docs/DEPLOYMENT.md | Present — não revisado nesta sessão |
| docs/assets/interface-reference.png | VALIDATED — PNG oficial de 1672 × 941, com SHA-256 idêntico ao do anexo |
| docs/adr/ | CREATED (13 ADRs + índice) |

---

## 25. Dependencies

### Installed Dependencies

As versões estão fixadas (sem `^`) nos manifests e consolidadas em `docs/adr/0016-dependency-baseline.md`. Principais:

| Workspace | Dependências relevantes |
|---|---|
| root | turbo 2.11.13, @biomejs/biome 2.6.10, typescript 6.0.3 |
| apps/web | next 16.5.0, react 19.3.1, tailwindcss 4.3.5, radix-ui 1.8.1, lucide-react 1.87.0, @tanstack/react-query 5.108.4, zustand 5.1.0, react-hook-form 7.92.0, zod 4.6.7, react-markdown 10.1.0, mermaid 12.4.1, geist 1.9.2; dev: vitest 4.1.12, @playwright/test 1.65.2, @testing-library/* |
| apps/api | openid-client 6.9.1, jose 6.2.19, @nestjs/* 12.6.3, @nestjs/swagger 12.1.3, @nestjs/throttler 6.8.0, nestjs-pino 5.3.2, pino 10.4.0, helmet 8.3.0, bullmq 6.7.12, ioredis 6.1.1, zod 4.6.7; dev: supertest 7.3.2, vitest 4.1.12 |
| apps/worker | bullmq 6.7.12, ioredis 6.1.1, pino 10.4.0; dev: tsx 4.23.15, vitest 4.1.12 |
| packages/database | prisma 7.10.1, @prisma/client 7.10.1, @prisma/adapter-pg 7.10.1 |
| packages/contracts, packages/config | zod 4.6.7 |
| packages/mcp-client | @modelcontextprotocol/client 2.4.0, zod 4.6.7, `@eah/connectors`, `@eah/contracts`; dev: @modelcontextprotocol/server 2.4.0, vitest 4.1.12 |

### Dependency Change Log

| Date | Package | Version | Action | Reason |
|---|---|---|---|---|
| 2026-12-04 | Baseline completo (ver ADR-0016) | — | Added | Fundação da Fase 01 |
| 2026-12-04 | @testing-library/jest-dom | 8.0.0 → 7.0.1 | Downgraded | A 8.0.0 exige vitest ≥ 5 como peer; a 7.0.1 é compatível com vitest 4 |
| 2026-12-04 | openid-client (apps/api) | 6.9.1 | Added | Relying Party OIDC certificado (P01-098, ADR-0023) |
| 2026-12-04 | jose (apps/api) | 6.2.19 | Added | Verificação explícita da assinatura do ID token (SECURITY.md §6); já era dependência transitiva do openid-client |
| 2026-12-04 | quay.io/keycloak/keycloak (compose) | 26.8.2 | Added | IdP OIDC local com realm sintético (ADR-0023) |
| 2026-12-04 | effect (transitiva de `@prisma/config`) | 3.20.0 → 3.22.6 | Override | GHSA-7589-6fvf-x4pw (ReDoS, high); mesma major |
| 2026-12-05 | minimatch (transitiva de `@nestjs/cli`) | 11.0.9 → 11.0.10 | Override | GHSA-3924-r96c-gp9w (low; só build); mesma major |
| 2026-12-05 | `@eah/connectors`, `@eah/database` e zod 4.6.7 (apps/worker) | workspace / 4.6.7 | Added | Sincronização no worker (ADR-0027); zod na mesma versão da API |
| 2026-12-07 | @modelcontextprotocol/client (packages/mcp-client) | 2.4.0 | Added | SDK MCP oficial, linha 2.x sem servidor HTTP embutido (ADR-0028) |
| 2026-12-07 | @modelcontextprotocol/server (dev, packages/mcp-client) | 2.4.0 | Added | Servidor MCP mock dos testes (P02-033) |
| 2026-12-04 | vitest em `packages/database` | — | Removed | Pacote sem testes; dependência não utilizada |
| 2026-12-04 | @nestjs/observe | — | Not adopted | Telemetria SaaS externa não homologada (ADR-0004) |
| 2026-12-04 | @scarf/scarf, msgpackr-extract | — | Install scripts denied | Telemetria / binário opcional (`allowBuilds`) |

Registrar dependências relevantes adicionadas, removidas ou atualizadas.

### Dependency Rules

- Utilizar versões compatíveis.
- Preservar lockfiles.
- Evitar dependências redundantes.
- Registrar alterações arquiteturalmente relevantes.
- Avaliar vulnerabilidades conhecidas.
- Não registrar versões sem verificar os manifests.

---

## 26. Known Issues

| ID | Description | Severity | Status | Related Phase |
|---|---|---|---|---|
| ISSUE-001 | Streaming SSE através do proxy do Next.js (`rewrites`) não validado com a API real; pode haver buffering | MEDIUM | RESOLVED (Session 003: 20 eventos em 20 chunks incrementais em `next dev` e `next start`) | 01 |
| ISSUE-002 | Sink de auditoria é fail-open (falha ao gravar não interrompe a operação; é registrada em log) | MEDIUM | RESOLVED (ADR-0024) | 01 |
| ISSUE-003 | CSP não configurada (o Mermaid e o Next.js exigem ajustes de nonce/hash) | MEDIUM | RESOLVED (CSP estática, P01-144); CSP com nonce em TD-012 | 01/10 |
| ISSUE-004 | O seed importa `dist/` do pacote `database`, por isso exige `pnpm build` antes de `pnpm db:seed` | LOW | OPEN (documentado no README) | 01 |
| ISSUE-005 | No Windows, `kill("SIGTERM")` encerra o processo à força, sem acionar handlers. A ligação `process.on("SIGTERM")` → `createGracefulShutdown` não pode ser validada localmente; a rotina em si é coberta por testes | LOW | OPEN — validar em Linux (container/CI) | 01/10 |

### Severity Levels

- CRITICAL.
- HIGH.
- MEDIUM.
- LOW.

Problemas relevantes deverão possuir identificador único.

---

## 27. Blockers

| ID | Description | Impact | Required Action | Status |
|---|---|---|---|---|
| BLK-001 | Docker não está instalado e não há distribuição WSL no ambiente de desenvolvimento | PostgreSQL, Redis, migration, seed, readiness, fluxo de jobs e testes de integração não validados (P01-086, 088, 090, 091, 096, 107, 108, 110–119, 125, 141) | Instalar Docker Desktop (ou equivalente) e executar `pnpm infra:up`, `pnpm db:deploy`, `pnpm db:seed` | RESOLVED (2026-12-04, Session 002) |
| BLK-003 | Não há repositório GitHub sandbox nem PAT fine-grained somente leitura para a validação real do conector | P02-049 e as tarefas GitHub IMPLEMENTED (P02-003…016, 020) | Responsável: criar repositório com dados sintéticos, gerar PAT fine-grained somente leitura (Contents e Metadata) e definir `EAH_SECRET_GITHUB_SANDBOX` no `.env` local | RESOLVED (2026-12-07) |
| BLK-002 | A imagem oficial MinIO não está mais disponível no Docker Hub | Object storage local (P01-116) | Decidir entre imagem MinIO de outra fonte, alternativa compatível com S3, ou adiar o object storage para a fase que o exigir | DEFERRED — adiado para a Fase 03 (decisão do responsável, 2026-12-05) |

Não ocultar bloqueios através de implementações simuladas.

---

## 28. Technical Debt

| ID | Description | Impact | Priority | Target Phase | Status |
|---|---|---|---|---|---|
| TD-001 | OIDC não implementado (somente login de desenvolvimento) | Bloqueia uso fora do ambiente local | HIGH | 01 (P01-098) | RESOLVED (Session 002, ADR-0023); homologação do Entra ID pendente de autorização corporativa |
| TD-002 | Sem pipeline de CI | Validações dependem de execução manual | HIGH | 01 | OPEN — aguarda decisão GitHub Actions × Azure DevOps |
| TD-003 | Testes de integração com PostgreSQL/Redis reais ausentes | Isolamento e migration sem regressão automatizada | HIGH | 01 | RESOLVED (Session 002, `pnpm test:integration`; ADR-0022) |
| TD-004 | CSP estrita ausente | Defesa em profundidade contra XSS | MEDIUM | 01/10 | RESOLVED (CSP estática, P01-144); evolução em TD-012 |
| TD-005 | Auditoria fail-open | Possível perda de eventos de auditoria | MEDIUM | 01 (P01-144) | RESOLVED (ADR-0024: evento completo no log; fail-closed para escritas privilegiadas na Fase 02) |
| TD-006 | Snapshot de acesso consultado a cada requisição (2 consultas) | Latência sob carga | LOW | 04+ | OPEN |
| TD-007 | Componentes compartilhados ausentes: input, dialog, notificações (P01-030, 032, 038) | Consistência do design system | MEDIUM | 02 | OPEN (adiado para a Fase 02) |
| TD-008 | Cobertura de testes não medida | Visibilidade de qualidade | LOW | 01 | OPEN |
| TD-009 | Override `effect` para corrigir o pin do Prisma | Remover quando o Prisma publicar correção | LOW | — | OPEN |
| TD-010 | Logout no IdP (RP-initiated, `end_session_endpoint`) não implementado | Após o logout local, a sessão SSO do provedor continua ativa e um novo login não pede senha | MEDIUM | 01/10 | OPEN |
| TD-011 | Sem interface/endpoint administrativo para criar vínculos `UserIdentity` | Novos usuários OIDC só podem ser vinculados por seed ou SQL | MEDIUM | 02+ | OPEN |
| TD-012 | A CSP do web usa `script-src 'unsafe-inline'`, porque o Next.js injeta scripts inline. A versão com nonce exige renderização dinâmica | Menor proteção contra XSS refletido | LOW | 10 | OPEN |
| TD-013 | Atrás do proxy do Next.js, o rate limit vê um único IP (127.0.0.1). O Next.js preserva `X-Forwarded-For` do cliente, então confiar nele permitiria spoofing | Um cliente pode esgotar o limite de login dos demais | MEDIUM | 10 | OPEN — `trust proxy` com ingress que sobrescreve o header |
| TD-014 | Armazenamento do throttler em memória (por instância) | Limites não compartilhados entre réplicas | LOW | 10 | OPEN |
| TD-015 | API do GitHub fixada na versão `2022-11-28` | A versão perde suporte em 2028-03-10 | LOW | antes de 2028-03 | OPEN — revisar as mudanças incompatíveis da `2026-03-10` |
| TD-016 | Conexões são geridas por rota de projeto; não há administração organizacional nem compartilhamento de uma integração entre projetos | Integrações duplicadas por projeto; sem visão consolidada para `ORGANIZATION_ADMIN` | MEDIUM | Fase 02 (UI) ou Fase 10 | OPEN (ADR-0026) |
| TD-017 | Sincronização só manual: sem agendamento periódico nem webhooks do GitHub | Dados de repositório desatualizados até a próxima execução manual | MEDIUM | 03 (indexação incremental) ou 10 | OPEN (ADR-0027) — exige validação real (BLK-003), orçamento de rate limit e, para webhooks, URL pública aprovada |
| TD-018 | Limites fixos de sincronização: 1.000 repositórios na descoberta, 100 branches por repositório | Contas maiores têm descoberta truncada (sem remoção de recursos) e branches parciais | LOW | 03 | OPEN (ADR-0027) — paginação por checkpoint se o piloto exigir |
| TD-019 | Registry MCP só em configuração: sem persistência, ciclo de vida (`PENDING_APPROVAL` → `APPROVED`) nem UI de revisão | Aprovar servidor ou ferramenta exige mudar configuração e reiniciar | MEDIUM | Antes do primeiro servidor corporativo (Fase 08) | OPEN (ADR-0028) |
| TD-020 | Auditoria MCP sem adapter para `audit_events` | Eventos só existem enquanto não há consumidor; o adapter é obrigatório antes de qualquer agente usar ferramentas | HIGH | Fase 04 (primeiro consumidor) | OPEN (ADR-0028) |

Todo débito técnico deverá possuir justificativa.

Não utilizar esta seção para adiar controles fundamentais de segurança.

---

## 29. Risk Register

| ID | Risk | Probability | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| RISK-001 | Excessive architectural complexity | Medium | High | Incremental modular architecture | OPEN |
| RISK-002 | Uncontrolled LLM costs | Medium | High | Execution budgets | OPEN |
| RISK-003 | Unauthorized corporate data access | Medium | Critical | Resource authorization | OPEN — fundação implementada (ADR-0015) |
| RISK-004 | Sensitive data exposure | Medium | Critical | Classification and sanitization | OPEN |
| RISK-005 | Integration limitations | Medium | Medium | Validate official APIs | OPEN |
| RISK-006 | Incorrect AI responses | High | High | RAG, citations and evaluations | OPEN |
| RISK-007 | Outdated indexed knowledge | Medium | High | Incremental indexing | OPEN |
| RISK-008 | Prompt injection | High | High | Application-level enforcement | OPEN |
| RISK-009 | Excessive token consumption | Medium | Medium | Context optimization | OPEN |
| RISK-010 | Corporate approval delays | Medium | High | Early stakeholder alignment | OPEN |
| RISK-011 | Dados de demonstração confundidos com dados reais | Low | High | Rótulos `mode: "demo"`, banner global, `SIMULATED` ≠ `CONNECTED`, `DEMO_MODE` proibido em produção | MITIGATED |
| RISK-012 | Majors recentes no stack (Next 16, Nest 12, Prisma 7, TS 6, Zod 4) com ecossistema ainda em adaptação | Medium | Medium | Versões fixadas, baseline documentado (ADR-0016), `pnpm audit` | OPEN |

As classificações representam avaliações preliminares e deverão ser revisadas durante a implementação.

---

## 30. Current Sprint

### Sprint Information

| Property | Value |
|---|---|
| Sprint | Sprint 01 |
| Objective | Initialize technical foundation |
| Phase | Phase 01 |
| Status | COMPLETED |
| Started At | 2026-12-04 |
| End Date | 2026-12-05 |

### Sprint Backlog

- [x] Inspect existing repository.
- [x] Validate project documentation.
- [x] Validate visual reference.
- [x] Create implementation plan.
- [x] Initialize monorepo.
- [x] Configure development tooling.
- [x] Initialize frontend.
- [x] Initialize backend.
- [x] Configure local infrastructure (validada em Session 002).
- [x] Execute initial validations.

### In Progress

- Nenhum item em andamento.

### Completed

Ver seção 7: 140 tarefas validadas.

### Blocked

Nenhum. P01-116 foi adiado para a Fase 03.

---

## 31. Current Work Item

| Property | Value |
|---|---|
| Task ID | P01-144, P01-130, P01-131, P01-146, P01-147 |
| Title | Security review and Phase 01 closure |
| Phase | 01 |
| Status | VALIDATED (Session 003) |
| Assigned Agent | Claude Code |
| Started At | 2026-12-04 |
| Last Updated | 2026-12-05 |

### Objective

Subir PostgreSQL e Redis via Docker Compose, aplicar a migration, executar o seed e validar a aplicação ponta a ponta com infraestrutura real.

### Acceptance Criteria

- `pnpm infra:up` com containers saudáveis.
- `pnpm db:deploy` aplica `20261204000000_init_identity_organization_rbac` sem erros.
- `pnpm db:seed` executa e é idempotente (segunda execução sem duplicações).
- `/health/ready` retorna 200.
- Login de desenvolvimento, isolamento entre organizações/projetos e trigger append-only verificados no banco real.
- Job `demo.echo` processado pelo worker (API → fila → worker → resultado).

### Files Expected

- `docker-compose.yml`
- `packages/database/prisma/migrations/*`
- `packages/database/prisma/seed.ts`
- Testes de integração com banco (a criar).

### Current Notes

Na Session 002: P01-119 validada manualmente; P01-125, P01-111, P01-112 e P01-098 validadas com testes automatizados. Na Session 003: revisão de segurança, validação de documentos, critérios de aceite e relatório de conclusão. A Fase 01 está concluída e aguarda a aprovação da Fase 02 (P01-148).

---

## 32. Next Actions

### Immediate

1. Revisar pela UI a conexão `GitHub sandbox (P02-049)` já criada no projeto `portal-interno` (validação visual opcional).
2. Definir com o responsável o próximo incremento da Fase 02 (Azure DevOps, GitLab ou Jira) ou o fechamento (P02-053). A fundação MCP está entregue (ADR-0028).
3. Decidir o provedor de CI (TD-002: GitHub Actions × Azure DevOps).
4. Validar a entrega de SIGTERM ao worker em Linux (ISSUE-005), junto com o CI.

### After Approval (Phase 02)

- Começar pelos itens adiados: P01-030, 032, 038, 071, 072.
- Implementar o caminho fail-closed da auditoria (ADR-0024) antes do primeiro endpoint privilegiado de escrita.
- TD-011 (vínculos de identidade OIDC pela administração).

### Explicitly Out of Scope

- Implementação completa dos agentes.
- Integrações corporativas reais.
- RAG completo.
- Orquestração multiagente.
- Deployment corporativo.
- Operações em produção.

---

## 33. Session History

### Session 000 — Project Planning

| Property | Value |
|---|---|
| Session ID | SESSION-000 |
| Date | Pending |
| Phase | Planning |
| Status | DOCUMENTATION_DRAFTED |

#### Summary

Definição inicial dos requisitos, arquitetura, instruções de desenvolvimento e políticas de segurança do Engineering AI Hub.

#### Deliverables

- PROJECT_SPEC.md.
- CLAUDE.md.
- AGENTS.md.
- ARCHITECTURE.md.
- SECURITY.md.
- IMPLEMENTATION_STATUS.md.

#### Code Changes

Nenhuma implementação de código verificada.

#### Tests

Nenhum teste executado.

#### Next Session

Iniciar a Fase 01.

### Session 001 — Phase 01 Foundation

| Property | Value |
|---|---|
| Session ID | SESSION-001 |
| Date | 2026-12-04 |
| Phase | Phase 01 |
| Status | IN_PROGRESS |
| Agent | Claude Code |

#### Objective

Inicializar a Fase 01: monorepo, frontend, API, worker, modelo de dados, autenticação de desenvolvimento, RBAC, dashboard e testes.

#### Completed Tasks

115 tarefas validadas. Ver checklist na seção 7.

#### Implemented Features

- **Monorepo:** pnpm, Turborepo e Biome, com presets TypeScript strict e validação de ambiente.
- **API NestJS:** health, logging com correlation ID, envelope de erro, Swagger, rate limit e CSRF por Origin.
- **Autenticação e autorização:** login de desenvolvimento, sessões server-side, RBAC e autorização por projeto com auditoria.
- **Endpoints e demonstração:** endpoints de identidade, projetos, agentes, integrações e conhecimento; chat de demonstração via SSE; job de demonstração via BullMQ.
- **Worker:** BullMQ com validação de payload, retry e shutdown gracioso.
- **Prisma:** schema multi-arquivo, migration inicial (pgvector, trigger append-only) e seed sintético.
- **Web:**
  - dashboard fiel à referência e layout responsivo;
  - cards de agentes, chat com Markdown, código, Mermaid e citações;
  - painel de integrações e contexto indexado;
  - login de desenvolvimento e páginas planejadas;
  - modo demonstração rotulado.

#### Files Created

- Raiz: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `biome.json`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.nvmrc`, `.env.example`, `docker-compose.yml`, `README.md`.
- `apps/web/**`, `apps/api/**`, `apps/worker/**`.
- `packages/config/**`, `packages/contracts/**`, `packages/database/**`.
- `docs/adr/*.md`.

#### Files Modified

- `docs/IMPLEMENTATION_STATUS.md`.
- `docs/DATA_MODEL.md` (§28.1, desvios de `AuditEvent`).

#### Architecture Decisions

ADR-0001 a 0006 e 0015 a 0021 (seção 23). Session 002: ADR-0022 e ADR-0023.

#### Dependencies

Ver seção 25.

#### Database Changes

Migration `20261204000000_init_identity_organization_rbac`, criada mas não aplicada.

#### Validation Results

| Command | Result | Details |
|---|---|---|
| pnpm lint | PASSED | 207 arquivos, 0 erros |
| pnpm typecheck | PASSED | 9/9 tasks |
| pnpm test | PASSED | 78/78 testes |
| pnpm build | PASSED | 6/6 tasks |
| playwright test | PASSED | 12/12 (3 execuções estáveis) |
| pnpm audit | PASSED | 0 vulnerabilidades após override |

#### Security Considerations

Ver seção 18. Nenhum segredo no código; `.env` ignorado; somente dados sintéticos.

#### Known Issues

ISSUE-001 a ISSUE-004.

#### Blockers

BLK-001 e BLK-002.

#### Technical Debt

TD-001 a TD-009.

#### Pending Tasks

Ver seções 7 e 32.

#### Next Steps

Resolver BLK-001 e validar a infraestrutura local. Nenhum commit foi realizado, porque não houve solicitação.

### Session 002 — Local Infrastructure Validation

| Property | Value |
|---|---|
| Session ID | SESSION-002 |
| Date | 2026-12-04 |
| Phase | Phase 01 |
| Status | IN_PROGRESS |
| Agent | Claude Code |

#### Objective

Retomar a sessão anterior (perdida com o fechamento da IDE), validar a infraestrutura local agora que Docker está disponível (BLK-001) e implementar os testes de integração com banco real (P01-125).

#### Completed Tasks

- P01-086, 088, 090, 091, 096, 107, 108, 110, 113, 114, 115, 117, 118, 119 — validadas com infraestrutura real.
- P01-125 — testes de integração com PostgreSQL/Redis reais.
- P01-141 — execução dos testes de integração.
- P01-111 — retry com backoff exponencial validado em Redis real.
- P01-112 — graceful shutdown validado com um job ativo em BullMQ real.
- P01-098 — fundação OIDC validada contra Keycloak 26.8.2 e pelo proxy do Next.js.

#### Implemented Features

- **OIDC (P01-098, ADR-0023):**
  - **Fluxo:** Authorization Code + PKCE (S256), `state` e `nonce`, transação no Redis de uso único (`GETDEL`), callback reconstruído a partir da configuração, rotação de sessão e auditoria de sucesso e negação.
  - **ID token:** a assinatura é verificada com `jose` contra o JWKS, com allowlist de algoritmos assimétricos; o openid-client valida os demais claims.
  - **Vínculo:** o login só é aceito com vínculo prévio `issuer + subject`; não há vínculo por e-mail nem JIT. O seed vincula `admin`, `dev` e `outsider` ao realm local.
  - **Configuração fail-fast:** issuer `https` (HTTP só para IdP local e nunca em produção); redirect URI pertencente a `WEB_ORIGINS`; client secret com 16 caracteres ou mais; scope `openid` obrigatório.
  - **Web:** botão "Entrar com SSO corporativo", mensagens para `oidc_failed`, `oidc_expired` e `oidc_not_linked`, e `safeRedirectPath` compartilhado em `@eah/contracts`.
  - **Keycloak 26.8.2 no Compose:** realm sintético com placeholders para os segredos; healthcheck na porta de gerenciamento 9000, validado empiricamente em modo dev.
- **Testes OIDC:**
  - **Unitários (29):** 9 do serviço de login; 8 do verificador de ID token (chave do atacante, `alg: none`, HMAC, issuer, audience, expiração, sem `sub`); 6 de config; 4 do card web; 2 grupos de `safeRedirectPath`.
  - **Integração (9) contra Keycloak:** login completo, replay, usuário sem vínculo, callback sem cookie de transação, troca de transação (state mismatch), state adulterado, erro do provedor, open redirect e login dev desabilitado.
- **Verificações manuais:**
  - **Proxy do Next.js:** fluxo completo pela porta 3000 (redirect ao Keycloak → login → callback → cookie `HttpOnly; SameSite=Lax` → `/api/v1/me` 200).
  - **Achado de segurança (corrigido):** o logger HTTP gravava o authorization code e o `state` na URL do callback. Agora o serializer `redactUrl`/`redactQuery` mascara esses valores na URL e em `req.query`. Na nova varredura do log real: 0 codes, 0 JWTs, 0 ocorrências do client secret.
  - **Sensibilidade:** trocando `jwtVerify` por `decodeJwt`, 6 testes do verificador falharam. O código foi restaurado.

- **Suíte `pnpm test:integration`:** Turborepo, sem cache, `--concurrency=1`.
- **API (25 testes):**
  - schema: migrations, pgvector, seed idempotente, trigger append-only, FKs compostas;
  - `PrismaIdentityRepository`, `PrismaAccessRepository` e `PrismaAuditSink`;
  - `RedisSessionStore`;
  - fluxo HTTP completo com adaptadores reais: readiness, login/logout, auditoria, isolamento, enfileiramento e propriedade de jobs, CSRF.
- **Worker (6 testes de integração):** BullMQ real em filas exclusivas por teste.
  - `demo.echo` é concluído; payload inválido e job desconhecido falham sem retry.
  - Uma falha transitória é repetida após o backoff configurado e depois concluída.
  - Uma falha persistente esgota as 3 tentativas, com intervalos de pelo menos 1 s e 2 s.
  - O shutdown espera o job ativo terminar, para de consumir a fila e sai com 0.
- **Worker (4 testes unitários de `createGracefulShutdown`):** ordem do fechamento, sinais repetidos, erro e timeout.
- **Sensibilidade:** trocando `await worker.close()` por `void worker.close()`, o teste de shutdown falhou ("expected vi.fn() to not be called"). O código foi restaurado.
- **Refatoração mínima:** o handler de jobs saiu de `apps/worker/src/main.ts` para `apps/worker/src/jobs/job-handler.ts`, e a rotina de shutdown foi para `apps/worker/src/shutdown.ts`, ambos para poder ser testados. Única mudança de comportamento: o timer de saída forçada é cancelado quando o shutdown termina.

#### Files Created

- `.env` local (ignorado pelo Git), gerado a partir de `.env.example` com senha aleatória do PostgreSQL em vez do placeholder.
- `apps/api/vitest.integration.config.ts`, `apps/api/test/integration/global-setup.ts`.
- `apps/api/test/integration/support/{integration-env,integration-context,database-commands}.ts`.
- `apps/api/test/integration/{database-schema,prisma-repositories,redis-session-store,http-flow}.integration.spec.ts`.
- `apps/worker/vitest.integration.config.ts`, `apps/worker/src/jobs/job-handler.ts`, `apps/worker/test/integration/job-processing.integration.spec.ts`.
- `apps/worker/src/shutdown.ts`, `apps/worker/src/shutdown.spec.ts`, `apps/worker/test/integration/retry-and-shutdown.integration.spec.ts`, `apps/worker/test/integration/support/test-redis.ts`.
- OIDC (API): `apps/api/src/auth/oidc/` (`oidc-client.ts`, `openid-oidc-client.ts`, `id-token-verifier.ts`, `oidc-transaction.store.ts`, `oidc-login.service.ts`, `oidc-auth.controller.ts` e os specs `id-token-verifier.spec.ts` e `oidc-login.service.spec.ts`).
- Logs: `apps/api/src/common/logging/redact-url.ts` e `redact-url.spec.ts`.
- Testes de integração OIDC: `apps/api/test/integration/oidc-flow.integration.spec.ts` e `support/{integration-app,keycloak-login}.ts`.
- Web: `apps/web/src/components/auth/oidc-login-card.tsx` e `.test.tsx`.
- Contratos: `packages/contracts/src/auth.spec.ts`.
- Infraestrutura: `infrastructure/keycloak/realm/engineering-ai-hub-realm.json`.
- `docs/adr/0023-oidc-authentication.md`.
- `docs/adr/0022-integration-tests-local-infrastructure.md`.

#### Files Modified

- `docs/IMPLEMENTATION_STATUS.md`, `docs/TESTING.md` (§13), `docs/adr/README.md`, `docs/adr/0017-vitest-test-runner.md`, `README.md`, `.env.example`.
- `package.json`, `turbo.json`, `apps/api/package.json`, `apps/worker/package.json` (scripts `test:integration`), `apps/worker/tsconfig.json` (inclui `test`), `apps/worker/src/main.ts`.

#### Architecture Decisions

ADR-0022 (ACCEPTED): os testes usam a infraestrutura do Docker Compose, com banco `_test` dedicado e Redis DB 15, sem operações destrutivas. Substitui a previsão de Testcontainers do `docs/TESTING.md` e foi aprovada pelo responsável do projeto.

ADR-0023 (ACCEPTED): OIDC com Authorization Code + PKCE.
- Keycloak local (decisão do responsável).
- Login só com vínculo prévio `issuer + subject` (decisão do responsável).
- Assinatura do ID token verificada explicitamente com `jose`, porque o openid-client não a verifica para tokens recebidos do token endpoint.

#### Dependencies

- `openid-client` 6.9.1 e `jose` 6.2.19 (apps/api).
- Imagem `quay.io/keycloak/keycloak:26.8.2` (docker-compose).

#### Database Changes

Banco `engineering_ai_hub_test` criado localmente pelo `globalSetup` (migration + seed). Migration `20261204000000_init_identity_organization_rbac` aplicada localmente; seed executado (27 permissões, 7 papéis, 3 usuários, 2 organizações, 3 projetos).

#### Validation Results

| Check | Result | Details |
|---|---|---|
| `pnpm infra:up` | PASSED | postgres e redis `healthy` |
| `pnpm db:deploy` | PASSED | 1 migration aplicada; extensão `vector` 0.8.7 |
| `pnpm db:seed` (2×) | PASSED | contagens idênticas após a segunda execução |
| `GET /health/ready` | PASSED | `database: ok`, `redis: ok` |
| `GET /api/v1/me` sem sessão | PASSED | 401 |
| Login dev (3 usuários) | PASSED | 204; cada usuário vê somente seus projetos |
| Projeto de outra organização / sem vínculo | PASSED | 404 (projeto e integrações) |
| POST sem `Origin` (CSRF) | PASSED | 403 |
| Job `demo.echo` | PASSED | `completed`, correlation ID propagado ao worker; outro usuário recebe 404 |
| Auditoria | PASSED | eventos `auth.login` e `authorization.denied` persistidos; UPDATE/DELETE bloqueados pelo trigger |
| FK composta `project_members` | PASSED | vínculo entre organizações rejeitado |

Validações iniciais executadas manualmente (curl + psql). Depois da implementação de P01-125:

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | exit 0 |
| `pnpm typecheck` | PASSED | 9/9 tasks |
| `pnpm test` | PASSED | 127/127 |
| `pnpm build` | PASSED | 6/6 tasks |
| `pnpm test:integration` | PASSED | 40/40 (API 34 — inclui 9 OIDC contra Keycloak; worker 6) |

#### Blockers

BLK-001 resolvido. BLK-002 permanece aberto (decisão do usuário).

#### Next Steps

P01-144 (revisão de segurança); TD-010 (logout no IdP); TD-011 (vínculos de identidade). Ao final da sessão, a pedido do responsável, o trabalho foi commitado (`7929e07`) e enviado ao GitHub (`origin/main`).

### Session 003 — Security Review and Phase 01 Closure

| Property | Value |
|---|---|
| Session ID | SESSION-003 |
| Date | 2026-12-05 |
| Phase | Phase 01 |
| Status | COMPLETED |
| Agent | Claude Code |

#### Objective

Fechar a Fase 01 antes da Fase 02, por decisão do responsável.

#### Completed Tasks

- P01-144: revisão de segurança, com 10 achados (5 corrigidos, 5 aceitos como débito).
- P01-130 e P01-131: validação do `AGENTS.md` e do `ARCHITECTURE.md`.
- P01-146: critérios de aceite, 16 de 16.
- P01-147: relatório de conclusão.
- ISSUE-001: SSE validado pelo proxy.

#### Decisions (responsável)

- Fechar a Fase 01 antes de iniciar a Fase 02.
- Adiar P01-030, 032, 038, 071 e 072 para a Fase 02.
- Adiar BLK-002 e P01-116 para a Fase 03.

#### Changes

- Web:
  - CSP estática e HSTS em produção (`apps/web/next.config.ts`);
  - Zod em modo jitless (`apps/web/src/lib/zod-config.ts`);
  - escape do ponto no matcher do `proxy.ts`;
  - E2E de headers e CSP (`apps/web/e2e/security-headers.spec.ts`).
- API: o log de falha da auditoria passou a registrar o evento completo (`audit.service.ts`), com teste novo (`audit.service.spec.ts`).
- Dependências: override `@nestjs/cli>minimatch` 11.0.10.
- Documentação:
  - ADR-0024;
  - `docs/security/phase-01-security-review.md`;
  - `docs/reports/phase-01-completion-report.md`;
  - ARCHITECTURE §43;
  - AGENTS.md.

#### Validation Results

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | 243 arquivos |
| `pnpm typecheck` | PASSED | 9/9 tasks |
| `pnpm test` | PASSED | 129/129 |
| `pnpm build` | PASSED | 6/6 tasks |
| `pnpm test:integration` | PASSED | 40/40 |
| Playwright (web) | PASSED | 16/16; sem violações de CSP |
| `pnpm audit` | PASSED | nenhuma vulnerabilidade |
| Fluxo OIDC pelo proxy, com CSP | PASSED | login → Keycloak → callback → `/me` 200 |
| SSE pelo proxy (`next dev` e `next start`) | PASSED | 20 eventos em 20 chunks incrementais |

#### Next Steps

Fase 02 aprovada pelo responsável (P01-148), com estas decisões:
- GitHub como primeiro provedor Git, validado com um repositório sandbox sintético.
- Markdown do repositório como primeira fonte de documentação.
- Credenciais resolvidas por variável de ambiente; o banco guarda só a referência.

O fechamento da Fase 01 foi commitado na branch `chore/phase-01-closure`, a pedido do responsável. A decisão sobre o CI (TD-002) continua pendente.

### Session 004 — Phase 02 Start: Connector Foundation

| Property | Value |
|---|---|
| Session ID | SESSION-004 |
| Date | 2026-12-05 |
| Phase | Phase 02 |
| Status | IN_PROGRESS |
| Agent | Claude Code |

#### Objective

Iniciar a Fase 02 (aprovada) com o incremento 1:
- contratos de conector;
- credenciais por referência;
- cliente HTTP seguro;
- conector GitHub somente leitura, com o Markdown do repositório como fonte de documentação.

#### Completed Tasks

- Validadas com testes: P02-001, 002, 007, 008, 009, 047, 050, 051.
- Implementadas, aguardando validação real (BLK-003): P02-003, 004, 005, 006, 012, 013, 014, 015, 016, 020.

#### Technical Decisions

ADR-0025 (ACCEPTED). A documentação oficial do GitHub REST foi consultada para:
- as versões de API;
- os endpoints contents e trees;
- os rate limits;
- os endpoints de repositórios, branches e commits.

#### Files

`packages/connectors/`, com:
- `connector.ts`, `credentials.ts`, `errors.ts`, `path-policy.ts`, `registry.ts`;
- `http/http-client.ts`;
- `github/github-connector.ts` e `github/github-schemas.ts`;
- `testing/fake-fetch.ts` (só para testes, fora do build);
- 5 arquivos `*.spec.ts`.

#### Validation Results

| Command | Result | Details |
|---|---|---|
| Vitest (`@eah/connectors`) | PASSED | 38/38 |
| `tsc --noEmit` / build | PASSED | — |
| Biome | PASSED | — |

#### Next Steps

- BLK-003: repositório sandbox e PAT do responsável.
- Incremento 2: modelo de dados (P02-048), API de gestão com auditoria fail-closed (P02-052) e sincronização no worker.

#### Increment 2 — Integration data model and connection management

- **Validadas com testes:** P02-006, 010, 011, 035, 041, 042, 048, 052.
- **Implementadas, aguardando validação real (BLK-003):** P02-004 (endpoint), 037 e 040 (a UI fica para P02-036).
- **Decisões:** ADR-0026 (ACCEPTED).
- **Migrations aplicadas (aditivas):**
  - `20261205171220_integration_repository_domain`;
  - `20261205180000_fix_credential_reference_check`. A CHECK original usava `{1,256}`, acima do limite de 255 do PostgreSQL, e rejeitava todo insert. O erro apareceu no primeiro teste de integração e foi corrigido com uma migration nova, sem editar a já aplicada.
- **Arquivos:**
  - `packages/database/prisma/schema/integration.prisma` e as relações inversas;
  - `packages/contracts/src/integration-connections.ts` (+ spec);
  - `packages/config/src/env/{api,common}.ts`: `INTEGRATION_ALLOWED_HOSTS`;
  - `apps/api/src/integrations/connections/`: `connection.repository.ts`, `connections.service.ts`, `connections.controller.ts`, `connector-factory.ts`;
  - `apps/api/src/integrations/integrations.controller.ts`: o catálogo reflete as conexões reais;
  - `apps/api/src/audit/audit.service.ts`: `toAuditEventData`;
  - `apps/api/test/integration-connections.e2e-spec.ts` e `apps/api/test/integration/connection-repository.integration.spec.ts`.
- **Validação:**

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | 270 arquivos |
| `pnpm typecheck` | PASSED | 11/11 tarefas |
| `pnpm test` | PASSED | api 75 (9 novos), contracts 30 (5 novos), config 12 (2 novos), connectors 38, web 18, worker 10 |
| `pnpm test:integration` | PASSED | api 42 (8 novos, PostgreSQL real), worker 6 |
| `pnpm build` | PASSED | 7/7 |
| E2E (Playwright) | NOT RUN | a web não mudou, e a suíte E2E usa a API mockada |

#### Increment 3 — Discovery, repository selection and synchronization

- **Validadas com testes:** P02-038 e P02-039 (API, worker, PostgreSQL e Redis reais; a UI fica para P02-036).
- **Implementadas, aguardando validação real (BLK-003):** P02-013 (descoberta persistida) e P02-017 (sincronização incremental de metadados e branches).
- **Decisões:** ADR-0027 (ACCEPTED). Pontos principais:
  - fila `integration-sync`, com job que só carrega identificadores;
  - uma execução ativa por projeto e conexão (índice parcial);
  - revalidação no worker antes de chamar o provedor;
  - checkpoint por repositório;
  - sincronização manual (TD-017).
- **Migration aplicada (aditiva):** `20261205200000_integration_sync_active_run`.
- **Arquivos:**
  - `packages/contracts/src/integration-sync.ts` (+ spec) e `jobs.ts` (fila, payload e opções do job);
  - `packages/config/src/env/worker.ts` (+ spec): `DATABASE_URL` e `INTEGRATION_ALLOWED_HOSTS`;
  - `apps/api/src/integrations/sync/`: `sync.repository.ts`, `sync.service.ts` e `sync.controller.ts`;
  - `apps/api/src/infrastructure/queue/integration-sync-queue.ts`;
  - `apps/api/src/integrations/integrations.controller.ts`: `lastSyncAt` real;
  - `apps/api/src/common/errors/app-error.ts`: `serviceUnavailable`;
  - `apps/worker/src/sync/`: `sync-store.ts`, `prisma-sync-store.ts`, `sync-processor.ts` (+ spec) e `sync-job-handler.ts`;
  - `apps/worker/src/main.ts`: segundo worker e cliente Prisma;
  - testes: `apps/api/test/integration-sync.e2e-spec.ts`, `apps/api/test/support/sync-fakes.ts`, `apps/api/test/integration/sync-repository.integration.spec.ts` e `apps/worker/test/integration/` (`global-setup.ts`, `support/test-database.ts`, `sync-store.integration.spec.ts`);
  - docs: ADR-0027, `DATA_MODEL.md` §11.6, `TESTING.md` e `.env.example`.
- **Smoke do worker real:** o `apps/worker/dist/main.js` rodou contra o banco `_test` e o Redis DB 15, com uma referência de credencial não definida.
  - As duas filas ficaram prontas.
  - A execução terminou `FAILED` (`configuration`) e a conexão ficou `ERROR` (`configuration`), sem chamada externa.
  - O nome da referência não apareceu nos logs.
- **Validação:**

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | 288 arquivos |
| `pnpm typecheck` | PASSED | 11/11 tarefas |
| `pnpm test` | PASSED | api 83 (8 novos), worker 27 (17 novos), contracts 34 (4 novos), config 15 (3 novos), connectors 38, web 18 |
| `pnpm test:integration` | PASSED | api 48 (6 novos, PostgreSQL real), worker 11 (5 novos, PostgreSQL e Redis reais) |
| `pnpm build` | PASSED | 7/7 |
| E2E (Playwright) | NOT RUN | a web não mudou, e a suíte E2E usa a API mockada |

### Session 005 — Phase 02 Increment 4: Integration Configuration UI

- **Date:** 2026-12-07
- **Phase:** 02 — Integration Engine
- **Scope:** P02-036, 040 (UI), 043, 044, 045 e 046. Sem mudanças na API, no worker, no banco ou em dependências.
- **Validadas com testes:** P02-036, 040, 043, 044, 045 e 046.
- **Decisões (sem ADR; seguem padrões existentes):**
  - O navegador só manipula o **nome** da referência de credencial (`EAH_SECRET_*`), validado com o mesmo schema do contrato; o formulário rejeita valores fora do padrão antes de chamar a API.
  - Ações de escrita ficam visíveis e indisponíveis (`aria-disabled` + tooltip com o motivo) quando falta permissão (`integration.configure`/`integration.synchronize`), a integração está desabilitada ou sem credencial. A API continua sendo a autoridade.
  - `PermissionButton` mantém o mesmo elemento com e sem motivo de indisponibilidade, para não perder o foco do teclado.
  - Erros do conector aparecem como mensagens por tipo (`authentication`, `rate_limited`…); o texto do provedor nunca chega ao navegador.
  - Execuções pendentes ou em andamento são consultadas a cada 3 s; ao terminar, conexão, repositórios e catálogo são recarregados.
  - Revogar a credencial exige confirmação em diálogo.
- **Arquivos:**
  - UI compartilhada: `apps/web/src/components/ui/{input,dialog,toaster}.tsx`, `tooltip.tsx` (`disabled`), `stores/notification-store.ts` (+ teste), `app/providers.tsx`;
  - API client: `apiSend` em `lib/api-client.ts`; hooks em `hooks/use-integration-connections.ts`;
  - integrações: `components/integrations/{integration-catalog,create-connection-dialog,connection-detail,credential-dialogs,credential-reference-hint,repository-selection,sync-runs-panel,permission-button,connection-presentation}.tsx|ts`;
  - rota: `app/(platform)/integrations/connections/[connectionId]/page.tsx`;
  - testes: `create-connection-dialog.test.tsx`, `connection-detail.test.tsx`, `src/test/{fetch-routes,integration-fixtures}.ts`, `e2e/integrations.spec.ts`, `e2e/support/mock-api.ts` (`mockProject`).
- **Validação:**

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | 308 arquivos |
| `pnpm typecheck` | PASSED | 11/11 tarefas |
| `pnpm test` | PASSED | web 30 (12 novos); demais pacotes inalterados (api 83, worker 27, contracts 34, config 15, connectors 38) |
| `pnpm build` | PASSED | 7/7; nova rota dinâmica `/integrations/connections/[connectionId]` |
| E2E (Playwright) | PASSED | 20/20 (desktop e mobile), 4 novos: criação de conexão e ação indisponível sem permissão; API simulada |
| `pnpm test:integration` | NOT RUN | sem mudança em API, worker ou banco |

- **Pendências:** revisão visual das telas novas contra a referência e auditoria WCAG AA (já pendente na seção 21); validação real com o GitHub sandbox (BLK-003).
- **Observação:** o incremento 3 continua sem commit no branch `feat/phase-02-integration-engine`, junto com este incremento.

---

### Session 006 — Phase 02 Increment 5: MCP Foundation

- **Date:** 2026-12-07
- **Phase:** 02 — Integration Engine
- **Scope:** Epic 04, P02-023…034. Incremento escolhido pelo responsável. Sem mudanças na API, no worker, no web ou no banco.
- **Validadas com testes:** P02-023 a 031, 033 e 034. **Implementada:** P02-032 (falta o adapter de persistência, TD-020).
- **Decisões:** ADR-0028.
  - SDK `@modelcontextprotocol/client` 2.4.0, da linha 2.x separada, em vez do `sdk` 1.x monolítico.
  - Somente Streamable HTTP.
  - Registry em configuração validada.
  - Pinagem de schema por hash.
  - Autorização antes de qualquer I/O.
  - Somente `READ` até existir o Human Approval Manager.
  - Auditoria de início fail-closed.
- **Achado durante os testes:** o SDK não propaga ao chamador o erro de um corpo de resposta que estoura o limite (nem em JSON, nem em SSE); a chamada só terminava no timeout da ferramenta. O fetch protegido agora sinaliza a violação, a sessão é fechada e a chamada falha em menos de 1 s com `RESULT_TOO_LARGE`.
- **Arquivos:** `packages/mcp-client/` (`package.json`, `tsconfig*.json`, `vitest.config.ts`, `src/{audit,client-manager,contracts,errors,gateway,guarded-fetch,json-schema,registry,result-sanitizer,tool-authorization,tool-discovery,tool-executor,index}.ts`, specs e `src/testing/{mock-mcp-server,fixtures}.ts`), `docs/adr/0028-mcp-foundation.md`, `docs/adr/README.md`, `pnpm-lock.yaml`.
- **Validação:**

| Command | Result | Details |
|---|---|---|
| `pnpm lint` | PASSED | 334 arquivos |
| `pnpm typecheck` | PASSED | 12/12 tarefas |
| `pnpm test` | PASSED | 307 testes; mcp-client 80 (novos), demais inalterados |
| `pnpm build` | PASSED | 8/8; import do `dist` verificado com Node |
| `pnpm audit --prod` | PASSED | sem vulnerabilidades conhecidas |
| `pnpm test:integration` / E2E | NOT RUN | sem mudança em API, worker, web ou banco |

- **Pendências:**
  - TD-019: persistência e UI de aprovação do registry.
  - TD-020: adapter de auditoria.
  - Validação contra um servidor MCP corporativo homologado (Fase 08).
  - Human Approval Manager, antes de qualquer ferramenta de escrita.

---

### Session 007 — P02-049: Real GitHub Validation (BLK-003)

- **Date:** 2026-12-07
- **Phase:** 02 — Integration Engine
- **Ambiente:**
  - Repositório sintético `saulo1212/eah-sandbox`, com `README.md`, um commit e a branch `main`.
  - PAT fine-grained somente leitura em `EAH_SECRET_GITHUB_SANDBOX`.
  - API nova na porta 4100 e worker novo.
  - PostgreSQL e Redis do compose.
- **Escopo do token:**
  - Primeira tentativa: o token alcançava 57 repositórios, inclusive privados com código real. A validação foi interrompida antes de qualquer conexão ou sincronização.
  - Segunda tentativa: o token novo alcança 0 privados e 19 públicos. Tokens fine-grained sempre leem repositórios públicos; o uso é restringido pela seleção.
  - A primeira tentativa expôs nesta sessão os nomes de arquivos e o tamanho do README de um repositório privado. O conteúdo não foi impresso.
- **Conector direto:**
  - validação e health check;
  - listagem de repositórios;
  - repositório, branches, commits, árvore, documentos e leitura de `README.md`;
  - `.env` recusado pela política de conteúdo sem chamada ao provedor;
  - caminho inexistente e repositório fora do escopo retornam `not_found`.
- **Fluxo completo (API → fila → worker → PostgreSQL):**

| Passo | Resultado |
|---|---|
| Login de desenvolvimento | 204 |
| Criar conexão | 201 `DISCONNECTED` |
| Testar conexão | 200 `CONNECTED` (`saulo1212`) |
| Descoberta | 202, depois `COMPLETED`: 19 processados, 0 falhas, 0 privados |
| Seleção do sandbox | 200 |
| Sincronização incremental | `COMPLETED`: 1 processado; HEAD `main` 9f98bc8 persistido |
| Segunda sincronização incremental | `COMPLETED`, idempotente |
| Auditoria | `integration.connection.create`, `integration.connection.test`, `integration.repositories.select` e 3× `integration.sync.request` em `audit_events` |
| Vazamento do token | 0 ocorrências nos logs da API e do worker e no `pg_dump --data-only` |

- **Achado e correção:** o GitHub responde 409 ("Git Repository is empty") ao listar commits de um repositório vazio.
  - `listCommits` passou a retornar uma lista vazia nesse caso.
  - `listTree` e `listDocuments` passaram a retornar `not_found` ("Repository has no commits yet").
  - +1 teste (`packages/connectors/src/github/github-connector.{ts,spec.ts}`).
  - A sincronização do worker já tratava repositório vazio (lista de branches vazia).
- **Não coberto pelo conteúdo atual do sandbox:**
  - Markdown em `docs/`, verificado por testes com API simulada.
  - Uma segunda branch.
  - Um `.env` versionado no repositório: a recusa é anterior a qualquer chamada, então não depende do arquivo existir.
- **Dados criados no banco local:** conexão `GitHub sandbox (P02-049)` e o repositório selecionado no projeto `portal-interno`. Foram mantidos para inspeção pela UI.

---

## 34. Session Update Template

Ao finalizar cada sessão, adicionar um registro seguindo este formato.

### Session XXX — Session Title

| Property | Value |
|---|---|
| Session ID | SESSION-XXX |
| Date | YYYY-MM-DD |
| Phase | Phase XX |
| Status | IN_PROGRESS / COMPLETED / BLOCKED |
| Agent | Claude Code |

#### Objective

Descrever o objetivo da sessão.

#### Completed Tasks

- Task ID — Description.

#### Implemented Features

Descrever funcionalidades efetivamente implementadas.

#### Files Created

Registrar caminhos reais dos arquivos criados.

#### Files Modified

Registrar caminhos reais dos arquivos modificados.

#### Architecture Decisions

Registrar decisões tomadas e ADRs relacionados.

#### Dependencies

Registrar dependências relevantes adicionadas ou alteradas.

#### Database Changes

Registrar migrations e alterações de schema.

#### Validation Results

| Command | Result | Details |
|---|---|---|
| pnpm lint | Pending | — |
| pnpm typecheck | Pending | — |
| pnpm test | Pending | — |
| pnpm build | Pending | — |

#### Security Considerations

Registrar controles implementados, riscos e limitações.

#### Known Issues

Registrar problemas encontrados.

#### Blockers

Registrar bloqueios existentes.

#### Technical Debt

Registrar débitos técnicos identificados.

#### Pending Tasks

Registrar tarefas não concluídas.

#### Next Steps

Descrever a próxima ação recomendada.

---

## 35. Task Completion Template

Utilizar este formato para tarefas relevantes.

| Property | Value |
|---|---|
| Task ID | PXX-XXX |
| Title | Task title |
| Phase | XX |
| Status | COMPLETED |
| Completed At | YYYY-MM-DD |
| Related ADR | Optional |

### Implementation

Descrição objetiva da implementação.

### Acceptance Criteria

- [ ] Criterion 1.
- [ ] Criterion 2.
- [ ] Criterion 3.

### Validation Evidence

- Tests executed.
- Commands executed.
- Results.
- Relevant files.

### Limitations

Registrar limitações existentes.

Somente utilizar status COMPLETED quando os critérios aplicáveis estiverem efetivamente atendidos.

---

## 36. Phase Completion Template

### Phase XX — Phase Name

| Property | Value |
|---|---|
| Status | COMPLETED |
| Started At | YYYY-MM-DD |
| Completed At | YYYY-MM-DD |
| Total Tasks | Verified count |
| Completed Tasks | Verified count |
| Blocked Tasks | Verified count |
| Approval Status | Pending |

### Delivered Features

Registrar funcionalidades entregues.

### Architecture Changes

Registrar alterações arquiteturais.

### Validation Results

- Lint.
- Typecheck.
- Unit tests.
- Integration tests.
- E2E tests.
- Build.
- Security review.

### Acceptance Criteria

Registrar critérios atendidos e evidências.

### Known Limitations

Registrar limitações existentes.

### Remaining Technical Debt

Registrar débitos técnicos.

### Next Phase

Identificar a próxima fase.

### Approval

A próxima fase somente poderá ser iniciada após autorização explícita.

---

## 37. Definition of Done

Uma tarefa somente deverá ser marcada como COMPLETED quando:

- [ ] Authorized scope implemented.
- [ ] Acceptance criteria satisfied.
- [ ] Code reviewed.
- [ ] Relevant tests implemented.
- [ ] Relevant tests executed.
- [ ] Lint validated.
- [ ] Typecheck validated.
- [ ] Build validated when applicable.
- [ ] Security requirements satisfied.
- [ ] Documentation updated.
- [ ] Implementation status updated.
- [ ] Known limitations documented.

Quando uma validação não for aplicável, registrar a justificativa.

Não marcar tarefas como concluídas com base apenas em código gerado.

---

## 38. Claude Code Session Initialization Protocol

Ao iniciar uma nova sessão, o Claude Code deverá:

1. Ler o `CLAUDE.md`.
2. Consultar o `PROJECT_SPEC.md`.
3. Ler o `docs/IMPLEMENTATION_STATUS.md`.
4. Identificar a fase atual.
5. Identificar o sprint atual.
6. Identificar a tarefa em andamento.
7. Consultar o `docs/ROADMAP.md`.
8. Inspecionar o estado do Git.
9. Verificar alterações locais.
10. Verificar arquivos relevantes.
11. Identificar bloqueios.
12. Consultar documentos relacionados.
13. Confirmar o escopo autorizado.
14. Continuar a implementação.

Não reiniciar o projeto desnecessariamente.

Não confiar exclusivamente neste documento quando houver divergência com o código real.

---

## 39. Claude Code Session Completion Protocol

Antes de finalizar uma sessão, o Claude Code deverá:

1. Revisar as alterações realizadas.
2. Executar as validações aplicáveis.
3. Registrar os resultados reais.
4. Atualizar o checklist da fase.
5. Atualizar o progresso.
6. Atualizar a tarefa atual.
7. Atualizar o sprint.
8. Registrar decisões arquiteturais.
9. Registrar dependências.
10. Registrar migrations.
11. Registrar problemas.
12. Registrar bloqueios.
13. Registrar débitos técnicos.
14. Atualizar a documentação relacionada.
15. Adicionar um registro ao Session History.
16. Definir os próximos passos.

Não realizar commits ou pushes sem autorização.

Não avançar automaticamente para outra fase.

---

## 40. Document Maintenance Rules

Este documento deverá permanecer objetivo, atualizado e verificável.

### Mandatory Rules

- Atualizar informações após mudanças relevantes.
- Preservar identificadores das tarefas.
- Registrar somente informações verificadas.
- Diferenciar planejamento de implementação.
- Diferenciar implementação de validação.
- Não inventar resultados.
- Não registrar credenciais.
- Não registrar tokens.
- Não registrar dados pessoais sensíveis.
- Não registrar código proprietário desnecessariamente.
- Não duplicar documentação arquitetural.
- Não transformar este documento em um histórico integral de conversas.

### Context Optimization

Quando o histórico de sessões se tornar excessivamente grande, arquivar registros antigos em:

`docs/history/`

Estrutura sugerida:

- `docs/history/PHASE_01_HISTORY.md`
- `docs/history/PHASE_02_HISTORY.md`
- `docs/history/PHASE_03_HISTORY.md`

Manter neste documento:

- Estado atual.
- Fase atual.
- Tarefa atual.
- Progresso.
- Bloqueios ativos.
- Decisões relevantes.
- Validações recentes.
- Próximos passos.

Preservar a rastreabilidade dos registros arquivados.

---

## 41. Related Documents

- `PROJECT_SPEC.md`
- `CLAUDE.md`
- `AGENTS.md`
- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/SECURITY.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/AI_AGENTS.md`
- `docs/RAG_PIPELINE.md`
- `docs/MCP_ARCHITECTURE.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`

---

## 42. Final Directive

Este documento é a memória operacional persistente do Engineering AI Hub.

Toda sessão de desenvolvimento deverá iniciar com a recuperação do contexto necessário e finalizar com a atualização do estado da implementação.

O código existente, os requisitos oficiais e os resultados reais das validações deverão permanecer como evidências primárias do progresso.

Never lose project context.

Never invent implementation progress.

Never mark unverified work as completed.

Continue from the last verified state.
