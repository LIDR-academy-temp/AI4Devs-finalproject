# «Sígueme»

- **Capacidad:** Sígueme
- **RF:** RF-18

Grabar con el GPS el recorrido de una salida o un paseo, y situar por la hora las fotos sin ubicación.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/sigueme.ts`, `src/seguimiento.ts`, `src/tareas.ts`, `src/diario.ts`, `src/componentes/SeguimientoGps.tsx`, `src/componentes/avisosSigueme.ts`
- **Pruebas:** `tests/sigueme.test.ts`, `tests/marcha.test.ts`
- **ADR:** [0082](https://github.com/palices/daspot/blob/develop/docs/adr/0082-sigueme-grabar-el-recorrido-con-el-gps.md), [0083](https://github.com/palices/daspot/blob/develop/docs/adr/0083-nivel-del-seguimiento-del-gps.md), [0084](https://github.com/palices/daspot/blob/develop/docs/adr/0084-guardar-todas-las-posiciones-y-precision-de-la-linea.md), [0087](https://github.com/palices/daspot/blob/develop/docs/adr/0087-linea-sin-temblor-ni-saltos-del-gps.md), [0089](https://github.com/palices/daspot/blob/develop/docs/adr/0089-ajustes-con-el-diseno-de-google-stitch.md), [0092](https://github.com/palices/daspot/blob/develop/docs/adr/0092-diseno-del-spot-en-un-desplegable.md), [0096](https://github.com/palices/daspot/blob/develop/docs/adr/0096-sin-boton-de-video-en-spots-y-rutas.md), [0099](https://github.com/palices/daspot/blob/develop/docs/adr/0099-reponer-la-notificacion-de-sigueme.md), [0107](https://github.com/palices/daspot/blob/develop/docs/adr/0107-tramos-sin-senal-gps-a-trazos.md), [0113](https://github.com/palices/daspot/blob/develop/docs/adr/0113-spotcam-camara-dentro-de-daspot.md), [0115](https://github.com/palices/daspot/blob/develop/docs/adr/0115-fotos-y-videos-por-separado-en-las-cifras.md), [0141](https://github.com/palices/daspot/blob/develop/docs/adr/0141-no-volver-a-mostrar-la-ventana-de-la-marcha.md), [0142](https://github.com/palices/daspot/blob/develop/docs/adr/0142-elegir-un-spot-lo-pone-en-marcha-y-bocadillo-de-la-camara.md)
- **Backlog:** T25

## Qué es

- **«Sígueme» (T25, ADR-0082):** en la fila de un spot o una ruta del panel del mapa (elegido o en marcha), junto a Foto (sin Vídeo: se elige en la SpotCam, ADR-0096 y ADR-0113), el icono de las huellas graba con el GPS el recorrido del usuario, también con la pantalla apagada o con la Cámara abierta, con una notificación fija mientras dura (la de la grabación, sin botones: «Te sigo en «Casco antiguo»» y «Grabando tu recorrido desde las 10:32»). No hay botón rápido ni rutas sin nombre: una ruta nueva se crea antes con «Nueva ruta». Si el spot o ruta no estaba en marcha, un diálogo, como el de Foto y Vídeo, lo explica y lo pone en marcha; solo hay uno en marcha a la vez y lo que está en marcha decide adónde va cada foto. **Todo lo que pone en marcha también sigue** (seguir es lo principal): las huellas y Foto del panel (su diálogo, con Cancelar y Empezar, dice que las fotos y vídeos se quedarán en el spot o ruta y que DaSpot grabará el recorrido; con la casilla «No volver a mostrar» marcada y Empezar, ese diálogo ya no vuelve a salir, el de las huellas y el de Foto cada uno por su lado, y tocarlos pone en marcha directamente, ADR-0141) y Empezar en la pantalla del spot o ruta, cuya tarjeta lo dice: antes de empezar, «Sígueme y la cámara del móvil» y «Pulsa Empezar: DaSpot grabará tu recorrido con el GPS y lo que fotografíes o grabes con la cámara del móvil entrará en este spot.»; grabando, «Te sigo desde las 10:32» y que graba también con la pantalla apagada; en marcha sin grabar, que falta el permiso de ubicación o el GPS está apagado. **Elegir un spot o ruta también lo pone en marcha y sigue** (ADR-0142): tocar su chincheta (o la del comienzo de una ruta con fotos), su tarjeta de la lista o crearlo hace lo mismo que las huellas, con su ventana salvo que se haya omitido; con Cancelar, solo se ve; con otro en marcha, se pregunta si cambiar y, con «No», solo se ve el nuevo y el otro sigue. No pasa si ya estaba elegido o en marcha, ni durante el tutorial. Tras empezar, un aviso breve: «Te sigo en «Casco antiguo». Haz fotos y vídeos desde DaSpot o con la cámara del móvil: entran aquí.» (con Foto, al volver de la Cámara). Sin permiso de ubicación o con la ubicación del móvil apagada, queda en marcha sin grabar (las fotos entran igual) y un aviso explica dónde y cómo activarla, con «Abrir ajustes»; después se vuelve a tocar las huellas. Mientras graba, la fila dice «◉ Te sigo desde las 10:32 · 1,2 km · Terminar» (con «· Sin señal GPS» si el móvil pierde los satélites, ADR-0107), las huellas se ven en rojo (tocarlas solo vuelve a poner la notificación de la grabación si se quitó, ADR-0099) y la línea crece en el mapa. «Terminar» lo para todo, y a medianoche termina solo. Lo hecho con la cámara del móvil entra por la hora, también fuera del radio; las fotos sin ubicación y los vídeos se sitúan por la hora en lo grabado, solo en DaSpot (nunca en el fichero) y solo en su spot o ruta (no en Global); las que traen coordenadas conservan las suyas. **En una ruta**, la línea del mapa pasa a ser el recorrido grabado; su tarjeta y su fila del panel dicen «Bici · 12,4 km · 1 h 05 min · 7 fotos» («… · 9 fotos y vídeos» si también hay vídeos, ADR-0115) y, sin fotos, su portada es el dibujo del recorrido, en su color, sobre fondo liso. **En un spot**, su radio no cambia y no se convierte en ruta: al entrar en él, el mapa dibuja **el paseo** con una línea de su color, discontinua y media si no se elige otra en su diseño (ADR-0092). Lo grabado, con sus horas, se guarda con su ruta o spot y se borra con él.
- **Seguimiento del GPS (ADR-0083 y ADR-0084):** el usuario elige cada cuánto guarda «Sígueme» su posición: **Medio** (de fábrica; «Una posición cada 10 s. Gasta menos batería.»), **Preciso** («Una posición cada 5 s.») o **Máximo** («Una posición cada 2 s. Gasta más batería.»). Se guardan todas las posiciones del trayecto, y las fotos sin ubicación se sitúan con su fecha y hora (con minutos y segundos), así que quedan donde estaba el usuario con un error de esos segundos. Se elige en **Ajustes** (la pantalla del botón «DaSpot», antes «Acerca de DaSpot»), en la sección «Seguimiento del GPS» encima de Licencias, con una tarjeta por nivel (su icono, su etiqueta Ahorro, Equilibrado o Más preciso, cada cuánto pide posición y lo que gasta de batería, en verde o en rojo; la elegida, con el borde azul y el círculo lleno con ✓; ADR-0089), y en el **mapa**, con el botón del velocímetro encima del de los temas, que abre su menú a la izquierda. Si se cambia mientras se graba, se aplica desde ese momento.

## RF-18. Quiero que DaSpot me siga en una salida o un paseo, aunque no haga fotos

- **Prioridad:** Should
- **Estado:** Hecho en código, sin probar en el móvil

**Criterios de aceptación**

- Icono «Sígueme» (huellas) en la fila de un spot o ruta del panel del mapa, junto a Foto
- si no estaba en marcha, un diálogo lo explica y lo pone en marcha (solo uno a la vez); con «No volver a mostrar» marcada y Empezar, ya no sale (el de las huellas y el de Foto, cada uno por su lado)
- elegir un spot o ruta (su chincheta, su tarjeta o al crearlo) también lo pone en marcha y sigue, como las huellas, salvo si ya estaba elegido o en marcha o durante el tutorial; con Cancelar o «No» (a cambiar el que está en marcha), solo se ve
- todo lo que pone en marcha también sigue (huellas, Foto y Empezar), con un aviso tras empezar («Te sigo en «…». Haz fotos y vídeos desde DaSpot o con la cámara del móvil: entran aquí.»)
- sin permiso de ubicación o sin GPS, en marcha sin grabar y un aviso con dónde activarlo y «Abrir ajustes»
- graba el recorrido con el GPS (todas las posiciones, una cada 10, 5 o 2 s según el seguimiento elegido: Medio, de fábrica, Preciso o Máximo, en Ajustes y con el velocímetro del mapa; la línea sale de ellas con la precisión de cada ruta, según su tipo y a elegir en Editar ruta, suavizada y sin el temblor ni los saltos del GPS: estando quieto no avanza; donde el móvil perdió los satélites, una recta a trazos, ADR-0107), con el permiso «mientras se usa la app» (nunca «Permitir siempre») y una notificación fija sin botones, con el nombre, también con la pantalla apagada o la Cámara abierta
- mientras graba, «◉ Te sigo desde las … · km · Terminar» (con «· Sin señal GPS» mientras falta la señal), huellas en rojo y la línea creciendo en el mapa
- «Terminar» lo para todo y a medianoche termina solo
- lo hecho con la cámara del móvil entra por la hora, también fuera del radio
- fotos sin ubicación y vídeos se sitúan por la hora en lo grabado, solo en DaSpot y solo en su ruta o spot
- las fotos con coordenadas conservan las suyas
- en una ruta, la línea es lo grabado, «Tipo · km · duración · fotos» en su tarjeta y su fila, y sin fotos la portada es el dibujo del recorrido
- en un spot, sin cambiar su radio, el paseo al entrar en él (discontinuo y medio si no se elige otro diseño)
- lo grabado con sus horas no sale del móvil y se borra con su ruta o spot

**Escenarios**

1. **Empezar.** CUANDO se tocan las huellas, Foto o Empezar en un spot o una ruta que no está en marcha ENTONCES un diálogo lo explica y, al aceptarlo, lo pone en marcha y empieza a grabar el recorrido; después sale «Te sigo en «…». Haz fotos y vídeos desde DaSpot o con la cámara del móvil: entran aquí.». — *Comprobación:* en el móvil.
2. **Sin permiso o sin GPS.** CUANDO falta el permiso de ubicación o el GPS del móvil está apagado ENTONCES queda en marcha sin grabar (las fotos entran igual) y un aviso explica dónde activarlo, con «Abrir ajustes». — *Comprobación:* en el móvil.
3. **Solo «mientras se usa la app».** CUANDO DaSpot pide la ubicación ENTONCES pide el permiso «mientras se usa la app», nunca «Permitir siempre», y la grabación sigue con la pantalla apagada o con la Cámara abierta gracias a la notificación fija. — *Comprobación:* en el móvil (`requestForegroundPermissionsAsync` en `src/diario.ts`).
4. **Cada cuánto.** CUANDO graba ENTONCES guarda una posición cada 10 s (Medio, de fábrica), 5 s (Preciso) o 2 s (Máximo), según lo elegido en Ajustes o con el velocímetro del mapa. — *Comprobación:* `tests/sigueme.test.ts` («niveles de seguimiento» y «nivelDe»).
5. **La línea, limpia.** CUANDO se dibuja lo grabado ENTONCES se quitan los saltos imposibles y el temblor del GPS, y estando quieto la línea no avanza. — *Comprobación:* `tests/sigueme.test.ts` («quitarSaltos», «suavizar» y «puntosDeLaLinea»).
6. **Sin señal.** CUANDO el móvil pasa 30 s o más sin satélites (solo llegan posiciones con más de 50 m de error) mientras se avanza ENTONCES ese tramo se dibuja como una recta a trazos que no cuenta en los km, y la fila dice «Sin señal GPS». — *Comprobación:* `tests/sigueme.test.ts` («sinSenalAhora» y los tramos sin señal).
7. **Fotos sin ubicación.** CUANDO una foto sin ubicación o un vídeo se hizo mientras se grababa ENTONCES se sitúa por su hora en lo grabado, solo en DaSpot y solo en su ruta o spot; las que traen coordenadas conservan las suyas. — *Comprobación:* `tests/sigueme.test.ts` («posicionALaHora» y «posicionesParaSituar»).
8. **Terminar.** CUANDO se toca Terminar o llega la medianoche ENTONCES se para la grabación y la marcha. — *Comprobación:* `tests/marcha.test.ts` («finAutomatico») y en el móvil.
9. **En una ruta y en un spot.** CUANDO se graba en una ruta ENTONCES su línea es lo grabado y su tarjeta y su fila dicen «Tipo · km · duración · fotos»; en un spot, su radio no cambia y, al entrar en él, se dibuja el paseo. — *Comprobación:* en el móvil.
10. **Lo grabado es privado.** CUANDO se borra la ruta o el spot ENTONCES se borra lo grabado con sus horas, que nunca sale del móvil salvo dibujado en el PDF que crea el usuario (RF-20). — *Comprobación:* en el móvil.
11. **No volver a mostrar.** CUANDO, en el diálogo de las huellas (o en el de Foto), se marca «No volver a mostrar» y se toca Empezar ENTONCES la próxima vez que se tocan las huellas (o Foto) en un spot o ruta que no está en marcha, se pone en marcha sin diálogo; el otro diálogo sigue saliendo. Con Cancelar, la casilla no cuenta, y sin marcarla el diálogo sigue saliendo. Una vez omitido, no se puede volver a ver. — *Comprobación:* en el móvil.
12. **Al elegirlo.** CUANDO se toca la chincheta o la tarjeta de un spot o ruta que no estaba elegido ni en marcha, o se crea uno, ENTONCES sale la ventana de las huellas (si no se omitió) y, con Empezar, se pone en marcha y graba; con Cancelar, queda elegido sin ponerse en marcha. Con otro en marcha, primero se pregunta si cambiar; con «No», el nuevo queda elegido y el otro sigue en marcha. Durante el tutorial, no. — *Comprobación:* en el móvil.

## Historial

### «Sígueme», 2026-11-16 (T25, ADR-0082)

Decidido por el usuario: GPS obligatorio, también para una ruta sin fotos; un punto cada 25 m; «Sígueme» es un icono (huellas) en la fila de un spot o ruta del panel, junto a Foto y Vídeo, sin botón rápido ni rutas sin nombre pendientes de clasificar; si no estaba en marcha, un diálogo como el de Foto lo explica y lo pone en marcha; solo uno en marcha a la vez y lo que está en marcha decide adónde va cada foto (un spot y una ruta nunca se mezclan); «Terminar» lo para todo y a medianoche termina solo, sin cierre por inactividad; mientras graba, «◉ Te sigo desde las … · km · Terminar», huellas en rojo sin acción y la línea creciendo en el mapa; solo la notificación de la grabación, con el nombre; en una ruta, «Tipo · km · duración · fotos» y, sin fotos, portada con el dibujo del recorrido sobre fondo liso; en un spot, su radio no cambia (máximo 500 m), lo de fuera del radio entra igual por la hora y, al entrar en él, el paseo en línea continua y fina de su color; las fotos situadas por lo grabado, solo en su ruta o spot; lo grabado con sus horas se borra con su ruta o spot. Sustituye en parte lo que decía este PRD de "sin rastreo en segundo plano" y de rutas "nunca por GPS".

### Seguir es lo principal, 2026-11-17 (T25, ADR-0082)

Decidido por el usuario: todo lo que pone en marcha un spot o ruta también lo sigue con el GPS (las huellas, Foto y Vídeo del panel y Empezar en su pantalla); el diálogo de Foto y Vídeo une los dos textos («Las fotos que hagas a partir de ahora se quedarán en «…», y DaSpot grabará tu recorrido con el GPS…») con Cancelar y Empezar; tras empezar, un aviso breve de que se pueden hacer fotos y vídeos desde DaSpot o con la cámara del móvil; sin permiso de ubicación o con la ubicación del móvil apagada, queda en marcha sin grabar y un aviso explica dónde y cómo activarla; Foto y Vídeo siguen en Global; la notificación, solo la de la grabación, sin botones.

### Seguimiento del GPS a elegir, 2026-11-17 (T25, ADR-0083)

Decidido por el usuario: al ver que la línea grabada no pasaba exactamente por donde había ido, el usuario elige el nivel del seguimiento entre Medio (de fábrica: un punto cada 15 m), Preciso (10 m) y Máximo (5 m), con notas de batería orientativas; se elige en Ajustes (la pantalla del botón «DaSpot», que deja de llamarse «Acerca de DaSpot») y con un botón de velocímetro en el mapa, encima del de los temas. Sustituye el «un punto cada 25 m» fijo.

### Posiciones y línea por separado, 2026-11-17 (T25, ADR-0084)

Decidido por el usuario: se guardan todas las posiciones del GPS durante el trayecto (una cada 10, 5 o 2 s según el nivel, que ahora se describe en segundos), y las fotos sin ubicación (como las del OPPO) se sitúan con su fecha y hora, con minutos y segundos; la línea es otra cosa, sacada de esas posiciones con la precisión de cada ruta: Súper preciso (todas), Medio (3 m) o Aproximado (10 m), según el tipo de ruta (a pie, carrera y coche, Súper preciso; bici, Medio; barco, Aproximado) y a elegir en Editar ruta, debajo del tipo; al cambiarla, lo grabado se vuelve a dibujar.

### La tarjeta de Empezar dice que se graba con el GPS, 2026-11-17 (T25, ADR-0082)

Decidido por el usuario: la tarjeta de Empezar de la pantalla del spot o ruta explica que también se graba el recorrido con el GPS, con tres textos: antes de empezar («Sígueme y la cámara del móvil»), grabando («Te sigo desde las …») y en marcha sin grabar (falta el permiso de ubicación o el GPS está apagado), en los 7 idiomas.

### La línea, sin el temblor ni los saltos del GPS, 2026-11-18 (T25, ADR-0087)

Decidido por el usuario, al ver la línea de un spot en nivel Máximo hecha un garabato dentro de un edificio: la línea quita los saltos imposibles y los picos de ida y vuelta, se suaviza y solo avanza si se aleja más que el margen de error del GPS; las posiciones se siguen guardando todas y situar las fotos por la hora no cambia; el nivel Máximo se queda igual (en Android no es más preciso, solo pide más posiciones).

### La notificación de «Sígueme» vuelve, 2026-11-18 (ADR-0099)

Decidido por el usuario: desde Android 13 se puede quitar la notificación de la grabación, por ejemplo al borrar todas, y la grabación sigue sin ella. Si falta mientras se graba, vuelve a salir al volver a DaSpot y al tocar las huellas rojas, sin cortar el recorrido.

### Tramos sin señal GPS, 2026-11-24 (ADR-0107)

Decidido por el usuario, al ver una ruta de coche cuya línea se quedó a mitad aunque se siguió grabando: el móvil había perdido los satélites (P30). Si con «Sígueme» el móvil se queda sin señal de los satélites (solo llegan posiciones de la red, con más de 50 m de error) durante 30 s o más mientras el usuario avanza, ese tramo se dibuja con una recta a trazos de su color, de donde se perdió la señal a donde volvió (o a la última posición, si no volvió). No cuenta en los km. Mientras dura, la fila del panel lo dice: «◉ Te sigo desde las 10:32 · 1,2 km · Sin señal GPS · Terminar». Lo grabado antes se recalcula una sola vez, al abrir la app tras actualizarla, para que también tenga sus tramos.

### «No volver a mostrar» en el diálogo de la marcha, 2026-12-02 (ADR-0141)

Pedido por el usuario: el diálogo de las huellas y de Foto y Vídeo («DaSpot grabará tu recorrido…») salía cada vez; que el usuario pueda omitirlo, «lo típico que ponen en otras aplicaciones», en spots y en rutas. Decidido por el usuario: una casilla «No volver a mostrar» encima de Cancelar y Empezar, que solo cuenta con Empezar; las huellas y Foto y Vídeo se omiten cada una por su lado; una vez omitido no se puede volver a ver (la notificación fija ya avisa de que se graba).

### Elegir un spot o ruta lo pone en marcha, 2026-12-02 (ADR-0142)

Pedido por el usuario, para agilizar la app: «Cuando se seleccione una ruta o una spot, automáticamente nos ponemos en modo seguimiento. Es decir, es como si hubiésemos picado las huellas». Decidido por el usuario: elegirlo es tocar su chincheta, su tarjeta o crearlo; con su ventana, salvo que se haya omitido, y Cancelar solo lo deja ver; con otro en marcha, se pregunta si cambiar y, con «No», solo se ve el nuevo. La cámara se abre con un bocadillo sobre su chincheta ([spotcam.md](https://github.com/palices/daspot/blob/develop/docs/prd/spotcam.md)).


## Historias y tickets relacionados

### RF-18

#### HU-03 — Registrar una salida

**Como** persona que hace una ruta, **quiero** grabar mi recorrido incluso sin fotos, **para** recordar por dónde pasé y situar los medios que carecen de GPS.

**Criterios de aceptación**

- La marcha empieza solo con permiso y ubicación disponibles.
- La app explica qué hacer si el GPS está apagado o no hay permiso.
- Se conservan posiciones según el nivel elegido.
- Terminar la marcha guarda la línea y sitúa los medios que corresponda.
- Se comprueba pantalla apagada y pérdida de señal.

**Estado:** construido en código; falta validación completa en móvil. **RF:** RF-18. **Fuente:** `docs/specs/spec-sigueme.md`.

**Tickets relacionados**

- [DOC-GPS-01](../tickets/doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md)

#### HU-06 — Entender una ruta con pérdida de señal GPS

**Como** persona que graba una salida, **quiero** distinguir un tramo sin señal de una grabación perdida, **para** interpretar correctamente mi recorrido.

**Criterios de aceptación**

- Las posiciones siguen guardándose aunque tengan poca precisión.
- El tramo sin señal aparece con el estilo acordado.
- El panel avisa mientras la última señal sea insuficiente.
- La línea no inventa una precisión que el móvil no tenía.

**Estado:** implementado; falta confirmar todos los avisos en móvil. **Fuentes:** P26 y P30; ADR-0107.

**Tickets relacionados**

- [DOC-GPS-01](../tickets/doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md)

#### HU-11 — Ver y recuperar el estado de una marcha

**Como** persona que tiene una marcha activa, **quiero** ver una notificación fiable y entender qué ocurre si la retiro, **para** no pensar que el recorrido se ha detenido.

**Criterios de aceptación**

- La notificación aparece en la pantalla de bloqueo cuando el sistema lo permite.
- Borrarla no detiene la grabación.
- DaSpot la repone al abrirse o al volver a entrar en el modo de seguimiento.

**Estado:** comportamiento implementado; falta comprobar todos los casos en móvil. **Fuentes:** P20 y P27.

**Tickets relacionados**

- [DOC-FE-07](../tickets/doc-fe-07-notificacion-fiable-de-la-marcha.md)
