---
id: TQ-054
titulo: Dorsales automáticos por rango y duplicados de persona
tipo: plan
prioridad: P1
estimacion: L
estado: en-curso
refiere_a: ISSUE-063 (RF-29), ISSUE-059 (RF-24) — heredadas
parte_de: —
rama: feature/entrega-2-ol-gt
creado: 2026-11-29
actualizado: 2026-11-29
---

# TQ-054 — Dorsales automáticos por rango y duplicados de persona

## Objetivo

El organizador controla los bloques de dorsales por distancia (RF-29: `bib_ranges`,
siguiente libre dentro del rango) y el directorio detecta y fusiona personas duplicadas
(RF-24: candidatos por documento o nombre+nacimiento, fusión auditada).

## Contexto

- RF-29: hoy `NextEntryBib` sugiere el siguiente libre GLOBAL del evento; el importador
  continúa esa secuencia. Falta el rango por carrera (la distancia vive en la carrera).
- RF-24: sin detección ni fusión; `entries` tiene UNIQUE (event_id, person_id) — la fusión
  debe lidiar con conflictos de inscripción; RNF-16 exige auditoría de la fusión.
- Elección del usuario (29/11) entre las rebanadas F3 restantes.

## Fases

- [x] [TQ-055](TQ-055-rangos-dorsales.md) — Rangos de dorsal por carrera (RF-29)
- [ ] [TQ-056](TQ-056-duplicados.md) — Detección y fusión auditada de duplicados (RF-24)

## Siguiente paso

Ejecutar TQ-056 (fase 2): candidatos + fusión transaccional auditada + pantalla del
directorio, con TDD y gates antes del commit.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-29 | abierto | Creado: rebanada elegida por el usuario entre las F3 restantes. |
| 2026-11-29 | en-curso | Arranca TQ-055. |
| 2026-11-29 | en-curso | TQ-055 cerrado: 578/578 + bug preexistente del id de carrera corregido. Arranca TQ-056. |
