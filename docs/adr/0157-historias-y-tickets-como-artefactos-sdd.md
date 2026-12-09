# ADR-0157: Historias y tickets como artefactos independientes del SDD

- **Estado:** Sustituida por [ADR-0158](0158-un-fichero-por-rf-y-tickets-con-una-sola-trazabilidad.md) (sin HU: el RF es la historia, en su fichero de `docs/requisitos/`; los tickets dicen su RF en un solo sitio)
- **Fecha:** 2026-12-04
- **Amplía:** ADR-0156 (especificaciones funcionales en `docs/specs/`)

## Contexto

`docs/historias-usuario.md` y `docs/tickets.md` reunían todo el backlog en dos documentos largos. Esa forma servía como inventario, pero no dejaba una unidad clara para revisar una historia, asignarle varios tickets o seguir la validación de un ticket concreto.

## Decisión

- Las historias viven en `docs/historias/`, con un fichero `HU-*.md` por historia.
- Los tickets viven en `docs/tickets/`, con un fichero `DOC-*.md` por ticket.
- Cada historia enlaza sus tickets relacionados y puede reunir varios.
- Cada ticket enlaza su historia cuando existe una relación directa; los tickets transversales se marcan como tales.
- `docs/historias-usuario.md` y `docs/tickets.md` se mantienen como índices de compatibilidad.
- Las specs siguen siendo la fuente del comportamiento; las historias expresan valor y los tickets concretan trabajo y validación.

## Consecuencias

Se puede revisar una unidad sin recorrer un documento monolítico y queda trazabilidad entre necesidad, especificación, ticket, ADR y evidencia. El flujo de cambios SDD (propuesta, delta de spec, diseño y tareas) sigue siendo opcional para cambios futuros; esta decisión ordena el backlog existente sin modificar código.
