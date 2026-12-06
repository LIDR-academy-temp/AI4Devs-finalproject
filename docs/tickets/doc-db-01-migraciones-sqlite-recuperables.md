# DOC-DB-01 — Migraciones SQLite recuperables

- **RF:** Transversal
- **Estado:** pendiente
- **Tipo:** base de datos
- **Origen:** ADR-0020, RA-001 y RA-002

**Objetivo:** evitar que una interrupción de migración impida arrancar o provoque pérdida de datos.

**Trabajo:** inventariar esquemas, hacer transacciones exclusivas, detectar migraciones parciales, conservar `user_version` y comunicar errores sin recomendar borrar la base.

**Aceptación:** actualizar desde cada versión admitida conserva spots, medios y recorridos; reintentar no genera columnas duplicadas; repetir v13 no cambia datos.

**Validación:** fixtures por versión, fallos inyectados, comparación de filas y actualización sobre una instalación de desarrollo.
