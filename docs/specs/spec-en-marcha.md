# En marcha

- **Capacidad:** En marcha

Un spot o una ruta en marcha: lo que se haga con la cámara del móvil entra en él por la hora.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/marcha.ts`, `src/componentes/EnMarcha.tsx`, `src/componentes/ControlMarcha.tsx`, `src/componentes/avisosMarcha.ts`, `src/notificaciones.ts`
- **Pruebas:** `tests/marcha.test.ts`
- **ADR:** [0075](https://github.com/palices/daspot/blob/develop/docs/adr/0075-dialogo-propio-antes-de-capturar.md), [0097](https://github.com/palices/daspot/blob/develop/docs/adr/0097-equis-en-la-fila-de-lo-que-esta-en-marcha.md), [0113](https://github.com/palices/daspot/blob/develop/docs/adr/0113-spotcam-camara-dentro-de-daspot.md), [0142](https://github.com/palices/daspot/blob/develop/docs/adr/0142-elegir-un-spot-lo-pone-en-marcha-y-bocadillo-de-la-camara.md)
- **Backlog:** T22

## Requisitos

- [RF-17](../requisitos/rf-17-fotos-de-la-camara-en-marcha.md): Quiero hacer fotos con la cámara normal del móvil durante una salida y que vayan solas a su ruta o spot · Should · Hecho (Android)

## Historial

### T22, 2026-11-14

**Confirmación de captura (ADR-0075):** al pulsar Foto o Vídeo en un spot o ruta que aún no está en marcha, un diálogo propio informa dónde se guardará lo capturado y avisa: «Finaliza automáticamente a medianoche si no se termina o cancela antes.»

### La ✕ también en lo que está en marcha, 2026-11-18 (ADR-0097)

Decidido por el usuario: con un spot o ruta en marcha y estando fuera de él, su fila del panel lleva también la ✕ roja al final, porque «Terminar» se cortaba en el texto y no se veía cómo salir. Tocarla termina la marcha y abre su pantalla, como «Terminar». Dentro del spot, la ✕ sigue dejándolo, y lo termina si estaba en marcha.

### La ✕ termina y se sigue en el mapa, 2026-12-02 (ADR-0142)

Decidido por el usuario, al poner en marcha un spot o ruta con solo elegirlo: la ✕ con la marcha en curso, dentro o fuera del spot, la termina y se sigue en el mapa, sin abrir su pantalla. «Terminar», en el texto de la fila, la sigue abriendo. Después, pedido por el usuario: dentro, la primera ✕ solo deja de seguir y el spot o ruta sigue elegido, «porque el usuario puede volver a seguir»; la siguiente ✕ lo deja.

