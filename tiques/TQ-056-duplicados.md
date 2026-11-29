---
id: TQ-056
titulo: Detección y fusión auditada de personas duplicadas (RF-24)
tipo: feature
prioridad: P1
estimacion: L
estado: abierto
refiere_a: ISSUE-059 (RF-24) — heredada
parte_de: TQ-054
rama: feature/entrega-2-ol-gt
creado: 2026-11-29
actualizado: 2026-11-29
---

# TQ-056 — Detección y fusión auditada de personas duplicadas (RF-24)

## Objetivo

El directorio detecta candidatas a duplicado (mismo documento, o mismo nombre
y nacimiento) y fusiona la duplicada en la canónica reasignando sus
referencias — con conflicto de inscripción en el mismo evento rechazado con
mensaje accionable y TODO registro en una tabla de auditoría (RNF-16).

## Contexto

- `entries` tiene UNIQUE (event_id, person_id) e INV-04; `accounts` es 1:1 con
  persona (cascade); `team_user` tiene UNIQUE (team_id, person_id).
- Los resultados cuelgan de `entries`: siguen a la inscripción.

## Contratos públicos

- `FindDuplicateCandidates`: pares (canónica/duplicada sugerida) por documento
  exacto o nombre+nacimiento exactos.
- `MergePersons(canonicalUlid, duplicateUlid, actor)`: transaccional;
  reasigna entries sin conflicto, descarta memberships duplicados, elimina la
  persona duplicada (y su cuenta, con confirmación explícita en la UI) y deja
  fila de auditoría.
- Migración `person_merges`: quién, cuándo, canónica (FK) y snapshot de la
  duplicada (documento y nombre en texto — la evidencia del registro).
- Pantalla del directorio con permiso de lectura; fusionar exige
  `directory.write` con tcConfirm.

## Tareas

- [ ] Prueba roja: candidatos, fusión, conflicto, auditoría, permisos, reversibilidad.
- [ ] Migración + modelo + Actions + pantalla + ruta.
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] Los candidatos salen por documento y por nombre+nacimiento (prueba).
- [ ] La fusión reasigna inscripciones y respeta resultados (prueba).
- [ ] Conflicto (ambas inscritas en el mismo evento) → ValidationException con
      el evento nombrado y NADA persistido (prueba).
- [ ] Auditoría: fila en `person_merges` con actor, canónica y snapshot (prueba).
- [ ] Fusionar exige `directory.write`; ver exige `directory.view` (pruebas).
- [ ] Migración reversible probada.

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-29 | abierto | Creado como fase 2 de TQ-054; arranca al cerrar TQ-055. |
