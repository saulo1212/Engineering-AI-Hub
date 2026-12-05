# Revisão de segurança — Fase 01 (P01-144)

| Propriedade | Valor |
|---|---|
| Data | 2026-12-05 |
| Escopo | `apps/api`, `apps/web`, `apps/worker`, `packages/*`, `docker-compose.yml`, realm Keycloak, dependências |
| Referências | `docs/SECURITY.md` (§6 Autenticação, §Session Management, §Required Controls, §33 Audit Logging), ADR-0015, 0018, 0019, 0023, 0024 |
| Método | Revisão manual do código, testes automatizados (unitários, integração com PostgreSQL/Redis/Keycloak reais, E2E), `pnpm audit`, varredura de segredos no repositório, fluxo OIDC real pelo proxy do Next.js |
| Resultado | **Aprovado com ressalvas.** Não há achado crítico ou alto em aberto. Os achados médios abertos estão registrados como débito técnico, com a fase em que serão tratados. |

## 1. Achados

| ID | Severidade | Achado | Situação |
|---|---|---|---|
| SR-01 | MEDIUM | O web não enviava `Content-Security-Policy`. | **Corrigido.** CSP estática em `apps/web/next.config.ts` com `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` e `connect-src 'self'`. Em produção também vai `Strict-Transport-Security`. Teste: `apps/web/e2e/security-headers.spec.ts`. |
| SR-02 | LOW | Com a CSP, a sondagem JIT do Zod 4 (`Function("")`) gerava violação de `script-src` no navegador. | **Corrigido.** `z.config({ jitless: true })` no web (`src/lib/zod-config.ts`). O E2E verifica que o dashboard, o chat e o diagrama Mermaid não disparam nenhuma violação de CSP. |
| SR-03 | MEDIUM | A auditoria é fail-open e o log de falha só registrava a ação, então o evento se perdia. | **Corrigido e decidido (ADR-0024).** O log de erro passou a conter o `AuditEntry` completo, que só tem campos não sensíveis. As escritas privilegiadas da Fase 02 em diante devem ser fail-closed. Teste: `apps/api/src/audit/audit.service.spec.ts`. |
| SR-04 | LOW | `minimatch` 11.0.9 (GHSA-3924-r96c-gp9w), via `@nestjs/cli`. Afeta só o build, não o runtime. | **Corrigido.** Override `@nestjs/cli>minimatch: 11.0.10`. `pnpm audit` sem vulnerabilidades. |
| SR-05 | INFO | No matcher do `proxy.ts` do web, o ponto da regex de extensões não tinha escape, então caminhos terminados em `svg`, `png` etc. sem ponto escapavam do redirecionamento. Afeta só a UX: a API valida toda requisição. | **Corrigido.** |
| SR-06 | MEDIUM | O rate limiting é feito por IP, mas atrás do proxy do Next.js todo tráfego chega à API a partir de `127.0.0.1`. Assim, todos os usuários dividem o mesmo limite, e um cliente pode esgotar o limite de login (10/min) dos demais. Confiar em `X-Forwarded-For` não resolve: o Next.js **preserva** o valor enviado pelo cliente (`??=`), o que permitiria burlar o limite trocando o header. | **Aceito (TD-013).** A API continua sem confiar em `X-Forwarded-For`, o que é mais seguro contra força bruta. A correção (`trust proxy` com ingress que sobrescreve o header) depende da topologia de deployment (Fase 10). |
| SR-07 | LOW | O armazenamento do throttler fica em memória, por instância. | **Aceito (TD-014).** Com várias réplicas, passar para Redis (Fase 10). |
| SR-08 | LOW | A CSP precisa de `script-src 'unsafe-inline'`, porque o Next.js injeta scripts inline. Uma CSP com nonce obrigaria todas as páginas a serem dinâmicas. | **Aceito (TD-012).** A política atual já bloqueia scripts de terceiros, plugins, framing e exfiltração por `fetch` ou XHR. |
| SR-09 | MEDIUM | O logout não encerra a sessão SSO do IdP. | Já registrado (**TD-010**). |
| SR-10 | MEDIUM | Não há fluxo administrativo para criar vínculos `UserIdentity`. | Já registrado (**TD-011**). |

