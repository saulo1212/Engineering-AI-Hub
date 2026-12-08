# Architecture Decision Records

Formato: Title, Status, Context, Decision, Alternatives, Consequences (CLAUDE.md §24).

| ADR | Decisão | Status |
|---|---|---|
| [0001](0001-typescript-primary-language.md) | TypeScript como linguagem principal | ACCEPTED |
| [0002](0002-modular-monolith.md) | Monólito modular + worker separado | ACCEPTED |
| [0003](0003-pnpm-turborepo.md) | pnpm workspaces e Turborepo | ACCEPTED |
| [0004](0004-nextjs-nestjs.md) | Next.js (web) e NestJS (API), ambos ESM | ACCEPTED |
| [0005](0005-postgresql-pgvector-prisma.md) | PostgreSQL + pgvector com Prisma 7 | ACCEPTED |
| [0006](0006-redis-bullmq.md) | Redis e BullMQ | ACCEPTED |
| 0007–0014 | Hybrid Retrieval, MCP, LLM Abstraction, LangGraph, SSE, OpenObserve, Langfuse, Read-only Integrations | PROPOSED (fases futuras) |
| [0015](0015-resource-level-authorization.md) | Autorização por recurso e isolamento por organização/projeto | ACCEPTED |
| [0016](0016-dependency-baseline.md) | Baseline de versões das dependências | ACCEPTED |
| [0017](0017-vitest-test-runner.md) | Vitest como runner também no backend | ACCEPTED |
| [0018](0018-development-auth-server-sessions.md) | Autenticação de desenvolvimento e sessões server-side | ACCEPTED |
| [0019](0019-same-origin-api-proxy.md) | Proxy same-origin `/api/v1` via Next.js | ACCEPTED |
| [0020](0020-zod-shared-contracts.md) | Contratos compartilhados em Zod | ACCEPTED |
| [0021](0021-demonstration-mode.md) | Modo demonstração explícito | ACCEPTED |
| [0022](0022-integration-tests-local-infrastructure.md) | Testes de integração contra a infraestrutura local | ACCEPTED |
| [0023](0023-oidc-authentication.md) | Autenticação OIDC (Authorization Code + PKCE) com Keycloak local | ACCEPTED |
| [0024](0024-audit-failure-policy.md) | Política de falha da trilha de auditoria (fail-open na Fase 01; fail-closed para escritas privilegiadas) | ACCEPTED |
| [0025](0025-connector-foundation.md) | Fundação dos conectores: contrato, credenciais por referência, HTTP seguro, GitHub primeiro | ACCEPTED |
| [0026](0026-integration-connection-management.md) | Gestão de conexões de integração por projeto e auditoria fail-closed na mesma transação | ACCEPTED |
| [0027](0027-integration-discovery-and-synchronization.md) | Descoberta, seleção de repositórios e sincronização incremental no worker (fila `integration-sync`) | ACCEPTED |
| [0028](0028-mcp-foundation.md) | Fundação MCP: gateway governado, registry homologado, somente Streamable HTTP | ACCEPTED |
