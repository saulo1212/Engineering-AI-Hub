# ADR-0028 — Fundação MCP: gateway governado, registry homologado, Streamable HTTP

- **Status:** ACCEPTED (2026-12-07). Implementa o Epic 04 da Fase 02 (P02-023…034), escolhido pelo responsável como o próximo incremento. Concretiza a ADR 0008 (MCP), que estava apenas proposta. Apoia-se nas ADRs 0024 (auditoria fail-closed), 0025 (credenciais por referência) e 0026 (resolvers compartilhados).

## Context
O `docs/MCP_ARCHITECTURE.md` define um MCP Gateway com estas responsabilidades:
- registry de servidores homologados;
- client manager;
- descoberta de ferramentas;
- validação de schemas;
- autorização determinística;
- limites de tempo e tamanho;
- sanitização;
- auditoria.

As regras do `CLAUDE.md` §15 exigem:
- somente servidores homologados;
- allowlist de ferramentas;
- validação de argumentos e resultados;
- nenhuma execução arbitrária de comandos;
- credenciais fora do LLM;
- aprovação humana para escrita.

Ainda não existe nenhum agente (Fase 04+) nem o Human Approval Manager. Também não há servidor MCP corporativo homologado. O primeiro consumidor real será o DevOps Agent, com o OpenObserve (Fase 08).

O SDK oficial está em duas linhas no npm:
- `@modelcontextprotocol/sdk` 1.32.2, monolítico. Traz Express, Hono e CORS como dependências.
- `@modelcontextprotocol/client` e `@modelcontextprotocol/server` 2.4.0, separados. O cliente depende só de `zod`, `jose`, `eventsource`, `cross-spawn`, `pkce-challenge` e `@modelcontextprotocol/core`, e traz o validador AJV embutido.

## Decision
- **SDK:**
  - `@modelcontextprotocol/client` 2.4.0, fixado, como dependência de runtime do novo pacote `@eah/mcp-client`.
  - `@modelcontextprotocol/server` 2.4.0 somente como devDependency, para o servidor mock.
  - A linha 1.x foi descartada: arrastaria um servidor HTTP inteiro para dentro da API.
- **Transporte:**
  - Somente Streamable HTTP é aprovado (P02-034).
  - `stdio` e o legado HTTP+SSE são recusados já no schema do registry. Nenhum processo é criado a partir de configuração, o que elimina a superfície de execução de comandos.
- **Registry homologado em configuração:**
  - `McpRegistry` recebe um `McpRegistryConfig` controlado por administrador e validado com Zod (`strict`).
  - O endpoint precisa ser HTTPS, estar num host da allowlist e não ter credenciais na URL.
  - `http://` só é aceito em loopback, e apenas com `allowInsecureLoopback` explícito (desenvolvimento e testes).
  - Cada ferramenta aprovada tem: nome interno com namespace (`mock.get_build_status`), nome externo, `schemaHash`, operação, risco, permissões, agentes, ambientes, timeout (100 ms a 60 s), limite de resultado (até 1 MiB) e `enabled`.
  - Risco e operação são decididos pela plataforma. Annotations do servidor são ignoradas na política.
  - Sem persistência nem UI de administração neste incremento (TD-019).
- **Pinagem de schema:**
  - `schemaHash` é o SHA-256 do JSON canônico de `{ name, inputSchema, outputSchema }`.
  - A descrição fica fora do hash: é texto não confiável e não muda o contrato.
  - A descoberta classifica cada ferramenta como `APPROVED`, `PENDING_REVIEW`, `SCHEMA_CHANGED`, `INVALID_SCHEMA` ou `DISABLED`. Ela nunca aprova nada.
  - Uma ferramenta cujo schema mudou fica bloqueada até nova revisão.
  - O executor usa o snapshot aprovado, com cache de 5 min, tanto para validar a entrada quanto para validar a saída (`toolDefinition` do SDK).
- **Schemas externos:**
  - A raiz precisa ser `type: object`, com no máximo 64 KiB e 12 níveis de aninhamento.
  - Só `$ref` locais (`#…`) são aceitos.
  - O schema precisa compilar no AJV embutido no SDK.
  - Falhas resultam em `INVALID_SCHEMA`.
- **Client manager:**
  - Uma sessão por organização, servidor e versão de configuração.
  - A identidade no fio é a credencial de serviço do servidor, resolvida pelos mesmos `CredentialResolver` dos conectores (`env:EAH_SECRET_*`).
  - Servidor desconhecido e servidor de outra organização recebem o mesmo erro (sem sondagem entre organizações).
  - O cliente anuncia `capabilities: {}`: sem sampling, elicitation ou roots. Também usa `inputRequired.autoFulfill: false`, o limite de 10 páginas em `tools/list`, a negociação `legacy` padrão do SDK e nenhuma reconexão automática do transporte.
  - Sessões com falha saem do pool. `healthCheck` usa `ping` e nunca lança erro.
- **Fetch protegido (SSRF e tamanho):**
  - Toda requisição do transporte precisa ficar na origem do endpoint aprovado. Isso inclui as descobertas OAuth, que portanto não acontecem.
  - O fetch usa `redirect: 'error'`.
  - Corpos JSON são lidos com teto de 2 MiB e falham na hora.
  - Streams SSE são cortados no teto. A violação fecha a sessão para que a chamada pendente falhe imediatamente. Sem isso, o SDK só a encerraria por timeout.
