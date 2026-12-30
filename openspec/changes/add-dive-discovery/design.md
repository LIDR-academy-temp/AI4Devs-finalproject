# Design

## Context

- Parte de E3:
  - el orden total de inmersiones (`date DESC, time DESC NULLS LAST, createdAt DESC, id DESC`) con el cursor opaco;
  - el almacén en memoria del listado (`myDivesStore`), el proveedor de mapa con agrupación y la vista en la dirección;
  - la ficha completa con «Volver» según el origen;
  - la redirección provisional de `/` a `/dives`.
- Parte de E2-b: `DiveAccessPolicy`, que hoy solo deja ver al autor, y las fotos servidas a través de ella.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- **Una sola definición** de «visible para otros», reutilizada por todas las consultas y por la política de acceso. E7 añadirá allí la moderación y el bloqueo.
- Cumplir RNF-4 y RNF-5 con índices adecuados y paginación por cursor.
- Dejar preparado el filtro por título y la búsqueda de usuarios de la fase 2 (`add-discovery-search`) sin rehacer nada: los filtros van en la dirección y las consultas pasan por la misma regla de visibilidad.

**Non-Goals:**
- El filtro por título y la búsqueda de usuarios: fase 2 (`add-discovery-search`).
- Cargar el mapa por zonas: con los volúmenes del MVP basta con todos los puntos filtrados (ver los riesgos).

## Decisions

### 1. Una definición de visibilidad
- `backend/src/dives/visibility.ts` exporta:
  - `visibleToOthersWhere(viewerId)`, el filtro de Prisma `{ visibility: 'PUBLIC', authorId: { not: viewerId } }` para las listas de descubrimiento;
  - `canViewDive(viewer, dive)`, que es `dive.authorId === viewer.id || dive.visibility === 'PUBLIC'`.
- `DiveAccessPolicy.canView` (E2-b) pasa a usar `canViewDive`. Con ello, las fotos de las públicas también son visibles para cualquier usuario con sesión. Sin sesión siguen sin ser visibles hasta E6.
- Toda consulta de descubrimiento (feed, puntos, países y, en la fase 2, la lista de un usuario) **debe** construirse con `visibleToOthersWhere`. Una prueba lo comprueba buscando en el código consultas de `Dive` en los módulos de descubrimiento que no la usen.
- E7 ampliará ambas funciones con `hiddenAt IS NULL` y el autor no bloqueado.

### 2. Feed y rendimiento
- `GET /api/feed?country=XX&cursor=…` → `{ items: FeedItem[], nextCursor }`, con páginas de 20 y el mismo cursor y orden que E3.
- `FeedItem` = `DiveSummary` de E3 más `author: { username, displayName }`. No lleva el email ni nada más de la cuenta.
- **Índice parcial** para el orden del feed: `CREATE INDEX dive_feed_idx ON "Dive" (date DESC, time DESC NULLS LAST, "createdAt" DESC, id DESC) WHERE visibility = 'PUBLIC'`. Con el filtro de país, un índice parcial `("countryCode", date DESC, …)` con la misma condición.
- La exclusión de las propias (`authorId <> viewer`) se aplica sobre el índice sin problemas, porque elimina una fracción pequeña de las filas.
- **Primera página en el servidor**: `/` genera la primera página en el servidor (Next.js con la cookie reenviada). Así el usuario ve resultados sin esperar a otra petición del navegador.
- Miniaturas de 640 px con `loading="lazy"`, salvo las primeras 3 tarjetas, con `fetchpriority="high"` en la primera.
- **Medición** (RNF-4, RNF-5): una prueba de Playwright con 1.500 inmersiones públicas sembradas, perfil «móvil de gama media» (CPU ×4 más lenta y red «Fast 4G» emulada con CDP en Chromium) que mide el tiempo hasta la primera tarjeta visible y exige menos de 3 s. Además, una prueba e2e del backend exige que la primera página responda en menos de 300 ms en local con ese volumen.

### 3. Países disponibles
- `GET /api/feed/countries` → `{ countries: string[] }`, con `SELECT DISTINCT "countryCode"` y el filtro de visibilidad. Lo sirve el índice parcial por país.
- La interfaz traduce cada código con `Intl.DisplayNames` y ordena con `Intl.Collator(locale)` (HU-39 CA-5).
- El selector es el `combobox` accesible de países de E2 (`add-dive-records`), con la opción «Todos los países».
- Si el país de la dirección no está en la lista, porque ya no tiene inmersiones visibles, se aplica igual y el feed muestra «sin resultados» con «Quitar filtro» (HU-39 CA-8).

### 4. Filtros en la dirección
- El filtro vive en la dirección: `/?country=EG` y `/map?country=EG`. La fase 2 añadirá `q` para el título.
  - **Volver de una ficha** lo conserva (HU-41 CA-7).
  - **Pasar entre el feed y el mapa** es un enlace que copia los parámetros (CA-9).
  - **Una sesión nueva** entra en `/` sin parámetros (CA-8). Al iniciar sesión sin destino pendiente se va a `/`, nunca a la última dirección filtrada.
