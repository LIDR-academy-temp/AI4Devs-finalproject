# E5 — Interacción social

**Objetivo:** Que el buceador pueda dar "me gusta" y guardar favoritas.

| Campo | Valor |
|---|---|
| Requisitos | RF-37 a RF-42 |
| Jobs-to-be-done | JTBD-5 |
| Historias | 6 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-47](./HU-47-dar-me-gusta.md) *(Fase 2)* | Como **buceador**, quiero dar "me gusta" a una inmersión de otro para valorarla. | RF-37, RF-38, RF-40 |
| [HU-48](./HU-48-quitar-me-gusta.md) *(Fase 2)* | Como **buceador**, quiero quitar mi "me gusta" para corregir mi valoración. | RF-37, RF-38 |
| [HU-49](./HU-49-guardar-favorita.md) *(Fase 2)* | Como **buceador**, quiero guardar como favorita una inmersión de otro para recuperarla cuando planifique un viaje. | RF-39, RF-40 |
| [HU-50](./HU-50-quitar-favorita.md) *(Fase 2)* | Como **buceador**, quiero quitar una inmersión de favoritas para mantener mi lista al día. | RF-39 |
| [HU-51](./HU-51-listado-favoritas.md) *(Fase 2)* | Como **buceador**, quiero consultar mi listado de favoritas para volver a las inmersiones que me interesan. | RF-41 |
| [HU-52](./HU-52-favoritas-no-disponibles.md) *(Fase 2)* | Como **buceador**, quiero que mis favoritas no muestren inmersiones que ya no están disponibles para no encontrar contenido inaccesible. | RF-42 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿El administrador puede usar la aplicación como un buceador? | **Sí** (RF-48). |
| Q-2 | ¿En qué orden se listan las favoritas? | **Primero la guardada más recientemente** (RF-41). |
| Q-3 | ¿Son privadas las favoritas? | **Sí** (RF-39). |
| Q-4 | Al volver a mostrarse una oculta o desbloquear al autor, ¿reaparece en favoritas con sus «me gusta»? | **Sí** (RF-42). |
| Q-5 | ¿Se pueden filtrar las favoritas? | **No.** Fuera de alcance MVP. |
