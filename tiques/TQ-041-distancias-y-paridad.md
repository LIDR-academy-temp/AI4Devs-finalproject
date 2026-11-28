---
id: TQ-041
titulo: "Pantalla Distancias + tabla de paridad firmada"
tipo: feature
prioridad: P1
estimacion: M
estado: en-curso
refiere_a: ISSUE-127, ISSUE-140
parte_de: TQ-040
rama: feature/entrega-2-ol-gt
creado: 2026-11-28
actualizado: 2026-11-28
---

# TQ-041 — Pantalla Distancias + tabla de paridad firmada

## Objetivo

La 14.ª pantalla: `/events/{ulid}/distances` listando las distancias (carreras) del evento con
sus oleadas, categorías aplicables y conteos — mapa completo sin rutas fantasma (ISSUE-127) —
y la **tabla de paridad formal** (ISSUE-140): pantalla → componente → CU → RF → estado, con
desviaciones justificadas, viviendo en docs/analisis/ y referenciada desde la spec.

## Contexto

- `races` solo tiene nombre (distancia en el texto — TQ-025): la pantalla es el mapa de
  distancias real con edición delegada al gestor de eventos (enlace).
- Paridad contra EP-25 (ISSUE-119…140) y SRS §6.1; desviaciones = los DEFERs ya documentados.

## Tareas

- [ ] Action ListEventDistances + Volt real en events.distances (nueva ruta, events.view):
      por distancia: nombre, oleadas (horas), categorías aplicables, inscritos/llegadas.
- [ ] docs/analisis/paridad-pantallas.md: tabla de las 14 pantallas con componente, CU, RF,
      estado (real/parcial/diferida) y desviaciones; referencia cruzada desde spec/04-backlog
      EP-25 (nota en README del backlog apuntando al documento).
- [ ] Pruebas: render por rol, contenido por distancia, ruta en el mapa (RouteMapTest).
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] ISSUE-127: pantalla de distancias real y enlazada desde el hub.
- [ ] ISSUE-140: paridad documentada y firmada con desviaciones justificadas.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-28 | abierto | Creado como fase del plan TQ-040 |
| 2026-11-28 | en-curso | Delegado a subagent (orquestador) |
