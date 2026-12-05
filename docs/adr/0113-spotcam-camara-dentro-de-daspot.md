# ADR-0113: SpotCam, la cámara dentro de DaSpot, en el sitio del mapa

- **Estado:** Aceptada; sin comprobar en el móvil; sustituida en parte por [ADR-0142](https://github.com/palices/daspot/blob/develop/docs/adr/0142-elegir-un-spot-lo-pone-en-marcha-y-bocadillo-de-la-camara.md) (con la SpotCam abierta, la fila solo tiene «← Volver al mapa») y por [ADR-0153](0153-spotcam-con-adaptador-de-camara.md) (la cámara, en su adaptador con `CamaraPort`, y el silencio, por un caso de uso; el GPS no se escribe en el fichero)
- **Fecha:** 2026-11-25
- **Sustituye en parte a:** [ADR-0043](https://github.com/palices/daspot/blob/develop/docs/adr/0043-spot-o-ruta-en-marcha-y-accesos-del-icono.md) (el acceso «Foto en «X»» abría la cámara del sistema), [ADR-0048](https://github.com/palices/daspot/blob/develop/docs/adr/0048-notificacion-fija-de-la-marcha.md) (la Foto de la notificación abría la app Cámara) y [ADR-0096](https://github.com/palices/daspot/blob/develop/docs/adr/0096-sin-boton-de-video-en-spots-y-rutas.md) (Foto abría la app Cámara y Global tenía Vídeo)
- **Amplía:** [ADR-0011](0011-arquitectura-por-capas.md) (la cámara sale del caso de uso), [ADR-0067](0067-mapa-con-panel-deslizante.md) (el mapa con su panel) y [ADR-0082](0082-sigueme-grabar-el-recorrido-con-el-gps.md) (Foto también sigue)
- **Idea:** [T32](https://github.com/palices/daspot/blob/develop/docs/to-do/T32-spotcam-camara-integrada-en-daspot.md)
- **PRD:** RF-04, RF-17, «Fotos y vídeos desde DaSpot, con la SpotCam» y «SpotCam, la cámara dentro de DaSpot»

## Contexto

Foto abría la app Cámara del móvil (`STILL_IMAGE_CAMERA`, ADR-0096) y, en Global y en la tarjeta «En marcha», la pantalla de cámara del sistema (`ImagePicker.launchCameraAsync` de `expo-image-picker`, desde ADR-0012). En los dos casos se salía de DaSpot. El usuario quiere una experiencia inmersiva: hacer la foto **sin salir de DaSpot**, con una cámara propia, la **SpotCam**, y fomentar su uso. Lo hecho con la cámara del móvil se tiene que seguir registrando (ADR-0043).

El PRD dejaba la cámara propia para la fase 2 («solo si se valida»); el usuario la adelanta como tarea prioritaria. El PRD se actualizó antes que el código.

Decisiones del usuario (2026-11-25), entre las opciones que se le propusieron (H1):

- **cuándo:** dentro de un spot, una ruta o Global, **al pulsar Foto**. El mapa se cambia por la cámara y los botones del mapa desaparecen. La fila del spot sigue abajo y Foto pasa a ser **Mapa**, que vuelve al mapa;
- **en horizontal:** ~~la fila del spot va a la izquierda y gira la pantalla~~ (primera decisión, cambiada tras probarla en el S25). **La pantalla no gira y nada cambia de sitio**: los controles siguen abajo y solo giran los iconos, los números del zoom, la miniatura y el logo, «al igual que en el Samsung». **FOTO · VÍDEO no giran**: según el idioma, las palabras pueden ser largas y no cabrían de lado;
- **foto o vídeo:** pestañas **FOTO · VÍDEO** encima del disparador, como en la cámara de Samsung o del iPhone; disparador blanco en foto y rojo en vídeo;
- **controles:** flash, cámara frontal, zoom (pellizcar y botones 1×, 2× y 3× si la cámara llega, y 0,5× si el móvil tiene gran angular) y la miniatura de lo último, que abre el visor;
- **dónde va cada uno, «como Samsung»:** flash arriba a la derecha; zoom encima de las pestañas; miniatura a la izquierda del disparador y frontal a su derecha; todos en círculos oscuros semitransparentes (ADR-0028);
- **logo «SpotCam»** arriba a la izquierda: «Spot» del logo de DaSpot (con la chincheta en la «o») y «Cam», todo en blanco, en una píldora oscura como los demás controles. Gira con el móvil. Más adelante puede abrir opciones;
- **sin saltos:** al girar el móvil o al pasar de foto a vídeo no se tiene que ver el mapa de fondo;
- **silencio:** un botón con un altavoz a la izquierda del flash quita el clic de la foto (solo el clic: los vídeos se siguen grabando con sonido). Se recuerda de una vez a otra, también tras cerrar la app. El parpadeo de la imagen al disparar se queda;
- **tras la foto o el vídeo:** se sigue en la cámara, con la miniatura al día y un aviso breve;
- **dónde más abre la SpotCam:** Foto y Vídeo de Global (sobra su botón Vídeo), la Foto de la notificación fija, la de los accesos del icono y la Foto y el Vídeo de la tarjeta «En marcha». Llevan al mapa, dentro de lo que está en marcha, con la cámara abierta;
- **la app Cámara del móvil:** ya no se abre desde DaSpot. Lo que se haga con ella fuera sigue entrando por la hora en lo que está en marcha.

## Decisión

### Librería: `expo-camera`

- `expo-camera` (`CameraView`, SDK 58, sobre CameraX en Android), del propio SDK de Expo: compatible con React Native 0.88 y la nueva arquitectura sin dependencias de terceros. Hace foto y vídeo, flash y luz fija, cámara frontal y zoom.
- **Sin los lectores de Google:** `expo-camera` trae de fábrica el lector de códigos de barras (ML Kit y Google Play services) y el escáner de documentos. DaSpot no los usa y no deben entrar en el APK (privacidad, S13 y S18). El plugin `plugins/withCamaraSinEscaneres.js` pone en `gradle.properties` `expo.camera.barcode-scanner-enabled=false` y `expo.camera.document-scanner-enabled=false`.
- **Se compila desde el código** (`expo.autolinking.android.buildFromSource`), como `expo-image`: sin eso, ni las dos propiedades ni el parche entran en el APK.
- **Parche** (`patches/expo-camera+58.0.14.patch`):
  - `onCameraReady` manda el zoom mínimo y máximo de la cámara (`minZoom` y `maxZoom`). Sin ellos no se sabe qué valor de `zoom` es 2×;
  - el zoom ya no se queda en 1× como mínimo: deja bajar hasta el mínimo de la cámara (el gran angular, si CameraX lo da). `zoom` 0 sigue siendo 1×;
  - el vídeo también sigue la orientación del móvil (antes solo la foto), para que un vídeo grabado en horizontal no salga girado;
  - en Android, `onResponsiveOrientationChanged` avisa de cómo está girado el móvil (`portrait`, `landscapeLeft`…) aunque la pantalla siga en vertical; sale del `OrientationEventListener` que la cámara ya usa para girar las fotos. `expo-camera` solo lo daba en iOS;
  - sin el clic (`shutterSound: false`), la foto no suena, salvo donde la ley obliga a que suene (Japón, Corea…): desde Android 13, `MediaActionSound.mustPlayShutterSound()`. Allí el botón de silencio no lo quita;
  - la imagen de la cámara va en un `TextureView` (`ImplementationMode.COMPATIBLE`) y no en un `SurfaceView`: el `SurfaceView` abre un hueco en la ventana y, mientras la cámara se vuelve a preparar (al pasar de foto a vídeo), por el hueco se veía el `SurfaceView` del mapa. Con el `TextureView` la imagen va dentro de la pantalla, sobre el fondo negro. Gasta algo más de batería y puede dar un poco más de retardo en la imagen.
- Se quita `expo-image-picker`: ya no hace falta. Los permisos de cámara y micrófono los declara el plugin de `expo-camera`, con los mismos textos.
- **Alternativa descartada,** `react-native-vision-camera` (la que nombraba el PRD): más control, pero sin garantía de que funcione con React Native 0.88 y fuera del SDK. Si hace falta, se cambia el adaptador.

### Capas

- `src/diario.ts` deja de importar `expo-image-picker`: `hacerCaptura` y `abrirCamaraDelMovil` se van. El caso de uso nuevo, `guardarCaptura`, recibe el fichero que hizo la cámara (foto o vídeo y su duración), lo guarda en el álbum DaSpot y lo asigna como antes. `posicionParaCaptura` pide la posición al pulsar el disparador.
- La cámara es una pieza de interfaz: `src/componentes/SpotCam.tsx`, con `expo-camera`. No toca la base de datos: avisa con `onCaptura` y el mapa llama al caso de uso. (Se probó `expo-screen-orientation` para girar la pantalla; se quitó al decidir que la pantalla no gira.)
- La ubicación sigue en `diario.ts` (`expo-location`): sacarla es la etapa 2 de la revisión de código n.º 2 (COD-001).

### En el mapa (`src/app/index.tsx`)

- Estado `spotCam` (`modo`, `en`: el spot, ruta o Global, y `vez`, que la vuelve a montar con cada petición). Solo se abre dentro de un spot, una ruta o Global (`dentroDeSpot`) y se cierra al salir de él, con Mapa, con Atrás y si cambia lo elegido.
- **Cerrar no la quita si hay una foto a medias** (hallazgo 2 de [RA-005](https://github.com/palices/daspot/blob/develop/docs/revision-adversarial/RA-005-spotcam.md)): si el `CameraView` se desmonta mientras CameraX procesa la foto, la foto se pierde sin aviso. Al cerrarla, `spotCam` pasa a `cerrada` y deja de verse en el acto (opacidad 0, sin recibir toques), pero sigue montada hasta que la SpotCam avisa (`onOcupada`) de que la foto acabó; entonces se quita.
- **Foto** (`fotosEn`) sigue igual hasta poner en marcha y seguir (ADR-0082) y, en vez de la app Cámara, abre la SpotCam. En Global no pone nada en marcha, como antes. El aviso «te sigo…» ya no espera a volver de la Cámara: sale en el acto. Desde la fila de lo que está en marcha, **fuera** de él, primero se entra en él (`irASpot`), como desde la ficha: la SpotCam solo se abre dentro (hallazgo 1 de RA-005; antes no hacía nada).
- **Foto y Vídeo de la ficha** de un spot (o de Global) entran en él y abren la SpotCam en foto o en vídeo, sin ponerlo en marcha (como antes: lo hecho va directo a ese spot).
- **Lo hecho** va al spot, ruta o Global en el que se estaba al disparar; los avisos, los de siempre (`captura.aSpot`…), encima de los controles de la SpotCam.
- Con la SpotCam abierta se ocultan los botones del mapa (logo, idioma, + y −, antena, velocímetro, capas, brújula, centrar), sus menús, la pista y la franja de créditos (no se ve el mapa). El mapa sigue montado debajo.
- La SpotCam ocupa el sitio del mapa hasta el panel, también con el móvil girado.
- **Orientación:** `app.json` sigue en `portrait` y la pantalla no gira nunca, tampoco con la SpotCam.
- **La cámara solo está encendida** con el mapa a la vista y nada encima: al ir a otra pantalla (ver), al abrir el visor o el diálogo de «Empezar», se apaga y vuelve al regresar, con la SpotCam como estaba (foto o vídeo, flash, zoom). Con una foto a medias, se apaga cuando acaba (`montada = activa || disparando`, hallazgo 2 de RA-005).
- **Guardar lo hecho** (hallazgo 3 de RA-005; antes, una sola cola que esperaba al GPS de cada foto antes de copiar la siguiente al álbum y releía el mapa entero tras cada una): `guardarCaptura` pasa al álbum en orden y en el acto (`enOrdenAlAlbum`), espera al GPS de cada captura a la vez que las demás (como mucho 8 s desde el disparo o el final del vídeo) y escribe en la base de una en una (`enOrdenALaBase`: SQLite no admite dos transacciones a la vez). El mapa se relee una vez, al acabar la última (`capturasPorGuardar`).
- **Lint:** el lint del React Compiler se saltaba `PantallaMapa` por un `try/finally` de la cámara antigua; sin él la analiza y avisa de código anterior. El compilador no está activado al compilar y se salta la pantalla igualmente (tiene `eslint-disable` de exhaustive-deps), así que `preserve-manual-memoization` y `refs` se desactivan solo en `index.tsx`, con el motivo arriba del fichero ([P7](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P7-lint-del-react-compiler.md)).
- **Atrás** cierra la SpotCam y deja el mapa del spot. Grabando, Atrás solo para el vídeo, que se guarda. Si se cierra grabando (Mapa, ✕, otra pantalla), el vídeo se para y se guarda igual (CameraX lo cierra como «fuente inactiva»).
- **Enlaces:** `irAlMapa` acepta `camara=1` (o `camara=video`): entra en el spot y abre la SpotCam en foto (o en vídeo). La notificación, los accesos del icono y la tarjeta «En marcha» activan antes «Sígueme» si falta (como antes) y van al mapa con él. Los enlaces de fuera, `daspot://mapa?…`, **no** lo pasan (`src/app/mapa.tsx`): otra app no puede encender la cámara de DaSpot (S18).

### La SpotCam (`src/componentes/SpotCam.tsx`)

- **Permisos:** el de la cámara al abrirla; el del micrófono, la primera vez que se pasa a VÍDEO (sin él, el vídeo se graba sin sonido). Sin el de la cámara, un aviso con «Permitir» o, si se negó para siempre, «Abrir ajustes».
- **Foto:** `takePictureAsync` y, a la vez, la posición. **Vídeo:** `recordAsync` con un máximo de 60 s (PRD); el disparador pasa a cuadrado rojo y arriba sale el tiempo grabado. Durante la grabación no se cambia de pestaña ni de cámara.
- **Guardar:** se puede hacer la siguiente foto sin esperar a que se guarde la anterior; llegan al álbum en orden (ver «En el mapa»).
- **Flash:** automático → encendido → apagado. En vídeo, encendido es la luz fija.
- **Silencio:** `takePictureAsync({ shutterSound: !silencio })`. Se guarda en `ajustes` (`spotcam_silencio`), como el tema del mapa; es lo único que la SpotCam guarda. El clic ya no sonaba con el volumen multimedia a cero (`expo-camera` lo mira).
- **Zoom:** pellizcar con dos dedos y botones del gran angular (si el mínimo es menor que 1), 1×, 2× y 3× (los que alcance el máximo de la cámara); el botón elegido dice el zoom real («1,4×»). Se vuelve a 1× al cambiar de cámara.
- **Miniatura:** lo último hecho en esta SpotCam o, antes, lo último del spot o ruta. Abre el visor con las fotos del spot (en Global, con lo hecho en esta SpotCam). `guardarCaptura` avisa (`enElAlbum`) en cuanto está en el álbum, antes de esperar al GPS (hasta 8 s desde el disparo): la miniatura sale enseguida.
- **Con el móvil girado,** nada cambia de sitio: con `onResponsiveOrientationChanged`, el flash, los números del zoom, la miniatura, el botón de la frontal, el tiempo de grabación y el logo giran 90° (en 220 ms) para verse derechos. Boca abajo cuenta como vertical. El logo y el tiempo, más anchos que altos, se apartan lo justo para no salirse por arriba.
- **Logo:** `assets/marca-spotcam.png`, que genera `npm run iconos` del `logo-daspot.svg` (recortado sin «Da») y «Cam» en Montserrat Bold, la letra que más se parece a la del logo (hace falta tenerla instalada al generarlo). Por ahora no hace nada al tocarlo.
- **Sin permiso de la cámara:** en el sitio de la imagen, el motivo y «Permitir la cámara» (o «Abrir ajustes» si se negó para siempre).
- **Textos** nuevos en `src/textos/`, en los 7 idiomas: las pestañas, Mapa y los nombres para quien no ve. El aviso tras guardar es el de siempre (`captura.aSpot`…).

## Consecuencias

- Se hace la foto y el vídeo sin salir de DaSpot, y Foto ya no lleva a otra app. Lo de la cámara del móvil sigue entrando por la hora.
- **Calidad:** una cámara propia no llega al procesado de la app Cámara del fabricante (HDR, modo noche). CameraX lo da en parte en algunos móviles con sus extensiones; sin comprobar en el S25 ni en el OPPO.
- **Las fotos de la SpotCam no llevan el GPS dentro del fichero:** la ubicación se guarda en DaSpot, como hasta ahora con las fotos situadas por «Sígueme». Si se quiere que otras apps (Google Fotos) la vean, hay que escribirla en el EXIF: está pendiente de decidir con el usuario (privacidad).
- **Pendiente** (fase 2 del PRD): disparar con los botones de volumen y abrir desde la pantalla de bloqueo.
- **Al actualizar `expo-camera`** hay que revisar el parche.
- **El menú de desarrollo** («Runtime version…») sale al agitar el móvil, y al girarlo rápido a veces cuenta como agitar. Solo pasa en la versión de desarrollo; en la release no existe.
- La consulta `<queries>` de `plugins/withConsultasAndroid` para abrir la app Cámara ya no se usa; se deja porque también atiende los ajustes de notificaciones.
- `PantallaMapa` crece (COD-002), aunque la cámara va en su propio componente.

