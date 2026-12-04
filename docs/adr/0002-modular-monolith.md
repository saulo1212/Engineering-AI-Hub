# ADR-0002 — Monólito modular com worker separado

- **Status:** ACCEPTED (2026-12-04)

## Context
CLAUDE.md §5 e PROJECT_SPEC.md §5 exigem "Modular Monolith First" e proíbem microsserviços prematuros.

## Decision
Três deployables: `apps/web` (Next.js), `apps/api` (NestJS, módulos por domínio) e `apps/worker` (BullMQ). Pacotes compartilhados são criados somente quando há mais de um consumidor ou uma fronteira clara. Na Fase 01 existem `config`, `contracts` e `database`.

## Alternatives
- Microsserviços por agente: rejeitado (complexidade operacional prematura).
- Processar jobs dentro da API: rejeitado, porque ingestão e indexação (Fases 02–03) exigem isolamento de carga.

## Consequences
Fronteiras de módulo devem ser respeitadas por convenção e revisão. Os pacotes `ui`, `security`, `observability` e os de IA ainda não existem e serão criados nas fases correspondentes.
