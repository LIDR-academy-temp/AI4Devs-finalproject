# DOC-DB-01 — Migraciones SQLite recuperables

**Trazabilidad canónica**

- **Spec:** Trabajo transversal
- **RF:** —

**Tipo:** base de datos · **Estado:** pendiente y bloqueante · **Origen:** ADR-0020, RA-001 y RA-002.

**Objetivo:** evitar que una interrupción de migración impida arrancar o provoque pérdida de datos.

**Trabajo:** inventariar esquemas, hacer transacciones exclusivas, detectar migraciones parciales, conservar `user_version` y comunicar errores sin recomendar borrar la base.

**Aceptación:** actualizar desde cada versión admitida conserva spots, medios y recorridos; reintentar no genera columnas duplicadas; repetir v13 no cambia datos.

**Validación:** fixtures por versión, fallos inyectados, comparación de filas y actualización sobre una instalación de desarrollo.

## Relación con historias

- [HU-01](../historias/hu-01-ver-global-en-el-mapa.md)
- [HU-02](../historias/hu-02-crear-y-completar-un-spot.md)
