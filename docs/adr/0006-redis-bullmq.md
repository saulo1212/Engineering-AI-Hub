# ADR-0006 — Redis e BullMQ

- **Status:** ACCEPTED (2026-12-04)

## Context
São necessários sessões, filas e, futuramente, cache isolado por permissão.

## Decision
- Redis 8 (`redis:8.4.8`) com AOF e `maxmemory-policy noeviction`, exigido pelo BullMQ.
- BullMQ 6: a fila `system` é produzida pela API e consumida pelo worker. Política padrão: 3 tentativas com backoff exponencial e retenção limitada de jobs concluídos e falhos.
- Todo job carrega `correlationId` e `requestedByUserId`, e o payload é validado com Zod no worker. Payload inválido gera `UnrecoverableError`, sem retry.
- Redis não é fonte de verdade para dados de domínio.

## Alternatives
- pg-boss (fila no PostgreSQL): reduziria a infraestrutura, mas o BullMQ é parte da stack aprovada.

## Consequences
O worker precisa de `maxRetriesPerRequest: null` na conexão. O shutdown gracioso aguarda os jobs ativos até `WORKER_SHUTDOWN_TIMEOUT_MS`.
