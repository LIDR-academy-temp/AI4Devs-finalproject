---
id: TQ-039
titulo: "Inscripciones de equipo"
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

# TQ-039 — Inscripciones de equipo

## Objetivo

Alta de inscripciones con EQUIPO en lugar de persona (CHECK persona XOR equipo del esquema):
picker de equipos del directorio, dorsal compartido según regla del esquema y listado que
muestre equipos sin PII.

## Contexto

- entries: person_id XOR team_id (CHECK en BD); UNIQUE (event, bib); equipo NO tiene
  edad/género → la categoría se elige de las for_teams o manualmente (inspeccionar cómo el
  seeder inscribe equipos: for_teams existe en categories).
- Reusar CreateEntry con rama de equipo; picker de equipos = ListTeams.

## Tareas

- [ ] CreateEntry rama equipo: team ULID (del evento no repetido), categoría de las
      for_teams (auto si hay exactamente una; si no, select), dorsal único; UNIQUE persona
      no aplica, CHECK XOR garantizado.
- [ ] UI: toggle Individual/Equipo en el modal; picker de equipos; listado muestra el nombre
      del equipo donde hoy va el atleta (sin PII).
- [ ] Pruebas: alta equipo ok (CHECK respetado), equipo duplicado en evento rechazado,
      categoría for_teams auto/manual, dorsal compartido NO colisiona con UNIQUE si el
      esquema lo permite por diseño (verificar y documentar), 403 por rol.
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] ISSUE-164 completa: equipos de punta a punta.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-28 | abierto | Creado como fase final del plan TQ-036 |
| 2026-11-28 | en-curso | Delegado a subagent (orquestador); noche autónoma |
