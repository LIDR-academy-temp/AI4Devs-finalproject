# ADR-0006: Leer la galería del móvil sin copiar las fotos

- **Estado:** Sustituida por [ADR-0012](https://github.com/palices/daspot/blob/develop/docs/adr/0012-solo-medios-propios-y-album.md) (el índice de toda la galería vuelve como Global en [ADR-0015](0015-global-indice-de-la-galeria.md))
- **Fecha:** 2026-11-10
- **Sustituye a:** [ADR-0003](https://github.com/palices/daspot/blob/develop/docs/adr/0003-captura-camara-sistema-y-gps.md), [ADR-0004](https://github.com/palices/daspot/blob/develop/docs/adr/0004-copiar-fotos-a-documentos.md)

## Contexto

El PRD v2 redujo el MVP a ordenar las fotos que el usuario ya tiene, hechas con la cámara nativa, sin cámara propia y sin duplicar fotos.

## Decisión

- Leer la galería con **`expo-media-library`** usando la API nueva de SDK 58: `Query(...).exeForMetadata()` para fechas y tipos, y `Asset.getLocation()` para el GPS.
- **Referenciar** cada foto o vídeo por su identificador de la galería (en Android es un URI `content://` que sirve directamente para mostrarla); no se copia nada.
- Importar por **lotes de 50**, guardando tras cada lote hasta dónde se llegó (`importado_hasta`) para **reanudar** si se cierra la app.
- Pedir el permiso `ACCESS_MEDIA_LOCATION` en Android; sin él, la ubicación llega como 0,0 y se trata como "sin ubicación".
- La documentación no aclara si `creationTime` viene en segundos o milisegundos: un valor menor que 1e11 se interpreta como segundos.
- Se retiraron `expo-image-picker`, `expo-location` y `expo-file-system`.

## Consecuencias

- La app no ocupa espacio extra con las fotos.
- Expo Go para Android no puede leer la galería: obligó al development build ([ADR-0008](0008-development-build-local.md)).
- Importar toda la galería mezclaba fotos ajenas al uso de la app; se limitó a los medios propios ([ADR-0012](https://github.com/palices/daspot/blob/develop/docs/adr/0012-solo-medios-propios-y-album.md)) y más tarde el índice completo volvió como Global, separado de los spots ([ADR-0015](0015-global-indice-de-la-galeria.md)).

