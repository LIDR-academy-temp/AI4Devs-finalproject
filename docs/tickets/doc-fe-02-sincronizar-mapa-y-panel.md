# DOC-FE-02 — Sincronizar mapa y panel

- **RF:** [RF-03](../requisitos/rf-03-crear-spots.md), [RF-08](../requisitos/rf-08-crear-un-spot-desde-el-mapa.md)
- **Estado:** en curso — parcialmente validado
- **Origen:** P28, P29, P31 y P35

**Objetivo:** que crear, editar, borrar, guardar o terminar una marcha actualice todas las vistas sin reiniciar.

**Trabajo:** centralizar `refrescar()`, mantener reintentos limitados, diferenciar datos ausentes de capas no pintadas y conservar el diagnóstico de P35.

**Aceptación:** mapa y panel coinciden tras cada operación; un fallo de lectura no deja una pantalla aparentemente vacía sin evidencia.

**Validación:** tests de estado, creación repetida, borrado, Guardados, cierre de marcha y prueba en release.
