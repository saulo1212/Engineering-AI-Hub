# ADR-0025 — Fundação dos conectores: contrato, credenciais por referência e HTTP seguro

- **Status:** ACCEPTED (2026-12-05). O primeiro provedor (GitHub), a primeira fonte de documentação (Markdown do repositório) e o resolver de credenciais por variável de ambiente foram decididos pelo responsável do projeto.

## Context
A Fase 02 pede uma camada padronizada de integração (ROADMAP Epic 01). Ela precisa de credenciais por referência (INTEGRATIONS §15, DATA_MODEL §11.2), timeouts, retries, tratamento de rate limit, escopos mínimos e proteção contra SSRF (SECURITY.md). O `docs/INTEGRATIONS.md` manda priorizar um único provedor Git e uma fonte de documentação. Não há credenciais corporativas disponíveis, e nenhum ambiente corporativo pode ser conectado sem autorização.

## Decision
- **Pacote `@eah/connectors`:** contém os contratos (`IntegrationConnector`, `GitRepositoryConnector`), os erros tipados (`ConnectorError` com `kind` e `retryable`), o resolver de credenciais, o cliente HTTP, a política de caminhos e o registro de provedores. Os conectores são **somente leitura**.
- **Credenciais:**
  - O banco guarda apenas `secretProvider` + `secretReference`.
  - Em desenvolvimento, `EnvCredentialResolver` lê variáveis **com o prefixo `EAH_SECRET_`**. Sem esse prefixo, uma integração poderia apontar para `DATABASE_URL` ou `OIDC_CLIENT_SECRET`.
  - O valor fica embrulhado em `SecretValue`: `toString`, `toJSON` e `util.inspect` devolvem `[REDACTED]`.
  - Adaptadores de produção (Azure Key Vault, HashiCorp Vault) implementarão a mesma porta.
- **HTTP (`HttpClient`):**
  - Só GET, só HTTPS, e cada requisição fica dentro da base URL da integração (origem e prefixo de caminho, inclusive nos links de paginação). Redirecionamentos não são seguidos.
  - Timeout por tentativa de 10 s. Corpo limitado a 5 MiB, tanto pelo `content-length` quanto durante a leitura.
  - Retries com backoff exponencial em falhas de rede e em 500/502/503/504.
  - Rate limit, conforme a documentação do GitHub: respeita `retry-after`, ou `x-ratelimit-remaining: 0` até `x-ratelimit-reset`. Um 429 sem esses headers espera 60 s. Esperas acima de 30 s falham na hora com `rate_limited` e `retryAfterMs`, para que o worker reagende em vez de ficar bloqueado.
  - As mensagens de erro nunca incluem o corpo da resposta nem credenciais.
- **SSRF:** o `ConnectorRegistry` só aceita hosts de uma allowlist configurada, por exemplo `api.github.com` e hosts do GitHub Enterprise aprovados.
- **Política de conteúdo (`path-policy`):**
  - Nunca são lidos: `.env*`, chaves e certificados, `id_*`, `.npmrc`/`.netrc`, `credentials.*`/`secrets.*`, `*.tfstate`, `node_modules`, `.git`, `dist`/`build`/`.next` etc. (CLAUDE.md §14).
  - Também são rejeitados caminhos com traversal, absolutos ou com caracteres de controle.
- **GitHub:**
  - API REST com a versão fixada em `2022-11-28` (suportada até 2028-03-10, conforme a documentação oficial consultada em 2026-12-05).
  - Autenticação por token (PAT fine-grained somente leitura no sandbox; GitHub App em produção), anexado a cada requisição.
  - Paginação por `Link` limitada a `maxItems`.
  - A árvore é lida a partir do commit resolvido, e o `ref` devolvido é um SHA imutável.
  - Arquivos de até 1 MB, só texto.
- **Primeira fonte de documentação:** arquivos Markdown (`.md`, `.mdx`, `.markdown`) do próprio repositório, listados por `listDocuments`. Confluence fica para depois.

## Alternatives
- **Octokit:** rejeitado nesta etapa. O cliente próprio, pequeno e testado, garante a confinação de URL, os limites de tamanho, a política de rate limit e a ausência de redirecionamentos. Com o Octokit, esses pontos exigiriam plugins e configuração equivalentes.
- **Credenciais cifradas no PostgreSQL:** rejeitado pelo responsável, porque contraria INTEGRATIONS §15.
- **HashiCorp Vault no Compose:** adiado. Será um adaptador da mesma porta quando houver ambiente aprovado.
- **Versão de API `2026-03-10`:** adiada até a revisão das mudanças incompatíveis. A `2022-11-28` está suportada até março de 2028.

## Consequences
- A validação real exige um repositório sandbox com dados sintéticos e um PAT fine-grained somente leitura em `EAH_SECRET_*`, fornecidos pelo responsável. Até lá, a cobertura é feita com respostas simuladas da API.
- A persistência (Integration, IntegrationCredential, ProjectIntegration, IntegrationResource, IntegrationSyncRun, Repository, RepositoryBranch), a API de gestão e a sincronização no worker vêm nos próximos incrementos e usam estes contratos.
- Migrar a versão da API do GitHub antes de março de 2028 (TD-015).
