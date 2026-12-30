# Proposal

## Why

Con E2 el buceador ya registra inmersiones, pero solo puede llegar a cada una justo después de guardarla. Este cambio le da su historial: un listado y un mapa con todas sus inmersiones y una ficha completa de cada una. Es la épica **E3 — Mis inmersiones**.

**Cubre:** épica E3, historias **HU-30, HU-32, HU-33 y HU-34**, y la parte de **HU-31** que no depende de la moderación. Requisitos **RF-23, RF-24** (pública y privada), **RF-25, RF-26** y **RF-27** (salvo el vídeo y los «me gusta»). Completa el flujo de éxito **C-2** (ver la inmersión en el listado, en el mapa y en la ficha).

**Depende de** `add-dive-records` y `add-dive-photos`. Forma parte del **MVP**.

## What Changes

- **Listado de mis inmersiones** (HU-30):
  - todas las del buceador y solo las suyas, de la fecha más reciente a la más antigua; en el mismo día, la de hora más tarde primero, y las que no tienen hora después, de la registrada más recientemente a la más antigua;
  - cada una con título, fecha, país, profundidad, duración, primera foto si la tiene y su visibilidad;
  - carga por partes hasta la más antigua, sin bloquear la pantalla;
  - al volver de una ficha, el listado sigue en el mismo punto, y refleja al momento lo que se acaba de crear, editar o eliminar;
  - mensaje para registrar la primera si no hay ninguna, y un aviso con «Reintentar» si falla la carga, sin decir que no hay inmersiones.
- **Visibilidad en el listado y en el mapa** (HU-31, parte): pública o privada, indicada con texto e icono, no solo con color, y en el idioma de la interfaz.
- **Mapa de mis inmersiones** (HU-32):
  - un punto por cada inmersión del buceador, públicas y privadas, con las privadas distinguibles sin depender del color;
  - encuadre inicial para verlas todas, y puntos cercanos agrupados con su número;
  - al volver de una ficha, la misma zona y el mismo zoom;
  - mapa vacío con una invitación si no hay ninguna, y un aviso con «Reintentar» si no carga, con el listado siempre disponible como alternativa equivalente para el teclado y los lectores de pantalla.
- **Ficha completa** (HU-33, HU-34):
  - se abre desde el listado o desde el mapa, y «Volver» regresa al sitio de origen;
  - todos los datos rellenados, el país y el punto en un pequeño mapa, con fechas y cifras en el formato del idioma;
  - tiene una dirección propia que sobrevive a recargar la página, y avisa si la inmersión ya no existe;
  - las fotos: ampliar, pasar de una a otra deslizando, con los controles o con el teclado; aviso en lugar de una foto que no carga; datos legibles mientras las fotos cargan.
- **Navegación**: «Mis inmersiones» en la cabecera. Hasta que exista el feed (E4), la página de inicio lleva al listado, y tras eliminar una inmersión se vuelve al listado.

## Capabilities

### New Capabilities
- `my-dives`: el listado y el mapa de las inmersiones propias, su orden, carga, estados y navegación.
- `dive-detail`: la ficha completa de una inmersión: datos, formato según el idioma, mapa del punto, fotos, dirección propia y navegación de vuelta.

### Modified Capabilities
- Ninguna en `openspec/specs/`. `dive-detail` amplía la ficha básica de `dive-records` y lo que `dive-photos` especifica para la ficha. Esas especificaciones aún no están archivadas.

## Impact

- **Backend**: rutas `GET /api/me/dives` (listado por partes) y `GET /api/me/dives/points` (puntos para el mapa), con un índice para el orden.
- **Frontend**: pantallas `/dives` (listado) y `/dives/map` (mapa), ficha ampliada con mapa del punto y visor de fotos, enlace en la cabecera y textos en los dos idiomas. Dependencia nueva: `supercluster`, para agrupar los puntos.
- **Configuración**: ninguna nueva. Se reutiliza la configuración del mapa de E2-a.

## Fuera de este cambio

- **«Oculta por moderación»** en el listado, el mapa y la ficha (HU-31 CA-3 y CA-4, HU-32 CA-3, HU-37; RF-24, RF-28): llega con la moderación (**E7**), en la **fase 2**, que es donde nace ese estado.
- **Número de «me gusta» en la ficha** (HU-36; RF-27): llega con los «me gusta» (**E5**), en la **fase 2**.
- **Vídeo en la ficha** (HU-35; RF-17, RF-27): llega con `add-dive-video`, en la **fase 2**, que incluye también el reproductor ajustado al móvil, la pantalla completa y que deje de sonar al salir.
- **Compartir desde la ficha** (RF-43, RF-44): E6.
- **Filtrar o buscar en las inmersiones propias** (Q-4 de E3): fuera del MVP.
- **Feed como pantalla de entrada** (RF-29): E4 sustituirá la redirección provisional de la página de inicio.
