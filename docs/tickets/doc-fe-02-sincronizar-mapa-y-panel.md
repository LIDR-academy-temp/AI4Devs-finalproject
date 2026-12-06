# DOC-FE-02 — Sincronizar mapa y panel

**Trazabilidad canónica**

- **Spec:** [spec-spots.md](../specs/spec-spots.md)
- **RF:** RF-03 / RF-08

**Historia:** HU-04 · **Origen:** P28, P29, P31 y P35 · **Estado:** parcialmente validado.

**Objetivo:** que crear, editar, borrar, guardar o terminar una marcha actualice todas las vistas sin reiniciar.

**Trabajo:** centralizar `refrescar()`, mantener reintentos limitados, diferenciar datos ausentes de capas no pintadas y conservar el diagnóstico de P35.

**Aceptación:** mapa y panel coinciden tras cada operación; un fallo de lectura no deja una pantalla aparentemente vacía sin evidencia.

**Validación:** tests de estado, creación repetida, borrado, Guardados, cierre de marcha y prueba en release.

## Relación con historias

- [HU-02](../historias/hu-02-crear-y-completar-un-spot.md)
- [HU-04](../historias/hu-04-mantener-mapa-y-panel-sincronizados.md)
