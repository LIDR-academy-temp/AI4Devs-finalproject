# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

Descubrir inmersiones de otros (E4) solo es la mitad de la parte social: el buceador también necesita valorar lo que ve y guardar lo que le interesa para planificar un viaje. Este cambio añade los «me gusta» y las favoritas. Es la épica **E5 — Interacción social**.

**Cubre:**
- épica E5, historias **HU-47 a HU-52**, y los requisitos **RF-37 a RF-42**;
- **HU-36** (número de «me gusta» en la ficha, RF-27), que E3 dejó para este cambio;
- la parte de **RF-9** que toca a los «me gusta» y las favoritas (desaparecen con la baja);
- la parte de **RF-48** que dice que el administrador puede dar «me gusta» y guardar favoritas como cualquier buceador.

**Depende de** `add-dive-discovery` y, a través de él, de los cambios de E1 a E3.

## What Changes

- **«Me gusta»** (HU-47, HU-48):
  - se da y se quita desde la ficha de una inmersión pública de otro, nunca desde el feed ni en las propias;
  - como máximo uno por persona y se recuerda en cualquier dispositivo;
  - quitarlo no pide confirmación;
  - el número cambia al momento. Si falla, se avisa y todo vuelve a como estaba;
  - con pulsaciones seguidas queda la última;
  - si la inmersión ha dejado de estar disponible, se indica y no se registra;
  - el autor no recibe ningún aviso;
  - el botón dice su estado sin depender del color.
- **Número de «me gusta» en la ficha** (HU-36):
  - se ve también en las propias, incluidas las privadas, sin decir quién los ha dado;
  - está al día al abrir la ficha;
  - el de quien se da de baja deja de contar.
- **Favoritas** (HU-49, HU-50):
  - se guarda una inmersión pública de otro desde su ficha, sin límite y una sola vez;
  - es independiente del «me gusta»;
  - se quita desde la ficha o desde el listado, sin confirmación y con la opción de deshacerlo en el momento;
  - son **privadas**: nadie sabe qué ha guardado otro ni cuántos han guardado una inmersión.
- **Listado de favoritas** (HU-51):
  - la guardada más recientemente primero, con los mismos datos que el feed y siempre al día;
  - carga por partes, vuelta al mismo punto, avisos de vacío y de error;
  - adaptado a 360 px.
- **Favoritas que dejan de estar disponibles** (HU-52):
  - desaparecen del listado sin huecos ni avisos si pasan a privadas o se eliminan, y para siempre si su autor se da de baja;
  - reaparecen si vuelven a ser públicas;
  - si se pulsa una que acaba de dejar de estar disponible, se indica y sale de la lista.
- La cabecera añade **«Favoritas»**.

## Capabilities

### New Capabilities
- `dive-likes`: dar y quitar «me gusta» y el número de «me gusta» en la ficha.
- `dive-favorites`: guardar y quitar favoritas, el listado de favoritas y qué pasa con las que dejan de estar disponibles.

### Modified Capabilities
- Ninguna en `openspec/specs/`. Este cambio añade a la ficha de `add-my-dives` y `add-dive-discovery` el número de «me gusta» y los dos botones. Esas especificaciones aún no están archivadas.

## Impact

- **Base de datos**: tablas `DiveLike` y `DiveFavorite`, con borrado en cascada cuando se elimina la inmersión o el usuario.
- **Backend**: rutas `PUT` y `DELETE /api/dives/:id/like`, `PUT` y `DELETE /api/dives/:id/favorite`, y `GET /api/me/favorites`. `GET /api/dives/:id` añade el número de «me gusta» y el estado de los dos botones para quien la ve.
- **Frontend**: los botones de «me gusta» y favorita en la ficha, la pantalla `/favorites`, el enlace en la cabecera y los textos en los dos idiomas.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- **Ocultas por moderación y usuarios bloqueados** (HU-52 CA-3, CA-4 y CA-7, y HU-36 CA-8): llegan con **E7**. Las favoritas usan la misma definición de visibilidad de E4, así que E7 solo tiene que ampliarla. El número de «me gusta» ya cuenta los de cualquier usuario existente, que es lo que pide HU-36 CA-8.
- **El administrador como buceador** (HU-47 CA-12 y HU-49 CA-11): aquí no hay ninguna diferencia por rol. E7 crea el rol y comprueba que se mantiene.
- Ver quién ha dado «me gusta», actualizar el número en directo con la ficha abierta, dar «me gusta» desde el feed y filtrar las favoritas: fuera del MVP.
