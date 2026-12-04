# ADR-0016 — Baseline de versões das dependências

- **Status:** ACCEPTED (2026-12-04)

## Context
CLAUDE.md §4 exige versões estáveis e compatíveis. Várias bibliotecas tiveram major recente; as versões foram verificadas no registry npm e nos templates oficiais (`create-next-app@16.5.0`, `@nestjs/cli@12.0.15`) em 2026-12-04.

## Decision
| Pacote | Versão | Observação |
|---|---|---|
| Node.js | ≥ 22.18 | type stripping nativo usado no seed |
| pnpm | 12.16.1 | |
| TypeScript | 6.0.3 | o template do NestJS 12 usa ^6. TS 7.0 (compilador nativo) foi descartado por compatibilidade das ferramentas |
| Next.js / React | 16.5.0 / 19.3.1 | |
| Tailwind CSS | 4.3.5 | loader `@tailwindcss/turbopack`, conforme o template oficial |
| NestJS | 12.6.3 | |
| Prisma | 7.10.1 | `latest` é 8.0 RC (ver ADR-0005) |
| Zod | 4.6.7 | |
| BullMQ / ioredis | 6.7.12 / 6.1.1 | |
| Vitest / Vite | 4.1.12 / 8.4.1 | alinhados ao template do NestJS 12 (Vitest 5 não adotado ainda) |
| Playwright | 1.65.2 | |
| @testing-library/jest-dom | 7.0.1 | a 8.0.0 exige vitest ≥ 5 como peer; a 7.0.1 aceita vitest 4 |
| Biome | 2.6.10 | |

Versões fixadas sem `^`. O lockfile é versionado.

**Override de segurança:** `pnpm-workspace.yaml` força `@prisma/config>effect` → `3.22.6`. O Prisma 7.10.1 fixa `effect@3.20.0`, afetado por GHSA-7589-6fvf-x4pw (ReDoS, high). A correção é da mesma major. Remover o override quando o Prisma publicar um pin corrigido. Após o override, `pnpm audit` → "No known vulnerabilities found"; `prisma validate` e `prisma generate` funcionam.

## Alternatives
- Ranges `^`: rejeitados, para preservar a reprodutibilidade.

## Consequences
As atualizações passam a ser explícitas, registradas no IMPLEMENTATION_STATUS (Dependency Change Log).
