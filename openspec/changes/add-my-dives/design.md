# Design

## Context

- Parte de E2:
  - `Dive` con `date`, `time` opcional, `createdAt`, `countryCode`, `latitude`, `longitude` y `visibility`;
  - `DivePhoto` con `position` y la versión `thumb`;
  - `DiveAccessPolicy`, la ficha básica `/dives/[id]`, `VideoPlayer` y la galería de E2-b;
  - el proveedor de mapa intercambiable (MapLibre o falso) de E2-a.
- La interfaz usa el App Router de Next.js 16. Las pantallas de `(app)` validan la sesión en el servidor (E1-a).
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Un listado que escale a cientos de inmersiones con un orden estable y sin duplicados entre páginas.
- Volver de la ficha sin perder la posición del listado ni la del mapa, sin librerías de estado nuevas.
- Reutilizar el proveedor de mapa y los componentes de E2 en lugar de duplicarlos.

**Non-Goals:**
- El estado «oculta por moderación» (E7) y los «me gusta» (E5). Este cambio deja preparados los sitios donde se mostrarán: el distintivo de estado y la zona de datos de la ficha.
- Filtros y búsqueda en las inmersiones propias (fuera del MVP).

## Decisions

### 1. Orden y paginación por cursor
- Orden total: `date DESC, time DESC NULLS LAST, createdAt DESC, id DESC`. Cumple HU-30 CA-4 y el `id` deshace los empates para que el orden sea estable.
- Índice `@@index([authorId, date(sort: Desc), time(sort: Desc), createdAt(sort: Desc), id(sort: Desc)])`, que sustituye al `@@index([authorId, date])` de E2-a.
- **Paginación por cursor** (*keyset*), no por desplazamiento: el cursor es la tupla de la última inmersión, codificada en base64url y opaca para el cliente. Así, si se crea una inmersión mientras se recorre el listado, no se repiten ni se saltan elementos. La comparación de tuplas con `NULLS LAST` se hace con SQL en bruto.
- Páginas de 20.
- **Alternativa descartada:** `OFFSET`. Es más simple, pero se vuelve lento con muchas filas y desplaza elementos cuando cambian los datos.

### 2. API
| Ruta | Respuesta |
|---|---|
| `GET /api/me/dives?cursor=…` | `{ items: DiveSummary[], nextCursor: string \| null }` |
| `GET /api/me/dives/points` | `{ points: { id, latitude, longitude, title, date, visibility }[] }`, sin paginar |

- `DiveSummary` lleva `id`, `title`, `date`, `time`, `countryCode`, `maxDepthM`, `durationMin`, `visibility` y `firstPhotoId` (la de menor `position`, o `null`). La miniatura se pide con `GET /api/photos/:id/thumb`, que ya comprueba los permisos.
- Las dos rutas filtran por `authorId = sesión`. No pasan por `DiveAccessPolicy` porque solo devuelven inmersiones propias.
- Los puntos no se paginan: cientos o pocos miles de filas pequeñas caben en una respuesta. Si algún día hiciera falta, se podrían pedir por zona del mapa.

### 3. Listado en el cliente: caché en memoria y posición
- La primera página se pide en el servidor, al generar `/dives`, para que haya contenido sin esperar. Las siguientes, desde el cliente.
- **Carga por partes**: un `IntersectionObserver` sobre el final de la lista pide la siguiente página, y un botón «Cargar más» visible hace lo mismo con el teclado (HU-30 CA-7). La región de la lista anuncia con `aria-live="polite"` cuántas se han cargado. Mientras se carga, la lista sigue respondiendo.
- **Volver en el mismo punto** (HU-30 CA-8): un pequeño almacén en memoria del módulo (`myDivesStore`) guarda las páginas cargadas, el cursor y la posición de desplazamiento. Al volver con el botón atrás, el listado se monta desde el almacén y restaura la posición.
  - El almacén vive en la memoria de la pestaña. No se escribe en el almacenamiento del navegador, conforme a la regla de E1-a sobre lo que queda en el dispositivo.
  - Se vacía al cerrar sesión, porque la navegación al acceso recarga el estado del cliente.
- **Al día** (HU-30 CA-10): crear, editar o eliminar una inmersión, o cambiar sus fotos, marca el almacén como caducado. El siguiente montaje del listado vuelve a pedir desde la primera página y conserva la posición solo si la inmersión que estaba a la vista sigue existiendo.
- **Alternativa descartada:** TanStack Query. Resuelve la caché y la paginación, pero añade una dependencia para un único caso. El almacén propio tiene unas 80 líneas y está probado.

