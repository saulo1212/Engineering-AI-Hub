# ADR-0019 — Proxy same-origin `/api/v1` via Next.js

- **Status:** ACCEPTED (2026-12-04)

## Context
O cookie de sessão é HttpOnly e SameSite=Lax. Chamadas cross-origin exigiriam CORS com credenciais e aumentariam a superfície de ataque.

## Decision
O Next.js reescreve `/api/v1/:path*` para `API_INTERNAL_URL`. O navegador fala apenas com a origem web e a API não habilita CORS. O `proxy.ts` do Next faz só um redirecionamento otimista para `/login` quando falta o cookie. A autorização real permanece na API.

## Alternatives
- CORS com `credentials: include`: rejeitado.
- BFF completo em Route Handlers: desnecessário nesta fase.

## Consequences
O streaming SSE passa pelo proxy do Next e ainda precisa ser validado ponta a ponta com a API real (pendente de BLK-001). Os E2E atuais mockam a API na rede do navegador.
