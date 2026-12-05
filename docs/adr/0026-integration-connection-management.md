# ADR-0026 — Gestão de conexões de integração e auditoria fail-closed

- **Status:** ACCEPTED (2026-12-05). Implementa o incremento 2 da Fase 02, aprovada pelo responsável, dentro das decisões da ADR-0024 (auditoria fail-closed para escritas privilegiadas) e da ADR-0025 (credenciais por referência).

## Context
O conector GitHub (ADR-0025) precisa de configuração persistida, teste de conexão, desativação e revogação de credencial (ROADMAP Epic 05). O `DATA_MODEL.md` §11 define `Integration` por organização e `ProjectIntegration` como vínculo com projetos. As permissões `integration.read`, `integration.configure` e `integration.synchronize` são de escopo de projeto (`PROJECT_ADMIN`; `ORGANIZATION_ADMIN` as herda). A ADR-0024 exige que escritas privilegiadas falhem quando o evento de auditoria não puder ser gravado.

## Decision
- **Rotas de projeto:** `/api/v1/projects/:projectId/integrations/connections`.
  - Listar e detalhar exigem `integration.read`.
  - Criar, testar, desabilitar, reabilitar, rotacionar e revogar a credencial exigem `integration.configure`.
  - A criação grava uma `Integration` da organização do projeto e o vínculo `ProjectIntegration` (`READ_ONLY`).
  - Uma conexão só é visível e alterável pelo projeto ao qual está vinculada. Fora dele, a resposta é 404.
- **Auditoria fail-closed:**
  - Cada mudança grava seu `audit_events` **na mesma transação** do banco (`ConnectionRepository`), usando o mesmo mapeamento do `PrismaAuditSink` (`toAuditEventData`).
  - Se o evento falhar, a mudança é revertida e a API responde 500.
  - Negações, como host fora da allowlist, continuam fail-open pelo `AuditSink` (ADR-0024).
- **Credenciais:**
  - A API só aceita `{ secretProvider: 'env', secretReference: 'EAH_SECRET_*' }`. Nunca aceita nem devolve valores.
  - Há no máximo uma credencial ativa por integração (índice único parcial em `revoked_at IS NULL`).
  - Uma CHECK constraint limita a referência a um identificador.
  - Rotação e revogação preservam o histórico, por meio de `revoked_at` e `rotated_at`.
- **Estados:**
  - Ao ser criada, a conexão fica `DISCONNECTED`, que significa "não verificada".
  - O teste grava `CONNECTED` ou `ERROR`, com `lastErrorCode` igual ao `kind` do `ConnectorError` (nunca a mensagem do provedor).
  - Desabilitar grava `DISABLED`. Reabilitar volta a `DISCONNECTED`, exigindo novo teste.
  - Revogar sem substituta grava `NOT_CONFIGURED`.
- **Concorrência:**
  - O resultado de um teste só é aplicado se a conexão continuar habilitada e com a mesma credencial testada (`updateMany` condicional). Caso contrário, a API responde 409.
  - Rotações concorrentes também resultam em 409.
- **SSRF:** a base URL precisa estar em `INTEGRATION_ALLOWED_HOSTS` (padrão `api.github.com`), que aceita só nomes DNS (sem IP, porta ou `localhost`). O contrato também exige HTTPS, sem credenciais, query ou fragmento.
- **Teste de conexão:**
  - Faz uma chamada síncrona `GET /user`, com limite total de 30 s.
  - O rate limit é de 10 testes por minuto por cliente.
  - A chamada externa fica fora da transação.
- **Catálogo:** `GET /projects/:projectId/integrations` passa a refletir conexões reais (`CONNECTED`/`ERROR`) antes de aplicar o modo demonstração.

## Alternatives
- **Gestão em rotas de organização (`organization.manage`):** adiada. Hoje uma integração serve a um único projeto. O compartilhamento entre projetos virá com a tela de administração (TD-016).
- **Auditoria fail-closed via `AuditSink` fora da transação:** rejeitada. Haveria uma janela em que a mudança existe sem evento, ou o evento sem a mudança.
- **Teste de conexão em job assíncrono:** adiado. A chamada é única e limitada, e a resposta imediata é necessária para a UI. A sincronização (descoberta de repositórios) será assíncrona no worker.

## Consequences
- O `lastErrorCode` foi acrescentado a `Integration` (registrado no `DATA_MODEL.md` §11.6).
- Um `PROJECT_ADMIN` cria integrações da organização vinculadas ao próprio projeto, sem acesso às de outros projetos.
- A sincronização (P02-013/017/039) e a UI de configuração (P02-036) usam esta API nos próximos incrementos.