### 4. Elemento del listado
- Es una tarjeta que enlaza a `/dives/{id}?from=list` y muestra:
  - la miniatura de 96 px, si hay foto, con `alt=""` porque el título ya identifica la inmersión y la foto es decorativa en el listado;
  - el título como encabezado del elemento;
  - una línea con la fecha y el país, y otra con la profundidad y la duración;
  - el distintivo de visibilidad.
- **Distintivo de visibilidad**: componente `VisibilityBadge` con un icono (un globo para pública, un candado para privada) y un texto visible («Pública» / «Privada»). No depende del color. E7 le añadirá el estado «Oculta por moderación».
- Los estados vacío y error son componentes distintos. El error nunca muestra el mensaje de «sin inmersiones».

### 5. Mapa de mis inmersiones
- `/dives/map` usa el mismo proveedor de mapa de E2-a, ampliado con la capacidad de mostrar varios marcadores: MapLibre en la aplicación y el falso en las pruebas.
- **Agrupación**: `supercluster` calcula los grupos para la zona y el zoom visibles, y cada grupo o punto se pinta como un `Marker` de MapLibre, que es un elemento del DOM. No se usa la agrupación de MapLibre en el lienzo porque sus círculos no se pueden enfocar ni tienen nombre accesible. Un grupo es un botón con su número («{n} inmersiones») y, al pulsarlo, amplía hasta separarlos. Si varias inmersiones tienen exactamente el mismo punto, el grupo, en el zoom máximo, abre una lista con todas.
- **Marcadores**: los públicos son un círculo con un globo y los privados un cuadrado con un candado. Los dos llevan nombre accesible («{título}, {fecha}, privada»). Al pulsarlos se abre un `Popup` de MapLibre con el título, la fecha, la visibilidad y el enlace «Ver la ficha» a `/dives/{id}?from=map`. Cada marcador es un `<button>`, así que se enfoca con el tabulador y se activa con `Enter` o la barra espaciadora. Al cerrar la ventana, el foco vuelve al marcador.
- **Encuadre inicial**: `fitBounds` con todos los puntos y un margen. Con un solo punto, zoom 10.
- **Volver en la misma zona** (HU-32 CA-10): al terminar cada movimiento (evento `moveend`), se escribe el centro y el zoom en la dirección con `router.replace` (`/dives/map?lat=…&lng=…&z=…`). Si la dirección trae esos valores, se usan en lugar del encuadre inicial. El botón atrás vuelve, por tanto, a la misma vista.
- **Alternativa accesible** (HU-32 CA-8): sobre el mapa, un enlace visible «Ver como listado». Lleva a `/dives`, que es la vía equivalente para el teclado y los lectores de pantalla.
- **Vacío y fallo**: el mapa sin puntos, centrado en el mundo, con una tarjeta superpuesta que invita a registrar la primera. Si no carga, el aviso con «Reintentar» y el enlace al listado.

### 6. Ficha completa
- `/dives/[id]` amplía la ficha básica de E2-a:
  - **Mapa del punto**: un mapa pequeño, no interactivo salvo el zoom (`cooperativeGestures: true`, para que desplazar la página en el móvil no mueva el mapa), con el marcador. Si no carga, muestra un aviso, sin afectar al resto;
  - **Formatos**: `Intl.DateTimeFormat(locale, { dateStyle: 'long' })` para la fecha, `timeStyle: 'short'` para la hora, e `Intl.NumberFormat(locale, { maximumFractionDigits: 1 })` para la profundidad, con las unidades «m» y «min». La fecha se formatea como fecha civil, sin zona horaria, para que nunca se desplace un día;
  - **Volver**: un enlace «Volver». Con `from=list`, o sin `from`, lleva a `/dives`, y con `from=map` a `/dives/map`. Si la página anterior del historial es de la aplicación, se usa `router.back()` para conservar la posición o la zona (§3 y §5). Si no, se navega a la dirección;
  - **No existe**: un 404 en la página con «Esta inmersión ya no existe» y un enlace al listado.
