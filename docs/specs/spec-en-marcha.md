# En marcha

- **Capacidad:** En marcha
- **RF:** RF-17
- **Historias:** HU-03, HU-11
- **Tickets:** DOC-FE-07

Un spot o una ruta en marcha: lo que se haga con la cámara del móvil entra en él por la hora.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/marcha.ts`, `src/componentes/EnMarcha.tsx`, `src/componentes/ControlMarcha.tsx`, `src/componentes/avisosMarcha.ts`, `src/notificaciones.ts`
- **Pruebas:** `tests/marcha.test.ts`
- **ADR:** [0075](https://github.com/palices/daspot/blob/develop/docs/adr/0075-dialogo-propio-antes-de-capturar.md), [0097](https://github.com/palices/daspot/blob/develop/docs/adr/0097-equis-en-la-fila-de-lo-que-esta-en-marcha.md), [0113](https://github.com/palices/daspot/blob/develop/docs/adr/0113-spotcam-camara-dentro-de-daspot.md), [0142](https://github.com/palices/daspot/blob/develop/docs/adr/0142-elegir-un-spot-lo-pone-en-marcha-y-bocadillo-de-la-camara.md)
- **Backlog:** T22

## RF-17. Quiero hacer fotos con la cámara normal del móvil durante una salida y que vayan solas a su ruta o spot

- **Prioridad:** Should
- **Estado:** Hecho (Android)

**Criterios de aceptación**

- Poner un spot o ruta "en marcha" (uno a la vez; termina solo a medianoche)
- lo que se haga con la cámara del móvil en ese tiempo (sin capturas de pantalla ni WhatsApp) entra en él por la hora al volver a DaSpot
- barra "En marcha" con Foto, Vídeo y Terminar en Mis spots
- accesos rápidos del icono ("Foto en «X»" y "Terminar")
- en Android, notificación fija mientras dure la marcha, con Foto y Terminar (Foto, como la de los accesos del icono y la de la barra "En marcha", abre el mapa en lo que está en marcha con la SpotCam, ADR-0113) (en iOS, Live Activity pendiente; con «Sígueme», la de la grabación, sin botones, RF-18)
- al empezar, se explica el permiso antes de pedirlo y, si falta algo (permiso, canal o estilo de la pantalla de bloqueo), un aviso lleva al ajuste justo
- la ✕ roja de la fila de lo que está en marcha termina la marcha y se sigue en el mapa, sin abrir su pantalla: dentro de él, el spot o ruta sigue elegido, sin seguir, y la siguiente ✕ lo deja; fuera, solo la termina. «Terminar», en el texto de la fila, sí abre su pantalla (ADR-0142)

**Escenarios**

1. **Uno a la vez.** CUANDO se pone en marcha un spot o una ruta ENTONCES deja de estarlo el que lo estuviera. — *Comprobación:* en el móvil.
2. **Por la hora.** CUANDO se hace una foto con la cámara del móvil mientras hay algo en marcha ENTONCES entra en ello al volver a DaSpot; las capturas de pantalla, las grabaciones de pantalla y lo de WhatsApp, no. — *Comprobación:* `tests/marcha.test.ts` («spotEnMarchaPara» y «esDeCamara»).
3. **Medianoche.** CUANDO no se termina la marcha ENTONCES termina sola al final del día en que empezó. — *Comprobación:* `tests/marcha.test.ts` («finAutomatico» y «caducada»).
4. **Notificación y accesos.** CUANDO hay algo en marcha en Android ENTONCES sale una notificación fija con Foto y Terminar, y el icono de la app tiene los accesos «Foto en «X»» y «Terminar»; Foto abre el mapa, dentro de lo que está en marcha, con la SpotCam. — *Comprobación:* en el móvil.
5. **Falta algo.** CUANDO falta el permiso de las notificaciones, su canal o el estilo de la pantalla de bloqueo ENTONCES se explica antes de pedirlo y un aviso lleva al ajuste justo. — *Comprobación:* en el móvil.
6. **La ✕ en marcha.** CUANDO, dentro de un spot o ruta en marcha (siguiendo), se toca la ✕ roja ENTONCES la marcha termina y el spot o ruta sigue elegido, sin seguir y sin abrir su pantalla; al tocar la ✕ otra vez, se deja y vuelven «Nuevo spot», «Nueva ruta» y las listas. Fuera de él, la ✕ de su fila solo termina la marcha. — *Comprobación:* en el móvil.

## Historial

### T22, 2026-11-14

**Confirmación de captura (ADR-0075):** al pulsar Foto o Vídeo en un spot o ruta que aún no está en marcha, un diálogo propio informa dónde se guardará lo capturado y avisa: «Finaliza automáticamente a medianoche si no se termina o cancela antes.»

### La ✕ también en lo que está en marcha, 2026-11-18 (ADR-0097)

Decidido por el usuario: con un spot o ruta en marcha y estando fuera de él, su fila del panel lleva también la ✕ roja al final, porque «Terminar» se cortaba en el texto y no se veía cómo salir. Tocarla termina la marcha y abre su pantalla, como «Terminar». Dentro del spot, la ✕ sigue dejándolo, y lo termina si estaba en marcha.

### La ✕ termina y se sigue en el mapa, 2026-12-02 (ADR-0142)

Decidido por el usuario, al poner en marcha un spot o ruta con solo elegirlo: la ✕ con la marcha en curso, dentro o fuera del spot, la termina y se sigue en el mapa, sin abrir su pantalla. «Terminar», en el texto de la fila, la sigue abriendo. Después, pedido por el usuario: dentro, la primera ✕ solo deja de seguir y el spot o ruta sigue elegido, «porque el usuario puede volver a seguir»; la siguiente ✕ lo deja.
