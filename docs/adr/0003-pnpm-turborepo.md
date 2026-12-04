# ADR-0003 — pnpm workspaces e Turborepo

- **Status:** ACCEPTED (2026-12-04)

## Context
Stack obrigatória: pnpm, Turborepo e Biome.

## Decision
- pnpm 12 (`packageManager` fixado). Scripts de instalação ficam bloqueados por padrão; a allowlist em `pnpm-workspace.yaml` (`allowBuilds`) permite somente `prisma`, `@prisma/engines` e `esbuild` e **nega** `@scarf/scarf` (telemetria) e `msgpackr-extract` (binário nativo opcional).
- Turborepo orquestra `build`, `typecheck`, `test`, `test:e2e` e `dev`, com `dependsOn: ["^build"]`.
- Pacotes internos compilam para `dist/` (ESM + `.d.ts`) e as aplicações consomem os artefatos.
- Biome é a única ferramenta de lint e formatação.

## Alternatives
- npm/yarn workspaces e Nx: fora da stack aprovada.
- Pacotes "just-in-time" (TS cru): rejeitado, porque o NestJS roda `node dist/` e não transpila dependências.

## Consequences
É necessário rodar `pnpm build` antes de executar as apps fora do `turbo dev`. A telemetria anônima do Turborepo vem ativada; recomenda-se `TURBO_TELEMETRY_DISABLED=1`.
