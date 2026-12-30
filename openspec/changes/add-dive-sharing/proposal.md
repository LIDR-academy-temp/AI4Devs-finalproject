# Proposal

## Why

Compartir es la forma de enseñar una inmersión fuera de ScubaLog y la principal vía para atraer usuarios nuevos: quien recibe el enlace ve una vista previa y, para ver el resto, se registra. Este cambio añade compartir por WhatsApp y Facebook, la vista previa en el mensaje, la vista previa para quien no tiene sesión y el aviso de «inmersión no disponible». Es la épica **E6 — Compartir**.

**Cubre:**
- épica E6, historias **HU-53 a HU-59**, y los requisitos **RF-43 a RF-47**;
- la excepción de **RF-7** y **RNF-7** para la vista previa pública;
- los criterios de **HU-10** que se dejaron para E6 (CA-2, la vista previa compartida).

Es la base del flujo de éxito de compartir.

**Depende de** `add-dive-discovery` y, a través de él, de los cambios de E1 a E4 del MVP. Forma parte del **MVP** y es su último cambio.

## What Changes

- **Compartir** (HU-53, HU-54):
  - en la ficha de una inmersión **propia y pública**, dos opciones: **WhatsApp** y **Facebook**, ninguna más;
  - WhatsApp se abre con un mensaje con el título y el enlace, en la aplicación o en la versión web;
  - Facebook se abre con el enlace listo para publicar;
  - el buceador decide a quién lo envía y si lo publica. ScubaLog no envía nada, no ve sus contactos ni pide permisos sobre sus cuentas;
  - se abre en otra pestaña o aplicación, así que, si cancela, sigue en la ficha y con la sesión;
  - junto a las opciones, un texto siempre visible avisa de que el título, la primera foto y el país se verán sin tener cuenta.
- **Sin compartir** (HU-55):
  - en una inmersión privada no se ofrece compartir y se explica que tiene que ser pública;
  - si pasa a privada con la ficha abierta, no se comparte y se explica por qué;
  - en las inmersiones de otros no se ofrece nunca.
- **Vista previa en el mensaje** (HU-56):
  - el título tal como se escribió, la primera foto (o una imagen genérica de ScubaLog si no tiene) y el país en el idioma del autor;
  - sin datos ocultos en la foto y sin ningún otro dato, ni el autor;
  - funciona con cualquier foto admitida;
  - se reconoce que procede de ScubaLog;
  - tras editar el título o la primera foto, al volver a compartir sale la nueva.
- **Vista previa para el visitante** (HU-57):
  - el título, la primera foto o la genérica y el país;
  - una frase que explica qué es ScubaLog y la invitación a registrarse o iniciar sesión;
  - ningún otro dato ni enlace a contenido protegido;
  - en el idioma del navegador, con la opción de cambiarlo;
  - adaptada a 360 px, y con un aviso con «Reintentar» si no carga;
  - con sesión, el mismo enlace abre directamente la ficha.
- **Llegar a la ficha tras identificarse** (HU-58):
  - tras iniciar sesión o registrarse con email (también tras errores o pasar de un formulario a otro), se llega a esa ficha;
  - si se abandona, otro día se entra en el feed;
  - si la inmersión ha dejado de estar disponible, se crea la cuenta y se ve el aviso;
  - el autor llega a su ficha con sus opciones;
  - «Volver» desde una ficha a la que se ha llegado por un enlace lleva al feed.
- **Inmersión no disponible** (HU-59):
  - un mismo aviso, sin motivo y sin título, foto ni país, para una inmersión privada, eliminada o de un autor dado de baja, igual que para una que nunca existió;
  - con y sin sesión, y la primera foto deja de poder obtenerse;
  - el autor sí ve su ficha;
  - qué hacer después: registrarse o entrar si no hay sesión, e ir al feed si la hay;
  - el enlace vuelve a funcionar si la inmersión vuelve a ser pública.
- **Idioma sin sesión**: la aplicación elige el idioma del navegador cuando no hay una elección guardada, y las pantallas sin sesión ofrecen cambiarlo (lo exige HU-57 CA-6 y CA-7). E8 reutilizará las dos piezas.

## Capabilities

### New Capabilities
- `dive-sharing`: las opciones de compartir en la ficha, cuándo se ofrecen y el mensaje que se prepara.
- `shared-dive-preview`: la vista previa en el mensaje, la vista previa para el visitante, la llegada a la ficha tras identificarse y el aviso de «inmersión no disponible».

### Modified Capabilities
- Ninguna en `openspec/specs/`. Este cambio usa la excepción que `access-control` (de `add-email-auth`) ya prevé para la vista previa pública. También cambia lo que hace «Volver» de `dive-detail` (de `add-my-dives`) cuando se llega por un enlace compartido. Esas especificaciones aún no están archivadas.

## Impact

- **Backend**:
  - `POST /api/dives/:id/share`, que comprueba en el momento si se puede compartir y devuelve el enlace y el texto;
  - `GET /api/public/dives/:id`, la vista previa sin sesión;
  - `GET /api/public/dives/:id/og-image`, la imagen de 1200 × 630 para el mensaje;
  - `DiveAccessPolicy` permite la primera foto de una inmersión disponible sin sesión.
- **Frontend**:
  - la ficha `/dives/[id]` sale del grupo `(app)`: con sesión muestra la ficha, sin sesión la vista previa, con las etiquetas Open Graph en los dos casos;
  - las opciones de compartir en la ficha;
  - la imagen genérica de ScubaLog;
  - el idioma según el navegador y el selector de idioma en las pantallas sin sesión;
  - los textos en los dos idiomas.
- **Dependencias**: ninguna nueva. No se usan los SDK de Facebook ni de WhatsApp, sino sus direcciones públicas para compartir.

## Fuera de este cambio

- **Inmersiones ocultas por moderación y autores bloqueados** (HU-55 CA-2, CA-5 en lo que toca a las ocultas y CA-6, HU-58 CA-8, HU-59 CA-3, CA-4 en lo que toca al bloqueo y CA-11 en lo que toca a las ocultas y al bloqueo): llegan con **E7**, en la **fase 2**. Las dos comprobaciones de este cambio («¿se puede compartir?» y «¿está disponible sin sesión?») viven en `visibility.ts`, así que E7 solo tiene que ampliarlas allí.
- **Contar las veces que se pulsa compartir y los registros que empiezan o terminan desde una vista previa** (HU-53 CA-8, HU-54 CA-7 y HU-58 CA-10, RF-59): **E9**, en la **fase 2**. Este cambio deja el punto donde contarlos: `POST /api/dives/:id/share` y el destino `next` de la vista previa.
- **El idioma guardado en la cuenta** (RF-56): **E8**, en la **fase 2**.
- **Llegar a la ficha tras entrar con Google** (HU-58 CA-3 y CA-11): lo añade `add-google-sign-in`, en la **fase 2**, conservando `next` en su flujo.
- Copiar el enlace, compartir con otras aplicaciones o desde el listado, y elegir la imagen de la vista previa: fuera del MVP.
