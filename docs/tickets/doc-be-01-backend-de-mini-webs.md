# DOC-BE-01 — Backend de mini webs

**Trazabilidad canónica**

- **Spec:** [spec-mini-web.md](../specs/spec-mini-web.md)
- **RF:** RF-12 a RF-15

**Tipo:** backend · **Estado:** pendiente · **Prioridad:** alta · **Origen:** RF-12 a RF-15 y `docs/specs/spec-mini-web.md`.

**Objetivo:** publicar un spot sin instalar la app receptora.

**Trabajo:** definir OpenAPI, identidad, publicaciones D1, objetos R2, límites de tamaño y duración, autorización de subidas, retirada, reanudación e idempotencia.

**Aceptación:** una identidad no confirmada no publica; nadie modifica publicaciones ajenas; se rechazan límites antes de subir; la ubicación se oculta por defecto; retirar elimina el contenido; reintentar no duplica archivos.

**Validación:** pruebas de autorización, límites, interrupciones, retirada, privacidad, costes y flujo completo app–Worker–D1–R2.

## Relación con historias

- Ticket transversal: se valida contra el PRD, las specs y los ADR correspondientes.
