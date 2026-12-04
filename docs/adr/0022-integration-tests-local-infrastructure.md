# ADR-0022 — Testes de integração contra a infraestrutura local do Docker Compose

- **Status:** ACCEPTED (2026-12-04). Aprovada pelo responsável do projeto. Substitui a previsão de Testcontainers do `docs/TESTING.md` §13.

## Context
P01-125 exige testes de integração com PostgreSQL e Redis reais. O `docs/TESTING.md` prevê Testcontainers. O ambiente local já sobe PostgreSQL (pgvector) e Redis pelo `docker-compose.yml`, com as mesmas imagens fixadas da aplicação. Além disso, o `CLAUDE.md` proíbe resets e exclusões de dados sem autorização.

## Decision
- A suíte é separada de `pnpm test` e roda com `pnpm test:integration`. Os arquivos seguem o padrão `test/integration/**/*.integration.spec.ts` (API e worker).
- **PostgreSQL:** usa um banco dedicado cujo nome precisa terminar em `_test`. O padrão é `<banco do DATABASE_URL>_test`, e `TEST_DATABASE_URL` sobrescreve. O `globalSetup` cria o banco quando ele não existe, roda `prisma migrate deploy` e executa o seed sintético, que é idempotente.
- **Redis:** usa um banco lógico entre 1 e 15. O padrão é 15, e `TEST_REDIS_URL` sobrescreve. O teste do worker usa uma fila de nome único por execução e só remove essa fila.
- **Sem operações destrutivas:** nada é dropado, truncado ou resetado. Cada teste cria os próprios registros com sufixo único.
- **Guards:** a suíte recusa qualquer banco cujo nome não termine em `_test`, o Redis DB 0 e `NODE_ENV=production`.

## Alternatives
- **Testcontainers (`docs/TESTING.md`):** cada execução teria contêineres efêmeros e isolamento total, o que é melhor para CI. O custo seria duas ou três dependências novas, mais tempo por execução (subida de contêineres) e imagens duplicadas em relação ao Compose. O `globalSetup` já aceita URLs injetadas (`TEST_DATABASE_URL` e `TEST_REDIS_URL`), então migrar depois afeta somente esse arquivo.
- **Banco de desenvolvimento com TRUNCATE entre testes:** rejeitado, porque destrói dados locais e o TRUNCATE contorna o trigger append-only de `audit_events`.

## Consequences
- Pré-requisito: `pnpm infra:up` antes de `pnpm test:integration`.
- O banco `_test` acumula registros de testes ao longo do tempo. São somente dados sintéticos e não afetam as asserções, que filtram por IDs e correlation IDs únicos.
- No CI, os mesmos serviços podem rodar como service containers. Se a decisão for Testcontainers, este ADR passa a SUPERSEDED.
