# ADR-0023 — Autenticação OIDC (Authorization Code + PKCE) com Keycloak local

- **Status:** ACCEPTED (2026-12-04). O IdP local e a política de vínculo foram decididos pelo responsável do projeto.

## Context
P01-098 pede a fundação OIDC. O `docs/SECURITY.md` §6 exige:
- Authorization Code com PKCE;
- validação de issuer, audience, assinatura, expiração, nonce e state;
- rotação e revogação de sessão.

O Microsoft Entra ID é o provedor preferencial, mas nenhum ambiente corporativo pode ser conectado sem autorização. O `UserIdentity` (`issuer + subject`, único) já existe no modelo de dados. A ADR-0018 definiu sessões server-side reutilizáveis pelo OIDC.

## Decision
- **Biblioteca:** `openid-client` 6.9.1, Relying Party certificado pela OpenID Foundation, mais `jose` 6.2.19. As versões são exatas, e as APIs foram confirmadas na documentação oficial e nas definições de tipo.
- **Assinatura do ID token:** o openid-client valida `iss`, `aud`, `exp`, `iat`, `nonce`, `azp` e o algoritmo. Ele **não** verifica a assinatura de tokens vindos do token endpoint, como permite a OIDC Core §3.1.3.7. Como o `SECURITY.md` exige essa verificação, a assinatura é checada explicitamente com `jose.jwtVerify` contra o JWKS do issuer (`verifyIdToken`). Só algoritmos assimétricos são aceitos (RS256, PS256, ES256); `none` e HMAC são rejeitados.
- **Fluxo:**
  - `GET /api/v1/auth/oidc/login` gera `state`, `nonce` e `code_verifier` (S256). A transação fica no Redis, com chave SHA-256 de um ID aleatório e TTL de 10 min. O navegador recebe apenas esse ID, em cookie `HttpOnly; SameSite=Lax; Path=/api/v1/auth/oidc`.
  - `GET /api/v1/auth/oidc/callback` consome a transação com `GETDEL` (uso único, sem replay). A URL do callback é reconstruída a partir de `OIDC_REDIRECT_URI`; os headers `Host` e scheme não são considerados.
  - Após o callback, uma nova sessão é emitida. A sessão anterior é revogada (rotação) e o login é auditado.
  - Erros redirecionam para `/login?error=oidc_failed|oidc_expired|oidc_not_linked`, sem detalhes internos.
- **Vínculo de identidade:** o login só é aceito se existir um vínculo `UserIdentity` prévio, por `issuer + subject`, com um usuário ACTIVE. Não há vínculo por e-mail nem provisionamento JIT. Tentativas sem vínculo são negadas e auditadas.
- **Configuração (fail-fast):**
  - `AUTH_MODE=oidc` exige issuer, client, secret (16 caracteres ou mais) e redirect URI.
  - O issuer precisa usar `https`, salvo `OIDC_ALLOW_INSECURE_HTTP`, que é proibido em produção.
  - A redirect URI precisa pertencer a `WEB_ORIGINS`, porque o callback passa pelo proxy same-origin (ADR-0019).
  - A discovery é lazy e fica em cache: a API sobe mesmo com o IdP fora do ar e tenta de novo no login seguinte.
- **IdP local:** Keycloak 26.8.2 no `docker-compose.yml`, em modo dev, com realm sintético em `infrastructure/keycloak/realm`. O client secret e as senhas são placeholders resolvidos a partir do `.env`, nunca versionados. Os IDs fixos dos usuários do realm são os `subject`s vinculados pelo seed. O usuário `unlinked` fica sem vínculo de propósito.
- **Logs:** o serializer HTTP mascara `code`, `state`, `session_state`, `nonce` e tokens na URL e em `req.query`.

## Alternatives
- **Vínculo por e-mail verificado:** rejeitado. O Entra ID frequentemente não emite `email_verified`, e há risco de account takeover.
- **Provisionamento JIT:** rejeitado, porque criaria usuários sem controle prévio.
- **Mock OIDC só nos testes (`oidc-provider`):** rejeitado, porque não permitiria login real no navegador local.
- **Auth.js no web:** rejeitado pela ADR-0018 (a API é a fronteira de segurança).
- **Confiar apenas em TLS para o ID token:** rejeitado. O `SECURITY.md` exige a assinatura, e o IdP local usa HTTP.

## Consequences
- **Provisionamento:** usuários precisam de um `UserIdentity` criado antes do primeiro login. Ainda não há interface administrativa para isso (TD-011).
- **Logout:** encerra só a sessão local. O logout no IdP (RP-initiated, `end_session_endpoint`) não está implementado (TD-010), então a sessão SSO do provedor continua ativa.
- **Seed:** vincula identidades apenas para o issuer local `http://localhost:8080/realms/engineering-ai-hub`. Se `KEYCLOAK_PORT` mudar, o issuer muda e os vínculos do seed deixam de valer.
- **Entra ID:** requer homologação corporativa, um registro de aplicação e um `OIDC_ISSUER_URL` por tenant. O código não precisa mudar.
- **Testes:** `pnpm test:integration` passa a exigir o Keycloak saudável (`pnpm infra:up`).
