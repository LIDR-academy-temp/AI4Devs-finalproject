# RF-18. Quiero que DaSpot me siga en una salida o un paseo, aunque no haga fotos

- **Capacidad:** [Sígueme](../specs/spec-sigueme.md)
- **Prioridad:** Should
- **Estado:** Hecho en código, sin probar en el móvil

**Historia**

- **Como** persona que hace una ruta, **quiero** grabar mi recorrido incluso sin fotos, **para** recordar por dónde pasé y situar los medios que carecen de GPS.
- **Como** persona que graba una salida, **quiero** distinguir un tramo sin señal de una grabación perdida, **para** interpretar correctamente mi recorrido.
- **Como** persona que tiene una marcha activa, **quiero** ver una notificación fiable y entender qué ocurre si la retiro, **para** no pensar que el recorrido se ha detenido.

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
- si se quita la notificación de la grabación, la grabación sigue y DaSpot la repone al volver a la app o al tocar las huellas rojas (ADR-0099)
- ninguna notificación dice que se graba si no se está grabando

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

## Tickets

- [DOC-FE-07](../tickets/doc-fe-07-notificacion-fiable-de-la-marcha.md): Notificación fiable de la marcha · en curso
- [DOC-GPS-01](../tickets/doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md): Mostrar pérdida de señal sin perder la ruta · en curso
