# ADR-0017: Renombrar la app a DaSpot y sus identificadores

- **Estado:** Aceptada
- **Fecha:** 2026-11-11

## Contexto

La app dejó de ser solo de pesca: los spots pueden ser de cualquier tipo (fiestas, cumpleaños, eventos deportivos, reuniones). El nombre DaFishing ya no encajaba.

## Decisión

- Nombre visible **DaSpot**. Identificadores renombrados:

  | Identificador | Antes | Ahora |
  | --- | --- | --- |
  | `slug` y esquema de enlaces | `dafishing` | `daspot` |
  | Paquete Android / bundle iOS | `com.dafishing.app` | `com.daspot.app` |
  | Base de datos | `dafishing.db` | `daspot.db` |
  | Álbum de la galería | DaFishing | DaSpot |

- Textos genéricos, sin referencias a la pesca. "Salidas" pasa a llamarse **"visitas"**, también en el código.
- Regenerar `android/` desde cero (`prebuild --clean`), porque cambia el paquete.

## Consecuencias

- En el móvil se instala como **app nueva**; la antigua `com.dafishing.app` queda instalada con sus datos hasta que el usuario la borre.
- La base de datos y el álbum nuevos empiezan vacíos.
- La carpeta del repositorio sigue llamándose `dafishing`, y la rama `feat/captura-foto-gps`.
- Logo nuevo, genérico ([ADR-0024](https://github.com/palices/daspot/blob/develop/docs/adr/0024-iconos-generados-desde-svg.md)).


