# Proposal

## Why

Hasta ahora cada buceador solo ve lo suyo. Este cambio abre la parte social de ScubaLog: descubrir dónde bucean otros, en un feed, en un mapa y buscando personas, sin romper nunca la privacidad de las inmersiones privadas. Es la épica **E4 — Descubrir inmersiones**.

**Cubre:** épica E4, historias **HU-38 a HU-46**, y los requisitos **RF-29 a RF-36**, **RNF-4, RNF-5** y **RNF-6**. Es la base de los flujos de éxito que implican explorar.

**Depende de** `add-my-dives` y, a través de él, de los cambios de E1 y E2.

## What Changes

- **Feed** (HU-38), que pasa a ser la **pantalla de entrada** de la aplicación:
  - solo inmersiones públicas de otros usuarios, por fecha de inmersión con el mismo orden que el listado propio;
  - cada una con título, fecha, país, autor, profundidad, duración y primera foto;
  - carga por partes, vuelta al mismo punto, avisos de vacío y de error;
  - primeros resultados en menos de 3 s en un móvil medio con 4G, también con más de 1.000 inmersiones públicas;
  - un acceso visible para registrar una inmersión.
- **Filtros** (HU-39, HU-40, HU-41):
  - por **país**, elegido de una lista en el idioma de la interfaz y en orden alfabético con solo los países que tienen inmersiones visibles, territorios incluidos;
  - por **texto del título**, en cualquier posición y sin distinguir mayúsculas, acentos ni la eñe, con los símbolos tal cual y los espacios de los extremos ignorados;
  - combinables, siempre a la vista y que se pueden quitar uno a uno o los dos a la vez;
  - se mantienen al volver de una ficha y al pasar entre el feed y el mapa público, y no se arrastran a una sesión nueva.
- **Buscar usuarios** (HU-42): por una parte del nombre de usuario o del nombre visible, sin distinguir mayúsculas ni acentos, desde 2 caracteres. Muestra los dos nombres y nada más. Va primero quien tiene exactamente ese nombre de usuario y después el resto por nombre visible. No incluye al propio buceador. Incluye a quien no tiene inmersiones públicas.
- **Inmersiones de un usuario** (HU-43): sus nombres y sus inmersiones públicas por fecha. Se llega desde la búsqueda, el feed o una ficha. Si no tiene ninguna, se explica, y si ya no existe, se indica que no está disponible.
- **Mapa público** (HU-44): un punto por inmersión del feed, con los mismos filtros. Encuadre inicial y tras filtrar, puntos agrupados que se distinguen por título y autor, vuelta a la misma zona, avisos de vacío y de fallo, y el feed como alternativa equivalente.
- **Ficha de una inmersión de otro** (HU-45): los mismos datos, país, mapa, fotos y vídeo que la propia, más su autor. Sin editar, eliminar ni compartir. «No disponible» si ha dejado de poder verse.
- **Privadas protegidas en todas partes** (HU-46): ni en el feed, ni en la lista de un usuario, ni en el mapa, ni en la lista de países, ni por enlace directo, ni sus fotos, ni para un administrador. Con efecto inmediato y tratándolas como si no existieran.

## Capabilities

### New Capabilities
- `dive-discovery`: el feed, sus filtros por país y título, y el mapa público.
- `user-search`: buscar usuarios y ver las inmersiones públicas de uno.
- `dive-visibility`: qué inmersiones puede ver cada persona en cualquier pantalla o ruta, y la ficha de una inmersión ajena.

### Modified Capabilities
- Ninguna en `openspec/specs/`. La ficha ajena amplía `dive-detail`, y la redirección provisional de la página de inicio de `add-my-dives` se sustituye por el feed. Esas especificaciones aún no están archivadas.

## Impact

- **Base de datos**: extensiones `unaccent` y `pg_trgm` (incluidas en la imagen de PostGIS), índices para el feed y para las búsquedas sin acentos.
- **Backend**: rutas `GET /api/feed`, `GET /api/feed/points`, `GET /api/feed/countries`, `GET /api/users`, `GET /api/users/:username` y `GET /api/users/:username/dives`. Además, `DiveAccessPolicy` se amplía a las públicas de otros, lo que abre también sus fotos.
- **Frontend**: el feed en `/`, el mapa público en `/map`, la búsqueda en `/users`, la página de un usuario en `/users/[username]`, la ficha ajena en `/dives/[id]`, los filtros compartidos en la dirección y los textos en los dos idiomas.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- **Excluir las inmersiones ocultas por moderación y las de usuarios bloqueados**, y quitar a los bloqueados de la búsqueda (HU-38 CA-4 y CA-5, HU-42 CA-8, HU-43 CA-3 y CA-7, HU-44 CA-2, HU-45 CA-9): llega con **E7**, que crea esos estados. Este cambio concentra las reglas en un único sitio para que E7 solo tenga que añadirlas allí.
- **«Me gusta» y favorita en la ficha ajena** (HU-45 CA-2 y CA-8): **E5**.
- **Vista previa sin sesión de una inmersión compartida** (HU-46 CA-7): **E6**.
- **Medición de rendimiento con usuarios reales**: las comprobaciones de RNF-4 y RNF-5 se hacen con una prueba automatizada y datos de prueba.
