# ADR-0018 — Autenticação de desenvolvimento e sessões server-side

- **Status:** ACCEPTED (2026-12-04)

## Context
ROADMAP Epic 07 pede "local development authentication" com OIDC preparado, e determina que mock auth seja restrito a local/test. SECURITY.md §6 exige cookies HttpOnly, proteção contra session fixation e CSRF, e proíbe tokens em localStorage.

## Decision
- `AUTH_MODE=dev|oidc`, validado na inicialização. `dev` é proibido com `NODE_ENV=production`. `oidc` falha na inicialização até a implementação (P01-098), evitando um modo inseguro silencioso.
- Login de desenvolvimento: `POST /api/v1/auth/dev/login {email}`, aceito apenas para usuários ACTIVE existentes (seed sintético). Tem rate limit de 10/min e é auditado (sucesso e falha).
- Sessão: token opaco de 256 bits (base64url) em cookie `HttpOnly; SameSite=Lax; Path=/` (`Secure` em produção). O Redis guarda somente o **SHA-256** do token, com TTL. Um novo token é emitido a cada login e a sessão anterior é revogada (anti-fixation). O logout revoga a sessão.
- O usuário é revalidado (ACTIVE) a cada requisição, então suspensão tem efeito imediato.
- CSRF: `OriginGuard` global exige `Origin` ∈ `WEB_ORIGINS` em métodos não seguros, complementando o SameSite=Lax.

## Alternatives
- JWT stateless em cookie: revogação mais difícil.
- NextAuth/Auth.js na camada web: espalharia a autenticação entre web e API. A API continua sendo a fronteira de segurança.

## Consequences
Clientes não-browser precisam enviar `Origin` em requisições de escrita. O OIDC (Authorization Code + PKCE) foi implementado na ADR-0023 reaproveitando `SessionService` e o guard; só a origem da identidade muda.
