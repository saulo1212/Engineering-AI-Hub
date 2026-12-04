# ADR-0020 — Contratos compartilhados em Zod

- **Status:** ACCEPTED (2026-12-04)

## Context
É preciso validar entradas externas em runtime, documentar no Swagger e compartilhar tipos entre web, API e worker sem duplicação.

## Decision
`@eah/contracts` define schemas Zod 4 para respostas da API, envelope de erro, eventos SSE, payloads de jobs, catálogo de agentes e integrações e RBAC. A API valida entradas com `ZodValidationPipe` e gera schemas OpenAPI via `z.toJSONSchema`. O web valida **respostas** da API antes de usá-las. O ambiente é validado por `@eah/config`.

## Alternatives
- class-validator/class-transformer (padrão do NestJS): duplicaria contratos e não serviria ao frontend.

## Consequences
O Swagger reflete os schemas Zod (OpenAPI 3.0). O pacote de contratos não pode depender de infraestrutura.
