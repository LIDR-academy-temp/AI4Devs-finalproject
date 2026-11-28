---
id: TQ-038
titulo: "Recategorización en bloque con previsualización"
tipo: feature
prioridad: P1
estimacion: M
estado: en-curso
refiere_a: ISSUE-164
parte_de: TQ-036
rama: feature/entrega-2-ol-gt
creado: 2026-11-28
actualizado: 2026-11-28
---

# TQ-038 — Recategorización en bloque con previsualización

## Objetivo

Acción que recalcula la categoría de TODAS las inscripciones del evento con la regla vigente
(CategoryMatch por edad al día del evento + género), mostrando ANTES/DESPUÉS y exigiendo
confirmación — jamás silenciosa (ISSUE-131 heredada).

## Contexto

- CategoryMatch es la regla única (TQ-030); las categorías pueden haber cambiado de rangos
  desde la inscripción (TQ-026) y las inscripciones quedan desactualizadas.
- DEFER: auditoría por inscripción del cambio (requiere tabla — con account_id de ajustes).

## Tareas

- [ ] Action PreviewRecategorization: por inscripción {dorsal, atleta público, actual, nueva,
      cambia?} SIN mutar; Action ApplyRecategorization: transaccional, solo las que cambian,
      recálculo del evento afterCommit.
- [ ] UI en EntryManager: botón «Recategorizar» con modal de tabla antes/después (badges) y
      confirmación con N cambios; solo con entries.manage y evento no cerrado.
- [ ] Pruebas: preview exacta tras cambiar rangos (fixture con 2 categorías movidas), apply
      cambia solo las que deben, bloqueado en cerrado y sin permiso, recálculo disparado.
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] ISSUE-164: recategorización con previsualización y confirmación, probada.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-28 | abierto | Creado como fase del plan TQ-036 |
| 2026-11-28 | en-curso | Delegado a subagent (orquestador); noche autónoma |
