---
id: TQ-037
titulo: "Ajustes acumulables por inscripción + reopen del cierre"
tipo: feature
prioridad: P1
estimacion: L
estado: en-curso
refiere_a: ISSUE-164
parte_de: TQ-036
rama: feature/entrega-2-ol-gt
creado: 2026-11-28
actualizado: 2026-11-28
---

# TQ-037 — Ajustes acumulables + reopen del cierre

## Objetivo

Gestión de ajustes (penalty/bonus/historical con motivo y delta_ms) desde la ficha de la
inscripción, reflejados por el motor en el net; y `ReopenEvent` (cerrado → live, resultados
vuelven a provisional) con permiso results.publish y confirmación fuerte.

## Contexto

- entry_adjustments ya existe en el esquema y el motor SUMA delta_ms (RecalculateEventResults).
- Cierre irreversible anotado en TQ-034/runbook — este tique lo hace reversible con auditoría.
- Patrón: Actions final readonly, kit, lang/, Larastan 8.

## Tareas

- [ ] Actions List/Add/Delete Adjustment (motivo obligatorio, tipo del esquema, delta_ms
      ±segundos→ms) + UI en el modal de inscripción (historial + alta + borrado si no cerrado).
- [ ] ReopenEvent: solo cerrado→live, permiso results.publish, confirmación con consecuencias,
      recálculo (vuelve a provisional por estado) y evento event.reopened dual sin PII.
- [ ] Pruebas: ajuste penalty/bonus cambia el net tras recálculo (conciliación); borrado
      bloqueado en evento cerrado; reopen cycle cerrado→live→oficial de nuevo; 403 por rol.
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] Ajustes visibles de punta a punta (alta → net recalculado → ranking).
- [ ] Reopen seguro y probado (runbook actualizado).

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-28 | abierto | Creado como fase del plan TQ-036 |
| 2026-11-28 | en-curso | Delegado a subagent (orquestador); noche autónoma |