- **Fotos** (amplía la galería de E2-b):
  - en el visor, gestos de deslizar con *pointer events* (con un umbral de 50 px horizontales), flechas del teclado, `Escape` para cerrar y el foco devuelto a la miniatura;
  - la imagen ampliada con `object-fit: contain` dentro de la pantalla;
  - si una imagen falla (`onError`), se sustituye por el aviso «No se ha podido cargar esta foto»;
  - las miniaturas llevan `loading="lazy"`, `width` y `height` (de `DivePhoto`) para que la página no salte, y los datos se pintan en el servidor antes que las fotos.
- **Vídeo** (amplía `VideoPlayer` de E2-c): la caja con proporción 16:9 y `width: 100%`; el `iframe` con `allow="fullscreen; autoplay; picture-in-picture"` (y `fs: 1` en YouTube); y `destroy()` del reproductor al desmontar el componente, para que deje de sonar al navegar a otra pantalla (HU-35 CA-6).

### 7. Navegación provisional
- La cabecera de `(app)` muestra «Mis inmersiones» → `/dives`.
- `/dives` y `/dives/map` comparten un selector «Listado | Mapa» con dos enlaces y `aria-current`.
- `[SUPUESTO]` La página de inicio `/` redirige a `/dives` hasta que E4 la sustituya por el feed. Así, tras entrar, se llega a algo útil y no a la página provisional.
- Tras eliminar una inmersión, se va a `/dives` en lugar de a `/` (E2-a).

### 8. Pruebas
- **Jest (unidad)**: codificación y decodificación del cursor, y rechazo de un cursor manipulado (400).
- **Jest (e2e)**:
  - el orden con los casos de HU-30 CA-4 (horas, sin hora y empates de `createdAt`);
  - la paginación de 45 inmersiones sin duplicados ni huecos, también creando una nueva entre páginas;
  - solo las propias en el listado y en los puntos;
  - `firstPhotoId` tras quitar la primera foto;
  - 401 sin sesión.
- **Vitest**:
  - `myDivesStore` (guardar, restaurar y caducar);
  - el listado (vacío, error con reintento, «Cargar más» con el teclado y el anuncio de cuántas se han cargado);
  - `VisibilityBadge` (texto e icono en los dos idiomas);
  - el mapa con el proveedor falso (marcadores con nombre accesible, ventana con enlace, encuadre y escritura de la vista en la dirección);
  - la ficha (formatos en los dos idiomas, «Volver» según `from`, 404, visor con flechas, deslizamiento y `Escape`, foto que falla, `destroy()` del vídeo al desmontar).
- **Playwright y axe**:
  - recorrer un listado de 45 inmersiones hasta el final;
  - abrir la ficha número 30 y volver al mismo punto;
  - crear una inmersión y verla en el listado;
  - abrir una ficha desde el mapa falso y volver con la misma vista;
  - recargar una ficha;
  - abrir una eliminada;
  - visor de fotos con el teclado;
  - en todos los motores y tamaños. axe en el listado (con datos, vacío y con error), en el mapa y en la ficha completa.
- **A mano** con el mapa real (OpenFreeMap): agrupación de puntos, puntos idénticos, encuadre, navegación con el tabulador por los marcadores y volver a la misma zona. En el móvil, deslizar entre fotos y la pantalla completa del vídeo.

## Risks / Trade-offs

- [El almacén en memoria se pierde si se recarga la página] → se vuelve a la primera página. Es aceptable, porque HU-30 CA-8 habla de volver desde una ficha, no de recargar.
- [`router.back()` puede salir de la aplicación si se llegó directamente a la ficha] → solo se usa si la página anterior es de la aplicación. Si no, se navega a la dirección de origen.
- [Muchos marcadores del DOM ralentizan el mapa en móviles modestos] → la agrupación de `supercluster` limita lo que se pinta a los grupos de la zona visible. Con los volúmenes del MVP es suficiente.
- [La accesibilidad del mapa con el teclado la hacemos nosotros, no la da el servicio de mapas] → marcadores como botones con nombre accesible, pruebas de axe y una prueba a mano con el tabulador. Además, la alternativa equivalente del listado está siempre a un enlace de distancia.
- [Redirigir `/` a `/dives` es provisional] → E4 lo sustituirá por el feed (RF-29).

## Migration Plan

- Migración `add-my-dives`: sustituye el índice de `Dive` por el del orden completo. No toca datos.
- Vuelta atrás: revertir la migración restaura el índice anterior.