- **Autorização determinística (`ToolAuthorizationEngine`):**
  - A ordem é fixa e a primeira falha nega. As verificações, em ordem:
    1. ferramenta no registry;
    2. organização;
    3. servidor `APPROVED`;
    4. ferramenta habilitada;
    5. agente;
    6. permissões RBAC efetivas;
    7. ambiente;
    8. risco `CRITICAL` (sempre bloqueado);
    9. operação diferente de `READ`;
    10. `HIGH` ou `requiresApproval` (negado com `APPROVAL_UNAVAILABLE` até existir o Human Approval Manager);
    11. `MEDIUM` sem `scopedPolicy`.
  - `listAuthorizedTools` oferece ao agente apenas o que `authorize` permitiria.
- **Execução (`McpToolExecutor`):**
  - Sequência: autorização (sem I/O) → snapshot aprovado → validação da entrada → auditoria de início (fail-closed) → `tools/call` com `timeout` e `maxTotalTimeout` da política e o `AbortSignal` do chamador → sanitização → auditoria do resultado.
  - Entrada inválida não chega ao servidor.
  - Status normalizados: `COMPLETED`, `FAILED`, `DENIED`, `CANCELLED` e `TIMED_OUT`.
  - Mensagens de erro são fixas, por código. Texto do servidor nunca vai para elas.
- **Sanitização:**
  - Só blocos de texto e `structuredContent` sobrevivem. Imagem, áudio, recursos embutidos e links de recurso são descartados (`UNSUPPORTED_CONTENT_DROPPED`).
  - Padrões de segredo são redigidos: tokens GitHub, GitLab, AWS, Slack e OpenAI/Anthropic, JWT, Bearer/Basic, `chave=valor` sensível, credenciais em URL e chaves privadas.
  - Valores de chaves sensíveis são descartados.
  - O texto é truncado no limite da ferramenta, sem cortar UTF-8. Conteúdo estruturado acima do limite falha.
- **Auditoria:**
  - Porta `McpAuditSink` com os eventos `mcp.tool.execution.started`, `mcp.tool.execution.finished` e `mcp.tools.discovered`.
  - Os eventos carregam ids, decisão, `policyVersion`, duração, tamanho e o SHA-256 da entrada. Nunca carregam argumentos ou saída.
  - Se o início não puder ser auditado, a ferramenta não é chamada (fail-closed, ADR-0024).
  - Se só o resultado não puder ser auditado, o resultado é devolvido com `AUDIT_OUTCOME_NOT_RECORDED`.
  - O adapter para `audit_events` entra com o primeiro consumidor (TD-020).
- **Servidor mock (P02-033):**
  - `src/testing/mock-mcp-server.ts`, com dados sintéticos e autenticação Bearer.
  - Ferramentas cobrem: leitura válida, segredo plantado e imagem, lentidão, saída grande, erro de ferramenta, ferramenta destrutiva, drift de schema e excesso de ferramentas.
  - Pode ser servido por fetch injetado ou por socket real em loopback.
  - Fica fora do build publicado.

## Alternatives
- **`@modelcontextprotocol/sdk` 1.x:** API conhecida, mas traz Express, Hono e CORS para um pacote cliente. A linha 2.x é estável desde abril de 2026.
- **Registry persistido em PostgreSQL com UI de aprovação:** é o destino previsto (§11, ciclo de vida). Neste incremento seria schema, migration, endpoints e telas sem nenhum consumidor. Adiado (TD-019). O contrato Zod já é o formato que a persistência vai validar.
- **Aceitar `stdio`:** útil para servidores locais, mas exige allowlist de executáveis, ambiente restrito e limites de processo. Fica recusado até haver necessidade concreta e revisão.
- **Confiar nas annotations (`readOnlyHint`, `destructiveHint`):** o servidor controla essas annotations, então não servem como base de política. Ficam só no relatório de descoberta, para o revisor.
- **Validar só com o `tools/list` vivo, sem pinagem:** um servidor comprometido poderia trocar o schema de uma ferramenta aprovada. A pinagem por hash fecha esse caminho.
- **Validação de entrada depois de conectar e antes de autorizar:** o fluxo conceitual do §23 valida antes de autorizar. Aqui a autorização vem primeiro porque é pura e não faz I/O. Assim, um pedido negado nunca abre conexão externa.

## Consequences
- Nenhum agente chama o SDK MCP diretamente: o contrato público é `CorporateToolExecutor`, e o gateway é montado por `createMcpGateway`.
- Escrita, risco `HIGH` e qualquer ferramenta que exija aprovação ficam negadas até o Human Approval Manager. O DevOps Agent da Fase 08 encontrará o mesmo bloqueio para operações de escrita, como o `CLAUDE.md` exige.
- A sessão é compartilhada por organização e servidor. Uma violação de tamanho fecha a sessão e afeta chamadas concorrentes, que falham com `UNAVAILABLE` (retryable). Identidades por usuário (OAuth em nome do usuário) exigirão chave de pool por ator.
- A redação de segredos é por padrão, portanto best-effort. Ela complementa credenciais de menor privilégio no servidor, sem substituí-las.
- A validação contra um servidor MCP corporativo real depende de um servidor homologado. O primeiro candidato é o OpenObserve, na Fase 08.
