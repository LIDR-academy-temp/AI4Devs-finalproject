# HU-06 — Entender una ruta con pérdida de señal GPS

**Como** persona que graba una salida, **quiero** distinguir un tramo sin señal de una grabación perdida, **para** interpretar correctamente mi recorrido.

**Criterios de aceptación**

- Las posiciones siguen guardándose aunque tengan poca precisión.
- El tramo sin señal aparece con el estilo acordado.
- El panel avisa mientras la última señal sea insuficiente.
- La línea no inventa una precisión que el móvil no tenía.

**Estado:** implementado; falta confirmar todos los avisos en móvil. **Fuentes:** P26 y P30; ADR-0107.

## Tickets relacionados

- [DOC-GPS-01](../tickets/doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md)
