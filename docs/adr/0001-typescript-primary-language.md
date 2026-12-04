# ADR-0001 — TypeScript como linguagem principal

- **Status:** ACCEPTED (2026-12-04)

## Context
PROJECT_SPEC.md §1 recomenda construir toda a primeira versão (UI, API, RAG, MCP, orquestração) em TypeScript, sem Python inicialmente.

## Decision
TypeScript em modo `strict` em todos os workspaces, com `noUncheckedIndexedAccess` e `noImplicitOverride` (preset `@eah/config/tsconfig/base.json`). Código Node.js é ESM nativo.

## Alternatives
- Python para a camada de IA: rejeitado nesta etapa, porque aumenta a superfície operacional sem necessidade comprovada.

## Consequences
Um único ecossistema de ferramentas e contratos compartilhados entre front e back. A reavaliação deve acontecer se surgir uma biblioteca de IA sem equivalente em TypeScript.