- El país se aplica al elegirlo, con `router.replace`, para no llenar el historial.
- Una barra de filtros aplicados muestra el país con su botón para quitarlo (HU-39 CA-7). La fase 2 añadirá ahí el título.
- El almacén en memoria del feed se indexa por el filtro, siguiendo la pauta de E3, para que al volver se restaure la posición de ese filtro.
- **Alternativa descartada:** guardar los filtros en el almacenamiento del navegador. Conservarlo entre sesiones iría contra HU-41 CA-8.

### 5. Mapa público
- `GET /api/feed/points?country` → `{ points: { id, latitude, longitude, title, authorDisplayName }[], truncated: boolean }`. Usa el mismo filtro que el feed, sin paginar y con un **máximo de 5.000** puntos, los más recientes. Si se supera, `truncated: true`, y la interfaz avisa de que se muestran los 5.000 más recientes y sugiere filtrar.
- La pantalla `/map` reutiliza el proveedor de mapa con agrupación de E3:
  - la ventana de un grupo en el zoom máximo, o la de un marcador, lista título y autor de cada inmersión, con su enlace a la ficha (HU-44 CA-7);
  - **encuadre**: al abrir sin vista en la dirección, y **cada vez que cambia el filtro**, `fitBounds` de los resultados (CA-6 y CA-12). La vista se escribe en la dirección en `moveend`, igual que en E3, y si la dirección trae vista al volver, se respeta;
  - el enlace «Ver como lista» lleva al feed con el mismo filtro (CA-11);
  - los estados vacío y de fallo siguen la pauta de E3, con el enlace al feed.

### 6. Cabecera
- La cabecera de `(app)` pasa a tener «Explorar» (el feed `/`), «Mapa», «Mis inmersiones» y «Nueva inmersión». En el móvil van en un menú desplegable, salvo «Nueva inmersión», que se mantiene visible (HU-38 CA-16). La fase 2 añadirá «Buscar usuarios».

### 7. Ficha de otro
- `/dives/[id]` decide el modo con `isAuthor`, que devuelve `GET /api/dives/:id`:
  - **autor**: la ficha de E3, con editar y eliminar;
  - **otro**: la misma ficha, sin editar ni eliminar, con «Por {displayName} (@{username})». La fase 2 lo enlazará a la página del usuario.
- `GET /api/dives/:id` pasa a usar `canViewDive` y añade `author: { username, displayName }` e `isAuthor`. Sin permiso o si no existe → 404 idéntico. La pantalla muestra «Esta inmersión no está disponible» en los dos casos, con un enlace al feed (HU-45 CA-9, HU-46 CA-9).
- **Volver** (HU-45 CA-10): `from=feed|map` y, cuando el historial lo permite, `router.back()`, que conserva el filtro de la dirección y la posición del almacén. Sin historial, se navega a `/`.
- **Efecto inmediato** (HU-46 CA-10): la ficha y las fotos se sirven sin caché compartida (`private, no-cache`, como en E2-b), así que cada acción vuelve a consultar el servidor. Una tarjeta ya pintada del feed puede seguir viéndose hasta recargar, pero abrirla da «no disponible».

### 8. Pruebas
- **Matriz de visibilidad** (Jest e2e): tres usuarios (A, B, C) con públicas y privadas. Por cada ruta (feed, puntos, países, ficha y foto), se comprueba qué ve cada uno, incluido que una privada y una inexistente dan respuestas idénticas byte a byte.
- **Prueba estática**: falla si una consulta de `prisma.dive` en los módulos de descubrimiento no usa `visibleToOthersWhere`.
- **Rendimiento**: las dos pruebas de §2 y un `EXPLAIN` que confirma el uso del índice parcial.
- **Vitest**: filtro en la dirección (aplicar, quitar, conservar al pasar al mapa), selector de países ordenado según el idioma, feed (estados, autor, «Cargar más»), ficha ajena (sin acciones de autor, autor, «no disponible») y mapa público con el proveedor falso (encuadre al cambiar el filtro y ventana con título y autor).
- **Playwright y axe**:
  - entrar y ver el feed;
  - filtrar por país, abrir una ficha y volver con el filtro y la posición;
  - pasar al mapa con el filtro;
  - abrir la ficha de otro sin acciones de autor;
  - abrir por la dirección la ficha y la foto de una privada ajena y ver «no disponible»;
  - en todos los motores y tamaños. axe en el feed (con filtro, vacío y con error), el mapa público y la ficha ajena.
- **A mano**: el mapa público con el mapa real de OpenFreeMap (agrupación con varios autores, encuadre al filtrar y volver a la misma zona) y el feed en un móvil real con 4G.

## Risks / Trade-offs

- [Que una consulta futura olvide la regla de visibilidad] → una única definición, una prueba estática y la matriz de visibilidad en e2e.
- [5.000 puntos como máximo en el mapa público] → de sobra para el MVP. Si se supera, se avisa y se sugiere filtrar. Cargar por zonas queda como mejora futura.
- [La emulación de un móvil medio en Playwright no es un móvil real] → se complementa con una prueba manual en un móvil con 4G.
- [Las tarjetas del feed ya pintadas no se actualizan solas si una inmersión pasa a privada] → abrirla da «no disponible», que es lo que exige HU-46 CA-10 («en su siguiente acción»).

## Migration Plan

- Migración `add-dive-discovery`: los índices parciales del feed. No toca datos.
- `/` deja de redirigir a `/dives` y pasa a ser el feed.
- Vuelta atrás: revertir la migración quita los índices.
