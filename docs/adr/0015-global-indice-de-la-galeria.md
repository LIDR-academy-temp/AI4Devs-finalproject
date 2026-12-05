# ADR-0015: Global como índice de toda la galería, separado de los spots

- **Estado:** Sustituida en parte por [ADR-0030](https://github.com/palices/daspot/blob/develop/docs/adr/0030-global-un-spot-mas.md) (cómo se muestra Global en el mapa y en la pantalla inicial)
- **Fecha:** 2026-11-11
- **Sustituye a:** [ADR-0012](https://github.com/palices/daspot/blob/develop/docs/adr/0012-solo-medios-propios-y-album.md) (en lo que se ve en Global); recupera la lectura de la galería de [ADR-0006](0006-leer-galeria-sin-copiar.md)

## Contexto

El usuario aclaró que Global debe mostrar en el mapa **todas** las fotos y vídeos geolocalizados de la galería en cuanto da permiso, y que Global y los spots son cosas distintas.

## Decisión

- Tabla **`galeria`** con un índice de toda la galería (identificador, tipo, ubicación, fecha y duración), aparte de los medios de los spots. Base de datos v5, con migración **no destructiva** para conservar los spots.
- **Importación en segundo plano** en el proveedor `ImportacionGaleria`, montado en `_layout.tsx` tras el permiso:
  - se ejecuta al abrir la app y cada vez que vuelve a primer plano;
  - es incremental y reanudable, con la misma marca que en [ADR-0006](0006-leer-galeria-sin-copiar.md);
  - con acceso parcial a la galería relee todo lo permitido;
  - expone el progreso y una `version` que sube cada 500 fotos y al terminar, para que las pantallas recarguen.
- Lo capturado desde la app se añade a `galeria` en el acto, sin esperar a la importación.
- Global no tiene botón "Añadir": ya lo incluye todo.

## Consecuencias

- El mapa de Global enseña desde el primer día todas las fotos con ubicación, agrupadas al alejar.
- Las fotos de la cámara nativa **no entran solas** en los spots. El PRD v4 deja esa opción para la fase 2.
- La primera importación de una galería grande tarda varios minutos en un móvil de gama media con la versión de desarrollo.

