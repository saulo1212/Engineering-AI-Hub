# Engineering AI Hub

Plataforma interna de inteligência artificial aplicada à engenharia de software. Conecta agentes especializados (Project Knowledge, Onboarding, Planning, Impact Analyzer e DevOps) ao contexto técnico dos projetos.

> **Estado atual:** Fase 01 — Foundation and UI concluída; Fase 02 — Integration Engine aprovada ([relatório](docs/reports/phase-01-completion-report.md)). Nenhum agente de IA está funcional ainda; o modo demonstração exibe dados e respostas **simulados e explicitamente rotulados**. Detalhes em [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md).

## Documentação

| Documento | Conteúdo |
|---|---|
| [`PROJECT_SPEC.md`](PROJECT_SPEC.md) | Especificação oficial |
| [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md) | Instruções para agentes de desenvolvimento |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Fases e critérios de aceite |
| [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) | Estado da implementação |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arquitetura |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Segurança e governança |
| [`docs/adr/`](docs/adr/README.md) | Decisões arquiteturais |

## Stack (Fase 01)

| Camada | Tecnologia |
|---|---|
| Monorepo | pnpm 12 workspaces + Turborepo 2 + Biome 2 |
| Linguagem | TypeScript 6 (strict) — ESM |
| Web | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4, componentes no padrão shadcn/ui (Radix), Lucide, TanStack Query, Zustand, React Hook Form + Zod, React Markdown, Mermaid |
| API | NestJS 12 (Express), Pino (`nestjs-pino`), Swagger, Throttler, Helmet |
| Worker | Node.js + BullMQ 6 |
| Dados | PostgreSQL 17 + pgvector, Prisma 7 (driver adapter `pg`), Redis 8 |
| Testes | Vitest 4 (todas as aplicações), Testing Library, Supertest, Playwright |

As versões estão fixadas nos `package.json` e justificadas em [`docs/adr/0016-dependency-baseline.md`](docs/adr/0016-dependency-baseline.md).

## Estrutura

```text
apps/
  web/        Next.js — interface (porta 3000); /api/v1/* é encaminhado à API
  api/        NestJS — API REST/SSE (porta 4000), health em /health/live e /health/ready
  worker/     BullMQ — processamento assíncrono
packages/
  config/     presets TypeScript e validação de ambiente (Zod)
  connectors/ conectores de integração somente leitura (GitHub), credenciais por referência, HTTP seguro
  contracts/  contratos compartilhados (schemas Zod: API, SSE, jobs, RBAC)
  database/   schema Prisma multi-arquivo, migrations, seed sintético
docs/         documentação técnica e ADRs
```

Os demais pacotes previstos (`ai-core`, `agents`, `knowledge-engine`, `mcp-client`, `observability`, `security`, `ui`) serão criados nas fases em que se tornarem necessários.

## Pré-requisitos

- Node.js **≥ 22.18** (`.nvmrc`)
- pnpm **12** (`corepack enable` ou instalação manual)
- Docker com Docker Compose (PostgreSQL e Redis locais)

## Primeira execução

```bash
pnpm install                  # dependências (scripts de build permitidos em pnpm-workspace.yaml)
cp .env.example .env          # valores locais; nunca commitar .env
pnpm infra:up                 # PostgreSQL + pgvector e Redis (docker compose)
pnpm build                    # compila pacotes compartilhados e aplicações
pnpm db:deploy                # aplica migrations
pnpm db:seed                  # dados sintéticos (usuários, organizações, projetos, RBAC)
pnpm dev                      # web, api e worker em modo desenvolvimento
```

Acesse <http://localhost:3000>. A tela de login lista os usuários sintéticos do seed:

| Usuário | Acesso |
|---|---|
| `admin@demo.example.com` | Organization Admin — todos os projetos da organização demonstração |
| `dev@demo.example.com` | Developer apenas no projeto **Sites Diag** |
| `outsider@other.example.com` | Viewer em outra organização (valida isolamento) |

Swagger (com `SWAGGER_ENABLED=true`): <http://127.0.0.1:4000/api/docs>.

### Modo demonstração

Com `DEMO_MODE=true`, a API devolve dados simulados com `mode: "demo"` e a interface exibe um banner global e selos “Demonstração” / “Simulada”. Integrações simuladas **nunca** aparecem como conectadas. O modo é bloqueado quando `NODE_ENV=production`.