## 2. Controles verificados

| Controle (`SECURITY.md`) | Evidência |
|---|---|
| Autenticação secure by default | `AuthGuard` global: rota sem `@Public()` exige sessão, e o usuário é revalidado (ACTIVE) a cada requisição. |
| Sessão | Token de 256 bits. O Redis guarda só o hash SHA-256. Cookie `HttpOnly` e `SameSite=Lax`, com `Secure` em produção. Há rotação no login (proteção contra fixation), revogação no logout e TTL configurável. Testes HTTP e de integração. |
| OIDC | ADR-0023: PKCE S256, `state`, `nonce`, assinatura e `iss`/`aud`/`exp` validados, transação de uso único e vínculo prévio obrigatório. Nove testes contra o Keycloak real, e o fluxo foi repetido pelo proxy nesta revisão. |
| CSRF | `OriginGuard`: métodos que alteram estado exigem `Origin` em `WEB_ORIGINS`, além de `SameSite=Lax`. |
| CORS allowlist | A API não habilita CORS, então chamadas cross-origin são recusadas pelo navegador. O web usa proxy same-origin (ADR-0019). |
| Autorização e isolamento | Autorização por recurso (ADR-0015) com fail-closed no guard. Projeto invisível retorna 404 e projeto sem a permissão retorna 403. Há FKs compostas por organização. Isolamento testado contra o PostgreSQL real. |
| Validação de entrada | Schemas Zod nos controllers. Limite de corpo de 100 kB. IDs validados como UUID. |
| Sanitização de erros | `AllExceptionsFilter` devolve só mensagens seguras com o correlation ID, sem stack trace. |
| Correlation IDs | O valor vindo do cliente só é aceito se for válido e limitado (`isValidCorrelationId`). Caso contrário, é gerado um novo. |
| Logs sem segredos | `cookie`, `authorization`, `set-cookie` e `req.body` saem mascarados. `code`, `state`, `nonce` e tokens são mascarados na URL e na query. Verificado no log real do fluxo OIDC. |
| Headers seguros | API: `helmet`, sem `x-powered-by`. Web: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` e HSTS em produção. |
| Rate limiting | 120 req/min padrão; login dev 10/min; endpoints OIDC 20/min (ver SR-06). |
| Auditoria | Login, logout e negações vão para a tabela append-only (trigger testado). Política de falha definida na ADR-0024. |
| Saída de agentes | Markdown sem HTML bruto (sem `rehype-raw`). Mermaid com `securityLevel: 'strict'` (DOMPurify). |
| Configuração fail-fast | Em `NODE_ENV=production`, a configuração recusa `AUTH_MODE=dev`, `DEMO_MODE` e IdP HTTP. Swagger fica desabilitado por padrão. |
| Segredos | `.env` ignorado. O realm usa placeholders resolvidos pelo ambiente. A varredura do repositório (padrões de senha, chave privada, AWS e GitHub) não encontrou nada. |
| Rede local | PostgreSQL, Redis e Keycloak publicados só em `127.0.0.1`. A API escuta em `127.0.0.1` por padrão. |
| Dependências | `pnpm audit`: nenhuma vulnerabilidade conhecida, depois do SR-04. |
| Timeouts | Timeouts padrão do servidor HTTP do Node.js (headers 60 s, request 300 s). Discovery OIDC com timeout de 10 s. Shutdown do worker com limite. |

## 3. Fora do escopo desta revisão

- Teste de intrusão e DAST: Fase 10.
- SSRF: ainda não existe URL de saída controlada pelo usuário. O issuer OIDC vem da configuração. A proteção entra com os conectores, na Fase 02.
- Prompt injection e controles de LLM: não há LLM na Fase 01.
- Criptografia de credenciais de integração: Fase 02.
- Auditoria WCAG AA completa: registrada separadamente.
