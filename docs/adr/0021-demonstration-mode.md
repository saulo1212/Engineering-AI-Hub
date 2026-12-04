# ADR-0021 — Modo demonstração explícito

- **Status:** ACCEPTED (2026-12-04)

## Context
A interface de referência mostra integrações "conectadas", métricas de indexação e respostas de agente, que ainda não existem. A spec proíbe apresentar dados simulados como reais e exige um modo demonstração identificado.

## Decision
- `DEMO_MODE` é flag da API (proibida em produção). Respostas afetadas carregam `mode: "demo" | "live"`.
- Em demo, integrações aparecem como `SIMULATED` (nunca `CONNECTED`), o resumo de conhecimento usa números fictícios e o chat usa um roteiro via SSE que declara não ter executado IA.
- Em live, as integrações ficam `NOT_CONFIGURED`, o conhecimento zerado com a mensagem "Indexação disponível na Fase 03", os agentes `PLANNED` e o chat desabilitado.
- A UI mostra um banner global e selos "Demonstração"/"Simulada". Ações indisponíveis ficam com `aria-disabled` e tooltip indicando a fase.

## Alternatives
- Fixtures somente no frontend: rejeitado. Centralizar na API garante o rótulo em todos os consumidores.

## Consequences
Os dados de demo vivem em `apps/api/src/demo/` e devem ser removidos ou reduzidos quando os recursos reais existirem.
