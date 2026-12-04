# ADR-0017 — Vitest como runner de testes também no backend

- **Status:** ACCEPTED (2026-12-04)

## Context
A stack lista "Vitest ou Jest conforme a aplicação". O NestJS 12 é ESM e seu template oficial usa Vitest. Jest com ESM nativo e decorators exige configuração experimental.

## Decision
Vitest 4 em todos os workspaces, com jsdom e Testing Library no web. O Playwright cobre E2E. Os testes HTTP da API (`test/*.e2e-spec.ts`) sobem o `AppModule` real com adaptadores em memória e rodam em `pnpm test`, sem infraestrutura.

## Alternatives
- Jest + ts-jest com ESM: mais frágil, divergente do template oficial.

## Consequences
Jest não é usado. Os testes de integração com PostgreSQL/Redis reais rodam em uma suíte separada (`pnpm test:integration`), também em Vitest (ADR-0022).
