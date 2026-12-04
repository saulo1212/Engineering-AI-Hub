# ADR-0015 — Autorização por recurso e isolamento por organização/projeto

- **Status:** ACCEPTED (2026-12-04)

## Context
SECURITY.md §7–9 exige RBAC combinado com autorização por recurso, cálculo de permissões no backend e prevenção de IDOR/BOLA.

## Decision
- O catálogo de permissões e roles de sistema fica em `@eah/contracts`. O seed o persiste, e o backend calcula as permissões efetivas a partir das atribuições persistidas.
- Regras (`computeProjectPermissions`):
  1. um usuário só enxerga projetos de organizações em que tem membership ACTIVE;
  2. roles de escopo organizacional valem para todos os projetos da organização;
  3. roles de projeto valem apenas no projeto, e só se a membership for da mesma organização do projeto.
- Projeto inexistente ou sem `project.read` retorna **404**, para não revelar a existência do recurso. Projeto visível sem a permissão exigida retorna **403**. As negações são auditadas (`authorization.denied`).
- O decorator `@RequireProjectPermission(...)` com `ProjectPermissionGuard` valida o `:projectId` (UUID) e falha fechado.
- O guard de autenticação global é *secure by default*: rotas públicas precisam de `@Public()`.

## Alternatives
- Confiar em roles enviadas pelo cliente: proibido.
- RLS no PostgreSQL como única camada: insuficiente para regras de negócio; fica para avaliação como camada adicional.

## Consequences
Cada requisição autorizada carrega um snapshot de acesso (2 consultas). Pode receber cache com invalidação por versão de permissão em fase futura. Testes cobrem isolamento entre organizações e projetos.