### Autenticação

`AUTH_MODE=dev` habilita o login de desenvolvimento, sem senha e restrito a usuários sintéticos. A configuração recusa esse modo em produção. A sessão é um token opaco em cookie HttpOnly (SameSite=Lax), e o Redis guarda somente o hash do token.

### Login OIDC local (Keycloak)

`AUTH_MODE=oidc` usa OpenID Connect (Authorization Code + PKCE) contra o Keycloak do `docker-compose.yml` (ADR-0023).

1. `pnpm infra:up` sobe o Keycloak em `http://localhost:8080` e importa o realm sintético `engineering-ai-hub`. A primeira subida leva cerca de 30 s.
2. Defina `AUTH_MODE=oidc` no `.env` (as variáveis `OIDC_*` e `KC_*` estão no `.env.example`) e reinicie a API.
3. Em `http://localhost:3000/login`, use **Entrar com SSO corporativo** e entre com `admin`, `dev` ou `outsider`. A senha é `KC_DEV_USERS_PASSWORD`.

Só entram identidades vinculadas antes a um usuário (`issuer + subject`, criadas pelo seed). O usuário `unlinked` existe no Keycloak de propósito e é sempre negado. O logout encerra a sessão local, mas não a sessão SSO do Keycloak (TD-010).

## Comandos

| Comando | Descrição |
|---|---|
| `pnpm dev` | Executa web, api e worker em modo watch |
| `pnpm lint` / `pnpm lint:fix` | Biome (lint + formatação) |
| `pnpm typecheck` | TypeScript em todos os workspaces |
| `pnpm test` | Testes unitários e HTTP (Vitest), sem dependências externas |
| `pnpm test:integration` | Integração com PostgreSQL/Redis/Keycloak reais (requer `pnpm infra:up`; usa o banco `<db>_test` e o Redis DB 15 — ADR-0022) |
| `pnpm test:e2e` | Playwright (web) — requer `pnpm build` e `pnpm --filter @eah/web exec playwright install chromium` |
| `pnpm build` | Build de produção |
| `pnpm db:migrate` | Cria/aplica migrations em desenvolvimento (Prisma) |
| `pnpm db:deploy` / `pnpm db:seed` | Aplica migrations / popula dados sintéticos |
| `pnpm infra:up` / `pnpm infra:down` | Sobe/derruba a infraestrutura local |

## Endpoints iniciais

```text
GET  /health/live                               liveness (público)
GET  /health/ready                              readiness: PostgreSQL + Redis (público)
GET  /api/v1/system/info                        flags públicas (modo demo, modo de auth)
GET  /api/v1/auth/dev/users                     usuários sintéticos (AUTH_MODE=dev)
POST /api/v1/auth/dev/login                     cria sessão (AUTH_MODE=dev)
GET  /api/v1/auth/oidc/login                    redireciona ao provedor OIDC (AUTH_MODE=oidc)
GET  /api/v1/auth/oidc/callback                 valida o retorno e cria a sessão (AUTH_MODE=oidc)
POST /api/v1/auth/logout                        revoga a sessão
GET  /api/v1/me                                 usuário atual e permissões organizacionais
GET  /api/v1/organizations                      organizações do usuário
GET  /api/v1/projects                           projetos acessíveis
GET  /api/v1/projects/:projectId                projeto (404 se inexistente ou sem acesso)
GET  /api/v1/projects/:projectId/integrations   catálogo de integrações do projeto
GET  /api/v1/projects/:projectId/knowledge/summary  resumo do contexto indexado
GET  /api/v1/agents                             catálogo de agentes
POST /api/v1/demo/chat                          resposta roteirizada via SSE (DEMO_MODE)
POST /api/v1/jobs/demo | GET /api/v1/jobs/demo/:jobId  job de demonstração (DEMO_MODE)
```

Requisições que alteram estado (POST, PUT, PATCH, DELETE) precisam enviar um `Origin` presente em `WEB_ORIGINS` (proteção CSRF).

## Segurança

- Nunca commitar `.env`, chaves ou credenciais (`.gitignore` cobre os padrões comuns).
- Use somente dados sintéticos em desenvolvimento.
- Não conecte ambientes corporativos sem autorização formal (ver `docs/SECURITY.md`).
