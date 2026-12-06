# DOC-GPS-01 — Mostrar pérdida de señal sin perder la ruta

**Trazabilidad canónica**

- **Spec:** [spec-sigueme.md](../specs/spec-sigueme.md)
- **RF:** RF-18

**Historia:** HU-06 · **Origen:** P26, P30 y ADR-0107 · **Estado:** implementado; falta cerrar comprobación del aviso.

**Objetivo:** separar una pérdida de señal de una interrupción de la grabación.

**Aceptación:** posiciones de baja precisión se conservan; el tramo se marca como sin señal; el panel avisa y no se dibuja precisión falsa.

**Validación:** salida con pantalla apagada, ahorro de batería, pérdida de satélites y recuperación de señal.

## Relación con historias

- [HU-03](../historias/hu-03-registrar-una-salida.md)
- [HU-06](../historias/hu-06-entender-una-ruta-con-perdida-de-senal-gps.md)
