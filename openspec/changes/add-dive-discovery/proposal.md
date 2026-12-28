# Proposal

## Why

Hasta ahora cada buceador solo ve lo suyo. Este cambio abre la parte social de ScubaLog: descubrir dónde bucean otros, en un feed y en un mapa, sin romper nunca la privacidad de las inmersiones privadas. Es la épica **E4 — Descubrir inmersiones**.

**Cubre:** épica E4, historias **HU-38, HU-39, HU-44, HU-45 y HU-46**, y los requisitos **RF-29 a RF-31, RF-35, RF-36**, **RNF-4, RNF-5** y **RNF-6**. Cubre el flujo de éxito **C-3** del MVP.

**Depende de** `add-my-dives` y, a través de él, de los cambios de E1 y E2 del MVP. Forma parte del **MVP**; el filtro por título y la búsqueda de usuarios quedan para la fase 2 (`add-discovery-search`).

## What Changes

- **Feed** (HU-38), que pasa a ser la **pantalla de entrada** de la aplicación:
  - solo inmersiones públicas de otros usuarios, por fecha de inmersión con el mismo orden que el listado propio;
  - cada una con título, fecha, país, autor, profundidad, duración y primera foto;
  - carga por partes, vuelta al mismo punto, avisos de vacío y de error;
  - primeros resultados en menos de 3 s en un móvil medio con 4G, también con más de 1.000 inmersiones públicas;
  - un acceso visible para registrar una inmersión.
- **Filtro por país** (HU-39):
  - elegido de una lista en el idioma de la interfaz y en orden alfabético con solo los países que tienen inmersiones visibles, territorios incluidos;
  - siempre a la vista y que se puede quitar;
  - se mantiene al volver de una ficha y al pasar entre el feed y el mapa público, y no se arrastra a una sesión nueva.
- **Mapa público** (HU-44): un punto por inmersión del feed, con el mismo filtro. Encuadre inicial y tras filtrar, puntos agrupados que se distinguen por título y autor, vuelta a la misma zona, avisos de vacío y de fallo, y el feed como alternativa equivalente.
- **Ficha de una inmersión de otro** (HU-45): los mismos datos, país, mapa y fotos que la propia, más su autor. Sin editar, eliminar ni compartir. «No disponible» si ha dejado de poder verse.
- **Privadas protegidas en todas partes** (HU-46): ni en el feed, ni en el mapa, ni en la lista de países, ni por enlace directo, ni sus fotos, ni para un administrador. Con efecto inmediato y tratándolas como si no existieran.

## Capabilities

### New Capabilities
- `dive-discovery`: el feed, su filtro por país y el mapa público.
- `dive-visibility`: qué inmersiones puede ver cada persona en cualquier pantalla o ruta, y la ficha de una inmersión ajena.

### Modified Capabilities
- Ninguna en `openspec/specs/`. La ficha ajena amplía `dive-detail`, y la redirección provisional de la página de inicio de `add-my-dives` se sustituye por el feed. Esas especificaciones aún no están archivadas.

## Impact

- **Base de datos**: índices parciales para el feed.
- **Backend**: rutas `GET /api/feed`, `GET /api/feed/points` y `GET /api/feed/countries`. Además, `DiveAccessPolicy` se amplía a las públicas de otros, lo que abre también sus fotos.
- **Frontend**: el feed en `/`, el mapa público en `/map`, la ficha ajena en `/dives/[id]`, el filtro compartido en la dirección y los textos en los dos idiomas.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- **Filtro por texto del título, combinar filtros, buscar usuarios e inmersiones de un usuario** (HU-40 a HU-43; RF-32 a RF-34): cambio `add-discovery-search`, en la **fase 2**.
- **Vídeo en la ficha ajena**: llega con `add-dive-video`, en la **fase 2**.

- **Excluir las inmersiones ocultas por moderación y las de usuarios bloqueados**, y quitar a los bloqueados de la búsqueda (HU-38 CA-4 y CA-5, HU-42 CA-8, HU-43 CA-3 y CA-7, HU-44 CA-2, HU-45 CA-9): llega con **E7**, en la **fase 2**, que crea esos estados. Este cambio concentra las reglas en un único sitio para que E7 solo tenga que añadirlas allí.
- **«Me gusta» y favorita en la ficha ajena** (HU-45 CA-2 y CA-8): **E5**, en la **fase 2**.
- **Vista previa sin sesión de una inmersión compartida** (HU-46 CA-7): **E6**.
- **Medición de rendimiento con usuarios reales**: las comprobaciones de RNF-4 y RNF-5 se hacen con una prueba automatizada y datos de prueba.
