---
id: TQ-051
titulo: Observabilidad de operación (logs JSON + métricas/health)
tipo: plan
prioridad: P1
estimacion: L
estado: en-curso
refiere_a: ISSUE-099, ISSUE-100, ISSUE-103 (heredadas), RNF-24
parte_de: —
rama: feature/entrega-2-ol-gt
creado: 2026-11-29
actualizado: 2026-11-29
---

# TQ-051 — Observabilidad de operación (logs JSON + métricas/health)

## Objetivo

El operador del sistema ve y diagnostica: logs estructurados JSON con contexto de request
(una línea = un evento parseable, sin PII) y un panel de métricas de operación con health
checks (RNF-24) — el núcleo del hito M5 de F3.

## Contexto

- SPEC: RNF-24 (logs JSON, métricas: latencia de marca, cola de broadcast, conexiones
  Reverb, marcas pendientes de sync; health checks), roadmap F3 (ISSUE-099 logs
  estructurados; ISSUE-100/103/104 retención/métricas).
- Código: logging stock de Laravel (single, sin JSON ni correlación); Horizon ya expone sus
  métricas propias; el importador ya loguea sin PII (`RunImportBatch`); el ensayo M3 mide
  p95 POST→resultados fuera del sistema.
- Acuerdos: sin PII en logs (regla del proyecto); lo no introspectable queda DEFER
  documentado.

## Fases

- [ ] [TQ-052](TQ-052-logs-json.md) — Logs estructurados JSON con contexto de request (ISSUE-099)
- [ ] [TQ-053](TQ-053-metricas-health.md) — Métricas de operación y health checks (RNF-24)

## Siguiente paso

Ejecutar TQ-052 (fase 1): canales `app`/`errors` JSON + procesador de contexto + middleware,
con TDD y gates antes del commit.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-29 | abierto | Creado: corte elegido por el usuario (observabilidad) entre las 3 opciones de F3. |
| 2026-11-29 | en-curso | Arranca TQ-052. |
