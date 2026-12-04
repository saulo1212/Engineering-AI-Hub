# ADR-0005 — PostgreSQL + pgvector com Prisma 7

- **Status:** ACCEPTED (2026-12-04)

## Context
O banco obrigatório é PostgreSQL com pgvector e acesso via Prisma. O dist-tag `latest` do Prisma aponta para `8.0.0-rc.40` (release candidate).

## Decision
- **Prisma 7.10.1** (estável), com generator `prisma-client` (ESM, saída em `src/generated`), driver adapter `@prisma/adapter-pg` e `prisma.config.ts`.
- Schema multi-arquivo por domínio (`prisma/schema/*.prisma`), seguindo DATA_MODEL.md §37.
- A migration inicial é gerada com `prisma migrate diff` e complementada manualmente com: `CREATE EXTENSION vector`, um índice único parcial para códigos de roles de sistema e um trigger que torna `audit_events` append-only.
- Integridade multi-tenant no banco: `project_members` tem FKs compostas para `projects(organization_id, id)` e `organization_members(organization_id, user_id)`. Assim, um vínculo a projeto só existe com membership na mesma organização.
- Imagem local: `pgvector/pgvector:0.8.7-pg17-trixie`.

## Alternatives
- Prisma 8 RC: rejeitado (não é estável).
- Row-Level Security: será avaliado (SECURITY.md §9). Nesta fase o isolamento é aplicado na camada de aplicação e reforçado por FKs.

## Consequences
O seed roda com type stripping nativo do Node e importa o `dist/` do pacote, por isso exige `pnpm build`. A migration ainda **não foi aplicada em um banco real** nesta sessão (ver BLK-001).
