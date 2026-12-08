# ADR-0153: La SpotCam, con su adaptador de cámara; el silencio, por un caso de uso

- **Estado:** Aceptada; el código, en la etapa 2 del plan de la [síntesis n.º 3](https://github.com/palices/daspot/blob/develop/docs/reports/2026-12-03/synthesis-review.md)
- **Fecha:** 2026-12-03
- **Sustituye en parte a:** [ADR-0113](0113-spotcam-camara-dentro-de-daspot.md) («Capas»: la cámara como «pieza de interfaz» que usa `expo-camera` y «no toca la base de datos»; y que el silencio lo guarda la SpotCam)
- **Cierra lo pendiente de:** [ADR-0113](0113-spotcam-camara-dentro-de-daspot.md) (el GPS en el fichero de las fotos) y [ADR-0083](https://github.com/palices/daspot/blob/develop/docs/adr/0083-nivel-del-seguimiento-del-gps.md) (la posición de la foto hecha desde DaSpot)
- **Amplía:** [ADR-0152](0152-capas-reales-y-puertos-implicitos-hasta-publicar.md) (`CamaraPort`)
- **PRD:** «Arquitectura» ([prd.md](../prd.md)), RF-04 y RF-17
- **Revisión:** COD-030, ARQ-004 y ARQ-009 (punto 8) de la [revisión de código y arquitectura n.º 3](https://github.com/palices/daspot/blob/develop/docs/reports/2026-12-03/synthesis-review.md)

## Contexto

La SpotCam tenía tres descripciones distintas:

- el PRD la dibuja como un adaptador de salida con `CamaraPort` («SpotCam · expo-camera»);
- ADR-0113 dice que es «una pieza de interfaz» que «no toca la base de datos»;
- el código es un componente de 520 líneas (`src/componentes/SpotCam.tsx`) que usa `expo-camera` directamente (la vista, los permisos, la foto, el vídeo y el zoom), guarda el silencio en SQLite (`useSQLiteContext`, `guardarAjuste` y `leerAjusteAlMomento` de `db.ts`) y recibe el tipo de ubicación de `expo-location`. Además lleva dentro los gestos del pellizco y el giro de los controles (COD-030).

Decisiones del usuario (2026-12-03), entre las opciones de la síntesis n.º 3 (sección 8):

- **Dónde va la SpotCam:** como en el PRD, un módulo de cámara aparte y el componente solo pinta. (La otra opción era dejarla como componente de interfaz, sin base de datos, y corregir el PRD.)
- **La posición de las fotos de la SpotCam:** como ahora. Cada foto usa su propia posición al disparar (no la de la línea de «Sígueme») y se guarda solo en DaSpot, sin escribir el GPS en el fichero (EXIF).

## Decisión

### El adaptador de la cámara: `src/camara.tsx`

Es el único fichero que importa `expo-camera`. Da:

- **`VistaCamara`:** la imagen de la cámara (`CameraView`), con lo que pide el parche de ADR-0113: `TextureView`, `onResponsiveOrientationChanged` y el zoom mínimo y máximo de la cámara;
- **`useCamara()`**, que cumple `CamaraPort` (en `src/puertos.ts`, sin Expo):
  - los permisos de la cámara y del micrófono (pedirlos y saber si se negaron para siempre);
  - hacer una foto (con o sin el clic) y grabar y parar un vídeo (con su máximo de segundos);
  - el zoom mínimo y máximo, el gran angular y la cámara frontal;
  - cómo está girado el móvil.
  Lo hecho sale como un tipo propio (`Captura`: el fichero, si es foto o vídeo y su duración), no como el de `expo-camera`.

`VistaCamara` es la única pieza de un adaptador que importa directamente un componente: es la imagen de la cámara, que solo se puede pintar en la pantalla.

### El componente: `src/componentes/SpotCam.tsx`

Solo pinta: los controles, sus estados (foto o vídeo, flash, zoom elegido, grabando) y sus avisos. Usa `VistaCamara` y `useCamara()` y no importa `expo-camera`, `expo-sqlite` ni `db.ts`. Su aspecto y su comportamiento no cambian.

### La lógica, aparte y con pruebas

Lo que la SpotCam calcula va a la presentación pura (ADR-0152), en `src/controlesCamara.ts`, con su prueba con Node, como `visor.ts`:

- el zoom del pellizco y de los botones (qué valor es 0,5×, 1×, 2× y 3× con el mínimo y el máximo de la cámara, y qué número se enseña);
- el giro de los controles según cómo esté el móvil.

### El silencio

Lo lee y lo guarda un caso de uso de ajustes, `src/ajustes.ts`, que la SpotCam usa como cualquier caso de uso. La clave sigue siendo `spotcam_silencio` en la tabla `ajustes`, así que no se pierde lo elegido. Es el comienzo del registro de ajustes de COD-016 (etapa 5), al que irán después el tutorial y los avisos.

### La posición de las fotos

- Al disparar, la posición la pide el caso de uso con `UbicacionPort` (ADR-0152), como hoy `posicionParaCaptura`. Es la del móvil en ese momento (o la última conocida, si el GPS tarda más de 8 s), no la de la línea de «Sígueme». Así cierra lo pendiente de ADR-0083.
- **El GPS no se escribe en el fichero de la foto:** se guarda solo en DaSpot. Otras apps (Google Fotos) no lo ven, y la ubicación no viaja con la foto si se comparte (privacidad). Así cierra lo pendiente de ADR-0113.

## Alternativas consideradas

- **La SpotCam como componente de interfaz sin base de datos (ADR-0113, corrigiendo el PRD):** menos trabajo, pero `expo-camera` seguiría repartido por el componente, y cambiar de librería (por ejemplo, a `react-native-vision-camera`, que ADR-0113 deja abierta) obligaría a tocar toda la SpotCam.
- **Un puerto también para la vista de la cámara:** no hay forma de pintar la imagen de la cámara sin un componente de su librería; esconderlo tras otro componente sería lo mismo con un nombre más.
- **Usar la posición de la línea de «Sígueme» para la foto:** cuadraría mejor con la línea, pero solo con «Sígueme» en marcha; el usuario prefirió que siga como ahora.
- **Escribir el GPS en el EXIF:** otras apps la verían, pero la ubicación viajaría con cada foto compartida.

## Consecuencias

- La SpotCam queda como dice el PRD: un adaptador con `CamaraPort`. Corrige ARQ-004 en la cámara y el punto 8 de ARQ-009 (el PRD y este ADR ya coinciden; el código, en la etapa 2).
- **Pendiente en el código (etapa 2):** `src/camara.tsx`, `src/controlesCamara.ts` y su prueba, `src/ajustes.ts`, y la SpotCam sin `expo-camera`, `expo-sqlite` ni `db.ts`. Como cambia a la vez la cámara y su parche, hay que probarla entera en el S25 (foto, vídeo, flash, zoom, frontal, silencio, giro y la foto a medias de RA-005).
- **Al actualizar `expo-camera`,** su parche se revisa igual (ADR-0113); ahora solo afecta a `src/camara.tsx`.
- T32 ya no tiene pendiente el GPS en el EXIF: no se escribe.

