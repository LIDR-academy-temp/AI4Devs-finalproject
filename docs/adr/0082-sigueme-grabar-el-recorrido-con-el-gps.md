# ADR-0082: «Sígueme», grabar el recorrido con el GPS en una ruta o un spot

- **Estado:** Aceptada; sin comprobar en el móvil. Sustituida en parte por [ADR-0083](https://github.com/palices/daspot/blob/develop/docs/adr/0083-nivel-del-seguimiento-del-gps.md): los valores fijos de la grabación (15 s, 25 m, 50 m de precisión y 10 m al simplificar) pasan a depender del nivel que elige el usuario. Y por [ADR-0084](0084-guardar-todas-las-posiciones-y-precision-de-la-linea.md): se guardan todas las posiciones (no solo los puntos aceptados), y la línea se saca de ellas con la precisión de cada ruta. Y por [ADR-0115](https://github.com/palices/daspot/blob/develop/docs/adr/0115-fotos-y-videos-por-separado-en-las-cifras.md): la cifra acaba en «7 fotos» solo si no hay vídeos; si los hay, «9 fotos y vídeos».
- **Fecha:** 2026-11-16
- **Sustituye en parte a:** [ADR-0041](0041-rutas.md), alternativa descartada "grabar el recorrido con el GPS en segundo plano" (ahora se graba, solo con «Sígueme»).
- **Amplía:** [ADR-0043](https://github.com/palices/daspot/blob/develop/docs/adr/0043-spot-o-ruta-en-marcha-y-accesos-del-icono.md) (en marcha), [ADR-0048](https://github.com/palices/daspot/blob/develop/docs/adr/0048-notificacion-fija-de-la-marcha.md) (notificación fija) y [ADR-0075](https://github.com/palices/daspot/blob/develop/docs/adr/0075-dialogo-propio-antes-de-capturar.md) (diálogo antes de empezar)
- **Hace:** [T25](https://github.com/palices/daspot/blob/develop/docs/to-do/T25-modo-rapido-sigueme.md) · PRD: RF-18

## Contexto

El usuario quiere que DaSpot siga con el GPS su recorrido en una salida, aunque no haga ninguna foto. Hasta ahora una ruta solo era la línea que une sus fotos (ADR-0041), y el PRD decía "sin rastreo en segundo plano". Con el spot en marcha pasa algo parecido: las fotos de una cámara que no guarda la ubicación (como la del OPPO) entran en el spot por la hora, pero sin situar.

Decisiones del usuario (2026-11-15 y 2026-11-16, ver T25 y el PRD):

- el GPS es obligatorio, sin «Permitir siempre», y un punto cada 25 m;
- «Sígueme» es un icono (huellas) en la fila de un spot o ruta del panel del mapa, junto a Foto y Vídeo. No hay botón rápido ni rutas sin nombre: la idea inicial de T25 (un toque crea una ruta pendiente de clasificar) se descartó;
- solo hay uno en marcha a la vez y lo que está en marcha decide adónde va cada foto: un spot y una ruta nunca se mezclan. Si el spot o ruta no estaba en marcha, un diálogo lo explica y lo pone en marcha;
- «Terminar» lo para todo y a medianoche termina solo; mientras graba, las huellas se ven en rojo, sin acción;
- en un spot, su radio no cambia y el mapa dibuja el paseo, en línea continua y fina, al entrar en él; en una ruta, la línea es lo grabado, con distancia y duración y, sin fotos, la portada es el dibujo del recorrido;
- la línea crece en el mapa mientras se graba;
- las fotos con coordenadas conservan las suyas; lo grabado sitúa solo las que no tienen y los vídeos, y esa ubicación se ve solo en su ruta o spot, no en Global;
- lo grabado, con sus horas, se borra con su ruta o spot;
- la notificación de la grabación lleva el nombre del spot o ruta.

Decisiones del usuario del 2026-11-17 ("seguir es fundamental"):

- **todo lo que pone en marcha también sigue**: las huellas, Foto y Vídeo del panel y Empezar en la pantalla del spot o ruta (`ControlMarcha`). Ya no hay forma de poner algo en marcha sin intentar grabar;
- el diálogo de Foto y Vídeo dice las dos cosas (las fotos se quedan en el spot o ruta y se graba el recorrido), con Cancelar y Empezar;
- tras empezar, un aviso breve: «Te sigo en «X». Haz fotos y vídeos desde DaSpot o con la cámara del móvil: entran aquí.»;
- sin permiso de ubicación, o con la ubicación del móvil apagada, queda en marcha sin grabar y un aviso explica dónde y cómo activarla;
- Foto y Vídeo siguen en Global, y la notificación sigue siendo solo la de la grabación, sin botones;
- la tarjeta de Empezar de la pantalla del spot o ruta (`ControlMarcha`) lo dice, con tres textos (`t.marcha.textoParada`, `textoEnMarcha` y `textoSinGrabar`):
  - antes de empezar, «Sígueme y la cámara del móvil»: DaSpot grabará el recorrido y lo hecho con la cámara del móvil entrará en él;
  - grabando, «Te sigo desde las …»: graba también con la pantalla apagada;
  - en marcha sin grabar: falta el permiso de ubicación o el GPS está apagado.

## Decisión

**Permisos y código nativo**

- `expo-task-manager` (nuevo) y `Location.startLocationUpdatesAsync` de `expo-location`, con la opción `foregroundService`.
- Plugin de `expo-location` en `app.json`: `isAndroidForegroundServiceEnabled: true` (añade `FOREGROUND_SERVICE` y `FOREGROUND_SERVICE_LOCATION`) e `isIosBackgroundLocationEnabled: true` (modo de fondo `location`). **No** se activa `isAndroidBackgroundLocationEnabled`, así que no se pide `ACCESS_BACKGROUND_LOCATION` («Permitir siempre»). Comprobado en `withLocation.js` y en `LocationTaskConsumer.kt` de `expo-location` 58.0.20: el servicio en primer plano arranca solo con la app en pantalla y con el permiso normal.
- El icono pequeño de la notificación del servicio es el de las notificaciones de DaSpot (`notification_icon`, que ya pone `expo-notifications`): `LocationTaskService` lo prefiere al icono de la app.
- Hay que recompilar (prebuild).

**La tarea de grabación** (`src/seguimiento.ts`, adaptador; se define en `src/tareas.ts`)

- `TaskManager.defineTask` debe ejecutarse al cargar el código, también cuando Android arranca la app sin pantalla para entregar posiciones. Por eso el punto de entrada pasa a ser `index.ts`, que importa `src/tareas.ts` y después `expo-router/entry`. Con Expo Router, `_layout.tsx` no se evalúa sin pantalla.
- En Android, posiciones cada 15 s (`timeInterval: 15000`, `distanceInterval: 0`), con precisión alta. El filtro de 25 m se hace en el dominio. Así la tarea se ejecuta aunque el usuario esté quieto y puede cerrar la grabación a medianoche: con `distanceInterval: 25`, Android no entrega nada mientras no te mueves, y el GPS seguiría encendido toda la noche. En iOS, `distanceInterval: 25` con `activityType: Fitness` y `pausesUpdatesAutomatically: false`; allí el cierre a medianoche espera al siguiente movimiento o a abrir la app (iOS sin probar).
- La tarea abre `daspot.db` por su nombre (`NOMBRE_BD`). expo-sqlite comparte la conexión de la app si está abierta. Guarda los puntos aceptados y, si ya pasó la medianoche del día en que empezó la marcha, la termina y para la grabación. La base de datos ya está migrada, porque «Sígueme» solo se empieza desde la app.

**Dominio** (`src/sigueme.ts`, puro, con tests)

- **Aceptar un punto:** precisión de 50 m o mejor, posterior al último y a 25 m o más de él. También se acepta un **latido**, el mismo sitio cada 5 min aunque no te muevas. Gracias al latido, un hueco de más de 6 min en los puntos significa que la grabación se cortó (el fabricante mató el servicio o se perdió la señal), no que estabas quieto.
- **Posición a una hora:** se interpola entre los dos puntos que la rodean si están a 6 min o menos, o a 50 m o menos entre sí (estaba quieto, también en iOS, donde no hay latido). Antes del primer punto o después del último, sirve el más cercano si está a 2 min o menos. Si no, no se sitúa.
- **Trazado:** los puntos se simplifican (Douglas-Peucker, 10 m) a `Linea[]`, el formato que ya dibuja el mapa (ADR-0054). Un hueco de grabación con un salto de más de 200 m parte la línea en dos, para no dibujar una recta que no se recorrió.
- **Distancia** (con `longitudDe`, que ya existe) y **duración** (de inicio a fin).

**Datos** (versión 9)

- Tabla `recorridos` (`id`, `spot_id`, `inicio`, `fin`, `trazado`) y tabla `puntos_recorrido` (`recorrido_id`, `hora`, `latitud`, `longitud`, `precision_m`). Un spot o una ruta puede tener varios recorridos, uno por cada vez que se pulsa «Sígueme».
- `medios.situado_por_recorrido` (0/1): la ubicación de ese medio salió de un recorrido. No se escribe en la tabla `galeria`, así que no sale en Global.
- Al cerrar el recorrido de una ruta, la línea de todos sus recorridos se copia a `spots.trazado`. Así la ruta se dibuja, se encuadra y se recorre con el código que ya existe para las rutas de Cerca. Su salida no cambia: la eligió el usuario al crearla. Las fotos de una ruta propia con trazado se recorren por la hora, no a lo largo del trazado (una salida puede pasar dos veces por el mismo sitio).
- Al borrar una ruta o un spot se borran sus recorridos y sus puntos, y se quita la ubicación de sus medios con `situado_por_recorrido` (salía de lo grabado, que ya no existe). Al quitar un medio de su spot o ruta, también.

**Casos de uso** (`src/diario.ts`)

- `empezarSigueme(db, spotId)`: si el spot o ruta no estaba en marcha, lo pone en marcha (cierra lo anterior); después pide el permiso de ubicación y mira si la ubicación del móvil está encendida (`hasServicesEnabledAsync`). Si falta algo, devuelve `'sinPermiso'` o `'sinUbicacion'` y queda en marcha sin grabar; si no, abre un recorrido, arranca la tarea y devuelve `'grabando'`. Si la tarea no arranca, se deshace el recorrido. Es la única forma de poner algo en marcha desde la interfaz (`EnMarcha.seguir`; el antiguo `empezar` del contexto se quitó).
- Al terminar la marcha (Terminar, medianoche o al empezar otra), se para la tarea, se cierra el recorrido y se guarda su trazado.
- **Situar por lo grabado:** tras cada importación de la galería y al cerrar un recorrido, los medios del spot o ruta sin ubicación hechos durante un recorrido se sitúan por la hora.
- La notificación fija de la marcha (ADR-0048) se quita mientras graba: queda solo la de la grabación, sin botones.

**Interfaz**

- Icono `footsteps` de Ionicons en `filaSpot` (panel del mapa), entre el ojo y la cámara, en spots y rutas (no en Global). Mientras graba, en rojo (`colores.rojoMarcha`) y sin acción.
- Si el spot o ruta no estaba en marcha, el diálogo propio de ADR-0075 con su texto para «Sígueme» (o, con Foto y Vídeo, el que une los dos), con Empezar; si había otro en marcha, antes `confirmarCambio`. Se prepara el permiso de notificaciones como al empezar una marcha (ADR-0049).
- Tras empezar, el aviso «Te sigo en…». Con Foto y Vídeo se abre la Cámara a la vez y el aviso (3 s) no se vería: se guarda y sale al volver a DaSpot (`AppState` activo).
- Sin grabar (`avisosSigueme.ts`): un `Alert` con dónde está el ajuste y «Abrir ajustes». Sin permiso, los ajustes de DaSpot (`Linking.openSettings`); con la ubicación apagada, en Android, `android.settings.LOCATION_SOURCE_SETTINGS`, y en iOS, que no deja abrirlo, solo el camino y «Entendido». Si el usuario va a los ajustes, no se abre la Cámara.
- Con la app abierta, lo que se graba se lee cada 10 s para dibujar la línea en vivo y la distancia de la fila (`EnMarcha.tsx`: `siguiendo`, `vivo` y `seguir`). Si en esa lectura el recorrido ya se cerró (medianoche), se vuelve a leer la marcha.
- Al abrir la app o volver a ella con un recorrido abierto y la tarea parada (Android cortó el servicio o se reinició el móvil), se vuelve a arrancar la grabación: la app está en pantalla, así que puede. El hueco queda sin puntos y el dominio lo trata como un corte.
- En una ruta, la línea discontinua es su trazado más lo que se está grabando. En un spot activo, el paseo es una capa propia (`paseo`), continua, de 2,5 px (el borde del radio es de 2 px), siempre montada para no cambiar el orden de las capas.
- Distancia siempre en km con un decimal (`textoKm`, «0,0 km» al empezar) y duración en horas y minutos (`horasYMinutos`), en `src/sigueme.ts`.
- Portada sin fotos de una ruta grabada: un SVG con la línea en su color sobre `colores.azulClaro` (el fondo de la portada vacía), que pinta `expo-image` como URI `data:` en base64 (Glide no lee `data:` sin base64). Solo en rutas propias con algo grabado; las guardadas de Cerca siguen con el icono de su tipo.

## Alternativas consideradas

- **Botón rápido que crea una ruta sin nombre** (idea inicial de T25): descartado por el usuario. Foto y Vídeo ya ponen en marcha un spot o ruta, y así no hay rutas pendientes de clasificar.
- **Pedir la posición solo al detectar cada foto nueva** (T25, sección 1b): cuesta lo mismo (servicio en primer plano y declaración en Play), no da la línea y en iOS no es posible.
- **`distanceInterval: 25` en Android:** menos ejecuciones, pero sin cierre fiable a medianoche, que es una decisión del usuario.
- **«Permitir siempre»:** permitiría arrancar sin abrir la app, pero Google Play lo revisa a mano y el usuario lo descartó.
- **Guardar los puntos en una columna JSON del spot:** reescribiría un texto cada vez más largo cada 15 s. Con una tabla, cada punto es una inserción pequeña.
- **Agrandar el radio del spot hasta abarcar lo recorrido:** descartado por el usuario. Después, lo que se hiciera desde Global en esa zona entraría en el spot por GPS.

## Consecuencias

- Las rutas pueden grabarse sin fotos, y los spots y las rutas sitúan las fotos sin ubicación y los vídeos hechos mientras se grababa.
- Hay que declarar en Google Play el servicio en primer plano de tipo ubicación y explicar para qué sirve.
- Lo grabado es un dato sensible y la copia de seguridad de Android también lo incluiría ([S1](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S1-copia-de-seguridad-de-android-activada.md)): ver [S15](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S15-recorrido-de-sigueme-dato-sensible.md).
- El canal de la notificación del servicio lo crea `expo-location` con importancia baja y el nombre de la app: en Samsung quizá no se vea con el móvil bloqueado (como P20).
- **Queda por probar** en el Galaxy S25 y en el OPPO: si One UI o ColorOS cortan el servicio, cuánta batería gasta y si la tarea se ejecuta con la pantalla apagada.

