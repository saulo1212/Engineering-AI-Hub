# ADR-0024 — Política de falha da trilha de auditoria

- **Status:** ACCEPTED (2026-12-05), na revisão de segurança da Fase 01 (P01-144). Pode ser revista pelo responsável do projeto.

## Context
O `PrismaAuditSink` grava na tabela append-only `AuditEvent`. Quando a gravação falha, o erro vai para o log e a operação do usuário segue (fail-open). Esse comportamento ficou marcado como pendência (ISSUE-002, TD-005) para ser decidido na revisão de segurança.

Na Fase 01, os eventos auditados são:
- login, com sucesso ou negado (dev e OIDC);
- logout;
- acesso a projeto negado.

O `SECURITY.md` §33 exige rastreabilidade e armazenamento append-oriented. Ele não define o comportamento quando o próprio armazenamento falha.

## Decision
- **Eventos da Fase 01:** continuam **fail-open**.
  - Os eventos de autenticação e de negação são registrados depois que a decisão de segurança já foi tomada. Falhar a requisição não protege nada.
  - Uma queda do banco transformaria uma negação (403) em erro 500 e impediria logins e logouts.
  - O logout precisa funcionar mesmo com o banco fora do ar, porque a revogação da sessão acontece no Redis.
- **Fallback:** quando a gravação falha, o log estruturado de erro recebe o `AuditEntry` **completo**, com o `correlationId`, e não só a ação. Pelo contrato, o `AuditEntry` só tem campos não sensíveis. Com isso, o evento pode ser reconstruído a partir do log.
- **Operações privilegiadas de escrita**, a partir da Fase 02, serão **fail-closed**: se o evento não for gravado, a operação não é efetivada. Isso vale para:
  - criação e alteração de integrações;
  - rotação de credenciais;
  - aprovações;
  - mudanças de permissões;
  - exportação ou exclusão de dados.

  O ideal é gravar o evento na mesma transação da mudança. Esse caminho será implementado junto com o primeiro consumidor, e não antes, para não criar uma abstração sem uso.

## Alternatives
- **Fail-closed para tudo:** rejeitado. A disponibilidade de login e logout passaria a depender da tabela de auditoria, sem nenhum ganho de segurança para eventos que vêm depois da decisão.
- **Fila durável (outbox no Redis/BullMQ) para os eventos:** adiado. Exige processamento idempotente e monitoramento da fila. Faz sentido quando houver volume e alertas (Fase 10).
- **Manter o log apenas com a ação:** rejeitado. O evento não poderia ser reconstruído.

## Consequences
- Um evento de auditoria pode deixar de chegar ao banco durante uma falha. Nesse caso, ele fica no log de erro, e o alerta sobre esse log é responsabilidade da observabilidade (Fase 10).
- A Fase 02 precisa de um caminho fail-closed antes do primeiro endpoint privilegiado de escrita. A exigência fica registrada no `IMPLEMENTATION_STATUS.md`.
- Teste: `apps/api/src/audit/audit.service.spec.ts`.
