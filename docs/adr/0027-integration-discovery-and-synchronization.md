# ADR-0027 — Descoberta, seleção de repositórios e sincronização no worker

- **Status:** ACCEPTED (2026-12-05). Implementa o incremento 3 da Fase 02, aprovada pelo responsável, sobre as ADRs 0024 (auditoria fail-closed), 0025 (conectores e credenciais por referência) e 0026 (gestão de conexões).

## Context
A conexão GitHub já é criada, testada, desabilitada e tem a credencial rotacionada pela API (ADR-0026). Faltam, no ROADMAP:
- descobrir os repositórios autorizados (Epic 02, P02-013);
- sincronização incremental (P02-017);
- seleção de recursos e status de sincronização (Epic 05, P02-038 e P02-039).

O `DATA_MODEL.md` define:
- `IntegrationResource`: a descoberta não autoriza o uso.
- `Repository` / `RepositoryBranch`: os repositórios autorizados para o projeto.
- `IntegrationSyncRun`: o estado de cada execução.
- A fila `integration-sync` (§31). Os jobs carregam payloads pequenos e sem credenciais, com idempotência, retries e estado definitivo no PostgreSQL.

## Decision
- **Execução assíncrona:**
  - `POST /api/v1/projects/:projectId/integrations/connections/:id/sync` (`integration.synchronize`, 10/min) aceita `{ type: 'DISCOVERY' | 'INCREMENTAL' }`.
  - A rota grava um `IntegrationSyncRun` `PENDING` e o evento `integration.sync.request` na mesma transação (fail-closed), enfileira `integration.sync` e responde 202.
  - O id do job é o id da execução: enfileirar duas vezes gera um único job.
  - Se a fila falhar, a execução vira `FAILED` (`enqueue_failed`) e a API responde 503.
- **Uma execução ativa por projeto e conexão:**
  - Garantida pelo índice único parcial `integration_sync_runs_active_key` (status `PENDING`/`RUNNING`). Requisições concorrentes recebem 409.
  - Execuções ativas há mais de 1 h são encerradas como `FAILED` (`stale`) na próxima requisição, para que um worker interrompido não bloqueie a conexão.
  - O worker só atualiza execuções `RUNNING` e nunca sobrescreve uma execução encerrada.
- **Payload mínimo:** ids de execução, organização, projeto e integração, mais `requestedByUserId` e `correlationId`. O worker revalida tudo no banco antes de chamar o provedor:
  - a integração não está excluída nem `DISABLED`;
  - o vínculo com o projeto existe e está habilitado;
  - há credencial ativa;
  - o projeto está `ACTIVE`.

  Se algo falhar, a execução vira `CANCELLED` (`connection_unavailable`) sem chamada externa. A credencial é resolvida no worker a partir da referência (`env`), com a mesma allowlist de hosts da API (`INTEGRATION_ALLOWED_HOSTS`).
- **Descoberta (`DISCOVERY`):**
  - Lista até 1.000 repositórios e faz upsert em `integration_resources` (`resourceType = git_repository`), com metadados validados por `gitRepositoryResourceMetadataSchema`.
  - Se a listagem vier completa, os recursos que deixaram de ser visíveis são removidos (acesso revogado no provedor).
  - A descoberta não seleciona nada para o projeto.
- **Seleção (`PUT …/:id/repositories`, `integration.configure`):**
  - Substitui o conjunto de repositórios do projeto por ids externos já descobertos (até 100).
  - Ids desconhecidos geram 400. Repositórios fora da nova lista têm o espelho removido (`repositories` e, em cascata, `repository_branches`); nada é alterado no provedor.
  - A mudança grava `integration.repositories.select` na mesma transação, com as contagens de adicionados e removidos.
