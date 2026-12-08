# DOC-BE-01 — Backend de mini webs

- **RF:** [RF-12](../requisitos/rf-12-publicar-una-mini-web.md), [RF-13](../requisitos/rf-13-gestionar-lo-publicado.md), [RF-14](../requisitos/rf-14-ver-la-mini-web-sin-instalar.md), [RF-15](../requisitos/rf-15-subida-que-no-se-pierde.md)
- **Estado:** pendiente
- **Tipo:** backend
- **Prioridad:** alta
- **Origen:** RF-12 a RF-15 y `docs/specs/spec-mini-web.md`

**Objetivo:** publicar un spot sin instalar la app receptora.

**Trabajo:** definir OpenAPI, identidad, publicaciones D1, objetos R2, límites de tamaño y duración, autorización de subidas, retirada, reanudación e idempotencia.

**Aceptación:** una identidad no confirmada no publica; nadie modifica publicaciones ajenas; se rechazan límites antes de subir; la ubicación se oculta por defecto; retirar elimina el contenido; reintentar no duplica archivos.

**Validación:** pruebas de autorización, límites, interrupciones, retirada, privacidad, costes y flujo completo app–Worker–D1–R2.
