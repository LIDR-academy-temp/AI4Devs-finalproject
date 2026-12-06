# RF-17. Quiero hacer fotos con la cámara normal del móvil durante una salida y que vayan solas a su ruta o spot

- **Capacidad:** [En marcha](../specs/spec-en-marcha.md)
- **Prioridad:** Should
- **Estado:** Hecho (Android)

**Historia**

- **Como** persona que está haciendo una salida, **quiero** que las fotos tomadas con la cámara normal del móvil entren en la ruta o spot activo, **para** no tener que clasificarlas una por una al terminar.

**Criterios de aceptación**

- Poner un spot o ruta "en marcha" (uno a la vez; termina solo a medianoche)
- lo que se haga con la cámara del móvil en ese tiempo (sin capturas de pantalla ni WhatsApp) entra en él por la hora al volver a DaSpot
- barra "En marcha" con Foto, Vídeo y Terminar en Mis spots
- accesos rápidos del icono ("Foto en «X»" y "Terminar")
- en Android, notificación fija mientras dure la marcha, con Foto y Terminar (Foto, como la de los accesos del icono y la de la barra "En marcha", abre el mapa en lo que está en marcha con la SpotCam, ADR-0113) (en iOS, Live Activity pendiente; con «Sígueme», la de la grabación, sin botones, RF-18)
- al empezar, se explica el permiso antes de pedirlo y, si falta algo (permiso, canal o estilo de la pantalla de bloqueo), un aviso lleva al ajuste justo
- la ✕ roja de la fila de lo que está en marcha termina la marcha y se sigue en el mapa, sin abrir su pantalla: dentro de él, el spot o ruta sigue elegido, sin seguir, y la siguiente ✕ lo deja; fuera, solo la termina. «Terminar», en el texto de la fila, sí abre su pantalla (ADR-0142)
- terminar la marcha no deja el mapa ni las listas con datos antiguos
- la SpotCam y la cámara del móvil no pisan el mismo estado de captura

**Escenarios**

1. **Uno a la vez.** CUANDO se pone en marcha un spot o una ruta ENTONCES deja de estarlo el que lo estuviera. — *Comprobación:* en el móvil.
2. **Por la hora.** CUANDO se hace una foto con la cámara del móvil mientras hay algo en marcha ENTONCES entra en ello al volver a DaSpot; las capturas de pantalla, las grabaciones de pantalla y lo de WhatsApp, no. — *Comprobación:* `tests/marcha.test.ts` («spotEnMarchaPara» y «esDeCamara»).
3. **Medianoche.** CUANDO no se termina la marcha ENTONCES termina sola al final del día en que empezó. — *Comprobación:* `tests/marcha.test.ts` («finAutomatico» y «caducada»).
4. **Notificación y accesos.** CUANDO hay algo en marcha en Android ENTONCES sale una notificación fija con Foto y Terminar, y el icono de la app tiene los accesos «Foto en «X»» y «Terminar»; Foto abre el mapa, dentro de lo que está en marcha, con la SpotCam. — *Comprobación:* en el móvil.
5. **Falta algo.** CUANDO falta el permiso de las notificaciones, su canal o el estilo de la pantalla de bloqueo ENTONCES se explica antes de pedirlo y un aviso lleva al ajuste justo. — *Comprobación:* en el móvil.
6. **La ✕ en marcha.** CUANDO, dentro de un spot o ruta en marcha (siguiendo), se toca la ✕ roja ENTONCES la marcha termina y el spot o ruta sigue elegido, sin seguir y sin abrir su pantalla; al tocar la ✕ otra vez, se deja y vuelven «Nuevo spot», «Nueva ruta» y las listas. Fuera de él, la ✕ de su fila solo termina la marcha. — *Comprobación:* en el móvil.

## Tickets

- Ninguno en esta copia.