- **Sincronização incremental (`INCREMENTAL`):** para cada repositório selecionado, o worker:
  - relê os metadados (`getRepository`) e confere se o id externo é o mesmo;
  - lista até 100 branches;
  - grava só o que mudou: branches novas, HEAD alterado ou branches removidas, estas só quando a listagem está completa.

  O conteúdo dos arquivos fica para a Fase 03; esta é a camada de metadados que a indexação incremental usa (`lastIndexedCommitSha`).
- **Checkpoint e retries:**
  - O progresso (`completedRepositoryIds`, `changedBranches`, `firstErrorCode`) é salvo a cada repositório. Um job reprocessado continua de onde parou.
  - Erros com retry (`rate_limited`, `timeout`, `unavailable`, falhas inesperadas) são relançados enquanto houver tentativas (3, backoff exponencial a partir de 15 s). Na última tentativa, contam como falha do item.
  - Cada tentativa tem prazo de 10 min. Ao estourar, a tentativa para no repositório atual e é repetida a partir do checkpoint. Na última, a execução vira `FAILED` (`attempt_timeout`) sem alterar o status da conexão.
  - `authentication`, `authorization` e `configuration` encerram a execução como `FAILED`.
  - Falhas de um repositório (`not_found`, `too_large`…) resultam em `PARTIAL`, ou em `FAILED` se nenhum repositório for processado.
- **Status da conexão:** uma execução com alguma chamada bem-sucedida grava `CONNECTED`. Uma falha do provedor que encerra a execução grava `ERROR` com o código. Em ambos os casos, só se a conexão continuar habilitada com a mesma credencial (como no teste de conexão, ADR-0026). Falhas de itens isolados não alteram a conexão.
- **Consultas (`integration.read`):**
  - `GET …/:id/sync-runs`: últimas 20 execuções.
  - `GET …/:id/discovered-repositories`: com `repositoryId` quando o repositório está selecionado.
  - `GET …/:id/repositories`: com as branches.
  - O catálogo (`GET /projects/:projectId/integrations`) mostra em `lastSyncAt` a conclusão da última execução `COMPLETED` ou `PARTIAL`.
- **Códigos, nunca mensagens:** `errorSummary` guarda só o `kind` do `ConnectorError` ou um código da sincronização (`stale`, `enqueue_failed`, `connection_unavailable`, `attempt_timeout`, `internal`).

## Alternatives
- **Sincronização síncrona na API:** rejeitada. Listar centenas de repositórios e branches excede o tempo de uma requisição e concorre com o rate limit do provedor. O teste de conexão continua síncrono (uma chamada).
- **Sincronização periódica automática:** adiada. Sem a validação real (BLK-003) e sem orçamento de rate limit medido, execuções automáticas consumiriam a cota sem supervisão. As execuções são manuais nesta fase (TD-017).
- **Webhooks do GitHub:** adiados. Exigem endpoint público, segredo de assinatura e aprovação de exposição; dependem de um ambiente com URL pública (TD-017).
- **Copiar o checkpoint para o Redis:** rejeitada. O estado definitivo fica no PostgreSQL (`DATA_MODEL.md` §31), e o Redis só transporta o job.
- **Manter repositórios desmarcados (soft delete):** adiada. Hoje o espelho só guarda metadados e branches, recriáveis a partir do provedor. Quando a Fase 03 associar conhecimento indexado a um repositório, a remoção deverá revogar esse conteúdo (`CLAUDE.md` §14).

## Consequences
- O worker passa a depender do PostgreSQL (`DATABASE_URL`) e de `@eah/connectors`. Os testes de integração do worker exigem PostgreSQL, além do Redis.
- Os segredos referenciados (`EAH_SECRET_*`) precisam estar no ambiente do worker e da API.
- Migration aditiva `20261205200000_integration_sync_active_run`: índice único parcial e CHECK dos contadores.
- A sincronização real contra o GitHub continua pendente da validação com o sandbox (BLK-003, P02-049).
- A UI (P02-036) usa estas rotas para descoberta, seleção e acompanhamento.
