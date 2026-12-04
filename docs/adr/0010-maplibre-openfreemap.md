# ADR-0010: Mapa con MapLibre y teselas de OpenFreeMap

- **Estado:** Aceptada
- **Fecha:** 2026-11-11
- **Sustituye a:** [ADR-0005](https://github.com/palices/daspot/blob/develop/docs/adr/0005-mapa-react-native-maps.md)

## Contexto

En el development build, Google Maps exige una clave propia con cuenta de facturación. El PRD ya proponía MapLibre, con mapas offline y MapTiler.

## Decisión

- Usar **`@maplibre/maplibre-react-native` 11** (`Map`, `Camera`, `GeoJSONSource`, `Layer`), con el agrupado al alejar del propio `GeoJSONSource` (`cluster`).
- Teselas y estilo de **OpenFreeMap** (`https://tiles.openfreemap.org/styles/liberty`), sin clave ni registro, en desarrollo y beta.
- Para producción, **MapTiler**: garantía de servicio, vista satélite y mapas offline. Cambiar de proveedor es cambiar `ESTILO_MAPA` en `src/tema.ts`.

## Alternativas consideradas

- **Clave de Google Maps:** apenas cambia el código, pero exige Google Cloud con facturación y no permite mapas offline en apps de terceros.
- **Alojar las teselas (Protomaps):** sin dependencias externas, pero más trabajo de operación.

## Consecuencias

- Sin claves ni cuentas para desarrollar.
- OpenFreeMap no tiene garantía de servicio ni vista satélite.
- Las fuentes de los textos del mapa deben existir en el estilo (`Noto Sans Bold`).
- Cargar el estilo exige que el móvil tenga la fecha correcta: con la fecha mal falla con `Trust anchor for certification path not found`.

