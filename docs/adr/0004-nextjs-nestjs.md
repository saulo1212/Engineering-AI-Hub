# ADR-0004 — Next.js (web) e NestJS (API), ESM

- **Status:** ACCEPTED (2026-12-04)

## Context
A stack exige Next.js com App Router e NestJS. As versões estáveis atuais são Next.js 16.5 e NestJS 12.6. O template oficial do NestJS 12 é ESM (`"type": "module"`, `module: nodenext`) e usa Vitest.

## Decision
- **Web:** Next.js 16 (Turbopack, App Router, `proxy.ts` para proteção otimista de rotas). O estado de servidor fica no cliente via TanStack Query, para respeitar a validação de contratos e o tratamento de 401.
- **API:** NestJS 12 sobre Express, ESM com imports `.js`, prefixo `/api` e versionamento URI (`/api/v1`). Health probes ficam sem prefixo: `/health/live` e `/health/ready` (ROADMAP §14).
- O pacote `@nestjs/observe`, incluído por padrão no template, **não foi adotado**: é telemetria SaaS externa não homologada. A observabilidade segue OpenTelemetry, OpenObserve e Langfuse (fases futuras).

## Alternatives
- Fastify no NestJS: possível no futuro. Express foi mantido por compatibilidade com o ecossistema (helmet, cookie-parser).

## Consequences
Todos os imports relativos no backend precisam da extensão `.js`. Server Components buscam dados no cliente nesta fase. Isso pode ser revisto quando houver dados que se beneficiem de renderização no servidor.
