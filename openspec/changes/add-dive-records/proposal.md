# Proposal

## Why

Registrar inmersiones es el corazón de ScubaLog: sin ellas no hay historial, ni feed, ni mapa, ni nada que compartir. Este cambio es el primer bloque de la épica **E2 — Registro de inmersiones**. Permite crear, editar y eliminar inmersiones con todos sus datos, incluida la ubicación con su país.

**Cubre:** épica E2, historias **HU-13 a HU-17, HU-19 a HU-21, HU-25 a HU-29 y HU-80**, y los requisitos **RF-10 a RF-13, RF-15, RF-18 a RF-22** y **RF-64**. Contribuye a **RNF-3** (registrar en menos de 2 minutos) y a **RNF-6** (las privadas solo para su autor). Es la primera parte del flujo de éxito **C-2**.

**Depende de** `add-email-auth` (sesiones, protección y el borrado manual de una cuenta, que borra también las inmersiones). Forma parte del **MVP**.

## What Changes

- **Crear una inmersión** (HU-13, HU-14, HU-15):
  - campos obligatorios: título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad; todos vacíos salvo la visibilidad;
  - avisos de todos los campos que faltan a la vez, junto a cada campo y accesibles;
  - fecha entre el 1 de enero de 1900 y hoy en el dispositivo, sin hora futura;
  - duración entera de 1 a 1.440 minutos y profundidad de más de 0 a 350 metros con un decimal;
  - un doble clic no crea dos inmersiones, y lo escrito no se pierde si falla el guardado;
  - se pide confirmación al salir con cambios, y al guardar se va a la ficha.
- **Gas y mezcla** (HU-19, HU-20): Aire, Nitrox o Trimix sin elección previa. Porcentajes opcionales y enteros: oxígeno de 22 a 100 en Nitrox; oxígeno y helio de 1 a 100 en Trimix, con una suma de 100 como máximo. Al cambiar de gas solo se conservan los porcentajes que siguen valiendo.
- **Datos opcionales** (HU-21): hora, centro de buceo y compañero (hasta 100 caracteres) y notas (hasta 2.000), como texto libre.
- **Ubicación** (HU-16, HU-17):
  - marcar o mover un único punto en un mapa, también con el teclado, sin moverlo por accidente al desplazar el mapa;
  - buscar un lugar por su nombre y elegir entre resultados que indican región y país, con un punto ya propuesto que se puede ajustar;
  - avisos si el mapa o la búsqueda fallan, sin perder lo escrito.
- **País propuesto y elegible** (HU-80): al elegir un lugar buscado o marcar el punto, se propone el país que indica el buscador de lugares. Si no lo indica, como mar adentro, el buceador lo elige de la lista de ISO 3166-1 (territorios y Antártida incluidos), y siempre lo puede corregir. Es obligatorio. Sin PostGIS. Se ve antes de guardar, no se puede elegir y se muestra en el idioma de la interfaz. Sin país no se guarda.
- **Visibilidad** (HU-25, HU-27): pública por defecto en cada inmersión nueva, con una explicación de lo que significa. Se cambia al editar, sin confirmación aparte.
- **Editar** (HU-26): cualquier dato, con las mismas reglas; se puede cancelar con confirmación; gana el último guardado; si la inmersión ya no existe, se avisa sin volver a crearla.
- **Eliminar** (HU-28): con una confirmación que indica el título y que no se puede deshacer. Es definitivo, y si ya no existía se avisa.
- **Solo el autor** (HU-29): nadie más puede editar ni eliminar una inmersión, por ninguna vía. Una privada ajena se trata como si no existiera.
- **Ficha básica para el autor**: muestra los datos rellenados y el país, con las opciones de editar y eliminar. E3 la completará con el mapa y los «me gusta», E2-b con las fotos y E2-c con el vídeo.
- **El borrado de una cuenta borra sus inmersiones**: se usa el `AccountDeletionService` de `add-email-auth`.

## Capabilities

### New Capabilities
- `dive-records`: crear, ver (el autor), editar y eliminar inmersiones; sus campos, validaciones, gas y mezcla, visibilidad y permisos.
- `dive-location`: indicar la ubicación en el mapa o buscando un lugar, y el país propuesto o elegido.

### Modified Capabilities
- Ninguna en `openspec/specs/`. La inclusión de las inmersiones en el borrado amplía `account-removal` (`add-email-auth`), que aún no está archivada: se especifica en `dive-records`.

## Impact

- **Base de datos**: la tabla de inmersiones. Sin PostGIS: la imagen de Docker sigue siendo `postgres:18`.
- **Backend**: módulo `dives`, con rutas bajo `/api/dives` y `/api/countries`, y la lista de códigos de ISO 3166-1.
- **Frontend**: formulario de inmersión (crear y editar), mapa con **MapLibre GL JS** y los mapas de **OpenFreeMap**, búsqueda de lugares con **Photon**, ficha básica, confirmaciones y textos en los dos idiomas. Dependencias nuevas: `maplibre-gl` y `react-map-gl`.
- **Configuración y externo**: las direcciones del estilo del mapa (OpenFreeMap) y del buscador (Photon), con valores públicos por defecto. Son servicios gratuitos sobre OpenStreetMap que no piden clave ni cuenta.
- **Documentación**: `AGENTS.md` (variables del mapa y estado actual).

## Fuera de este cambio

- **País calculado con precisión** en el servidor, también mar adentro (HU-18; RF-14): cambio `add-precise-country`, en la **fase 2**.
- **Fotos** (HU-22, HU-23; RF-16): cambio **E2-b**.
- **Vídeo** (HU-24; RF-17): cambio **E2-c**, en la **fase 2**.
- **Listado y mapa de mis inmersiones y ficha completa** (E3). Por eso, tras eliminar se vuelve a la página de inicio, hasta que exista el listado.
- **Ver las inmersiones públicas de otros** (feed, búsqueda, mapa público y ficha ajena; HU-25 CA-3, HU-26 CA-7, HU-27 CA-1 y CA-2): E4. Aquí solo se garantiza que las privadas no son accesibles para nadie más.
- **«Me gusta», favoritas y enlaces compartidos** al editar, cambiar la visibilidad o eliminar (HU-26 CA-8, HU-27 CA-3 a CA-5, HU-28 CA-6 y CA-7): E5 y E6.
- **Moderación** (inmersiones ocultas y el administrador; HU-26 CA-9 y CA-12, HU-27 CA-7, HU-28 CA-8, HU-29 CA-5): E7.
- **Medir el tiempo de registro con usuarios reales** (HU-13 CA-3, RNF-3): pruebas con usuarios de §9 del PRD.
- **Revisión de cookies** de los servicios externos (T-3): antes de publicar. OpenFreeMap y Photon no las necesitan.
