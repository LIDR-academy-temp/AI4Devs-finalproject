# Design

## Context

- Parte de `add-email-auth` (sesión, `SessionGuard`, interceptor de `Origin`, grupos `(auth)` y `(app)`, `ActivityTracker`) y de `add-account-management` (`AccountDeletionService` con participantes).
- Prisma 7.10 con PostgreSQL 18. Prisma no tiene tipos geográficos propios: las columnas de PostGIS se declaran como `Unsupported(...)` y se consultan con SQL en bruto (`$queryRaw`).
- Decisiones confirmadas: E2 se divide en tres cambios, y el país se calcula con **PostGIS**.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Un modelo de inmersión al que E2-b (fotos), E2-c (vídeo), E5 («me gusta» y favoritas) y E7 (moderación) puedan añadir piezas sin rehacerlo.
- Un cálculo de país determinista, rápido y probado con puntos de referencia.
- Un formulario que se pueda rellenar en menos de 2 minutos en el móvil (RNF-3).

**Non-Goals:**
- Que otros vean inmersiones públicas: lo hará E4 con sus reglas (bloqueo y moderación).
- Borradores o guardado automático: HU-13 CA-8 los excluye.
- Mapa de inmersiones y listado: E3.

## Decisions

### 1. PostGIS y los datos de países
- La imagen de Docker pasa a `postgis/postgis:18-3.5`. Es compatible con el volumen de datos existente, porque la versión mayor de PostgreSQL es la misma. La migración ejecuta `CREATE EXTENSION IF NOT EXISTS postgis`.
- Tabla `country_area`: `id`, `iso_code char(2)` y `geom geography(MultiPolygon, 4326)` con índice GiST. Hay una o varias filas por código.
- **Origen**: Natural Earth 1:10m, de dominio público, en su capa de unidades del mapa (*map units*), que separa territorios de ultramar como la Polinesia Francesa.
  - Un fichero versionado `backend/prisma/geo/iso-mapping.json` asigna a cada unidad su código ISO 3166-1 alfa-2, revisado a mano: Canarias → `ES`, Bonaire → `BQ`, la Antártida → `AQ`, etc.
  - Las unidades sin código propio se asignan al país del que dependen.
  - Si una unidad agrupa territorios que en ISO van por separado (como pasa con el Caribe neerlandés en algunas versiones), se usa la capa de subunidades para esa zona.
  - La primera tarea del cambio comprueba la versión exacta de Natural Earth y el resultado con la batería de puntos de referencia (§9).
- **Carga**: el script `pnpm --filter backend geo:load` descarga la versión fijada de Natural Earth, comprueba su suma SHA-256, aplica el mapeo y rellena la tabla en una transacción, sustituyendo lo que hubiera. Es idempotente. El fichero descargado se guarda en caché fuera del repositorio. Se ejecuta en la puesta en marcha y antes de las pruebas e2e, si la tabla está vacía.
- **Alternativa descartada:** versionar los polígonos procesados en el repositorio. Son decenas de MB que cambian poco, pero la descarga con la suma fijada da el mismo resultado reproducible sin cargar el repositorio.

### 2. Cálculo del país
```sql
-- 1) ¿Dentro de algún polígono?
SELECT iso_code FROM country_area WHERE ST_Covers(geom, :p) LIMIT 1;
-- 2) Si no: el más cercano (prefiltro con el índice y distancia exacta)
SELECT iso_code FROM (
  SELECT iso_code, geom FROM country_area ORDER BY geom <-> :p LIMIT 16
) c ORDER BY ST_Distance(c.geom, :p) LIMIT 1;
```
- `:p` es `ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography`.
- Un `GeoService.countryAt(lat, lng)` devuelve el código o lanza un error si no hay resultado o falla la consulta.
- Lo usa `GET /api/geo/country?lat=…&lng=…` → `{ countryCode }`, para la vista previa, y también la creación y la edición, que **siempre recalculan** el país e ignoran cualquier `countryCode` del cuerpo.
- Si falla → 503 `COUNTRY_UNAVAILABLE` y no se guarda nada (HU-18 CA-9).
- **Nombres**: el servidor guarda y devuelve el código. La interfaz lo traduce con `Intl.DisplayNames(locale, { type: 'region' })`: `AQ` da «Antártida» / «Antarctica», y `BQ` da el nombre ISO del territorio. No hace falta ninguna tabla de nombres propia.

### 3. Modelo de datos
```prisma
model Dive {
  id             String     @id @default(uuid()) @db.Uuid
  authorId       String     @db.Uuid
  author         User       @relation(fields: [authorId], references: [id], onDelete: Cascade)
  title          String     @db.VarChar(100)
  latitude       Float
  longitude      Float
  countryCode    String     @db.Char(2)
  date           DateTime   @db.Date
  time           DateTime?  @db.Time(0)
  durationMin    Int
  maxDepthM      Decimal    @db.Decimal(4, 1)
  gas            GasType
  oxygenPct      Int?
  heliumPct      Int?
  diveCenter     String?    @db.VarChar(100)
  buddy          String?    @db.VarChar(100)
  notes          String?    @db.VarChar(2000)
  visibility     Visibility @default(PUBLIC)
  idempotencyKey String     @db.Uuid
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt
  @@unique([authorId, idempotencyKey])
  @@index([authorId, date])
}
enum GasType    { AIR NITROX TRIMIX }
enum Visibility { PUBLIC PRIVATE }
```
- El punto se guarda como `latitude` y `longitude` en lugar de un `geography`. Es lo único que necesitan este cambio y E3. Si E4 necesita búsquedas espaciales, podrá añadir una columna generada sin migrar datos.
- Restricciones `CHECK` en la migración (duración de 1 a 1.440, profundidad de más de 0 a 350, porcentajes y suma, latitud y longitud válidas), como segunda barrera tras la validación.

### 4. API
| Método y ruta | Respuestas |
|---|---|
| `POST /api/dives` con la cabecera `Idempotency-Key: <uuid>` | 201 `{ dive }` · 200 `{ dive }` si la clave ya se usó (HU-13 CA-6) · 400 `VALIDATION` con `fields` · 503 `COUNTRY_UNAVAILABLE` |
| `GET /api/dives/:id` | 200 si es del autor · 404 en cualquier otro caso |
| `PUT /api/dives/:id` | 200 · 400 · 404 si no existe o no es suya (HU-26 CA-11, HU-29) · 503 |
| `DELETE /api/dives/:id` | 204 · 404 |
| `GET /api/geo/country?lat&lng` | 200 `{ countryCode }` · 400 · 503 |

- **No se distingue «ajena» de «no existe»**: 404 en los dos casos (HU-29 CA-4). E4 abrirá la lectura de las públicas ajenas.
- **Edición**: `PUT` sustituye todos los campos editables. El último en guardar gana (HU-26 CA-10): no hay control de versiones, como pide la historia.
- **Fecha relativa al dispositivo** (HU-15 CA-3 y CA-4): el cuerpo lleva `clientUtcOffsetMinutes`, aceptado entre −720 y +840. El servidor calcula «ahora» en ese desfase y valida que la fecha no sea posterior y que, si es hoy, la hora tampoco. Fuera de ese rango → 400. El peor caso de un desfase falso es aceptar una inmersión de «mañana» en UTC+14, que es inofensivo.
- La profundidad viaja como cadena decimal (`"18.5"`) para no perder precisión. El servidor rechaza más de un decimal.
- Los textos se recortan por los extremos antes de validar: un título solo con espacios está vacío. Los opcionales vacíos se guardan como `null`.

### 5. Validación
- Funciones propias en `backend/src/dives/validation/` que devuelven todos los errores a la vez con un código por campo (`REQUIRED`, `TOO_LONG`, `OUT_OF_RANGE`, `NOT_INTEGER`, `TOO_MANY_DECIMALS`, `FUTURE_DATE`, `TOO_OLD`, `FUTURE_TIME`, `NITROX_MIN`, `MIX_SUM`, `NOT_ALLOWED_FOR_GAS`). Siguen la pauta de E1-a, que valida igual en frontend y backend.
- Reglas del gas: con `AIR`, ningún porcentaje; con `NITROX`, solo oxígeno de 22 a 100; con `TRIMIX`, oxígeno y helio de 1 a 100 con una suma de 100 como máximo. Un porcentaje no permitido para el gas → `NOT_ALLOWED_FOR_GAS`.
- La conservación de porcentajes al cambiar de gas (HU-20 CA-8) es lógica del formulario, en una función pura probada.

### 6. Mapa y búsqueda
- **MapLibre GL JS** (`maplibre-gl`) a través de `react-map-gl` (su entrada `react-map-gl/maplibre`). Es libre y no necesita clave ni cuenta de facturación.
- **Mapa base**: el estilo vectorial de **OpenFreeMap** (`https://tiles.openfreemap.org/styles/liberty`), con datos de OpenStreetMap. Su dirección se configura con `NEXT_PUBLIC_MAP_STYLE_URL`, así que se puede pasar a otro servidor de mapas (propio con Protomaps, o MapTiler) sin tocar el código.
- La atribución de OpenStreetMap y de OpenFreeMap queda siempre visible con el control de atribución compacto, como exige la licencia ODbL.
- En el móvil se desplaza con un dedo y se hace zoom con dos, el comportamiento por defecto de MapLibre.
- **Controles propios**: los botones de zoom son componentes de `ui/` con textos de `messages/`, y el contenedor del mapa recibe un nombre accesible traducido. No se usa el control de navegación de MapLibre, que trae sus textos en inglés.
- **Un `Marker` arrastrable**:
  - un clic o un toque en el mapa sitúan el punto;
  - desplazar el mapa o hacer zoom no genera clics, así que el punto no se mueve (HU-16 CA-5);
  - con gestos táctiles de varios dedos se ignoran los toques.
- **Teclado** (HU-16 CA-7): el mapa de MapLibre ya se desplaza con las flechas y hace zoom con `+` y `-` cuando tiene el foco.
- El marcador es un elemento del DOM con nombre accesible («Punto de la inmersión»), no un dibujo en el lienzo. Una cruz fija en el centro y el botón «Marcar el punto en el centro del mapa» sitúan el punto allí, y una región `aria-live` anuncia el país.
- **Búsqueda**: **Photon**, el buscador de lugares sobre OpenStreetMap, en un campo con una lista accesible (`combobox`/`listbox`).
  - Petición `GET {NEXT_PUBLIC_GEOCODER_URL}/api?q=…&limit=8&lang=…`. Por defecto, la instancia pública `https://photon.komoot.io`.
  - Para respetar su uso razonable: desde 3 caracteres, con una espera de 300 ms y cancelando la petición anterior con `AbortController`.
  - Cada resultado muestra su nombre y, como texto secundario, la región (`state`) y el país (`country`) que devuelve Photon (HU-17 CA-9).
  - Photon devuelve las coordenadas en el mismo resultado: al elegir uno se centra el mapa con el punto propuesto, sin otra petición. Escribir sin elegir no toca el punto.
- La búsqueda va detrás de una interfaz `Geocoder`, para poder cambiar Photon por otro servicio (una instancia propia, MapTiler…) sin tocar el formulario.
- **Fallos**: si el estilo o los mapas no cargan (evento `error` de MapLibre antes de `load`, o 10 s sin cargar), se muestra el aviso con «Reintentar» y el resto del formulario sigue funcionando. Si Photon falla o no responde en 5 s, se avisa en la búsqueda y se puede seguir marcando el punto a mano. Al editar, sin mapa, se conserva el punto guardado (HU-16 CA-8).
- **Vista previa del país**: cada vez que cambia el punto, `GET /api/geo/country` con una espera de 300 ms para no consultar en cada movimiento. Se muestra el nombre y, si falla, «No se ha podido determinar el país».
- **Proveedor de mapa intercambiable**: el componente `LocationPicker` recibe un *proveedor*: MapLibre en la aplicación, o uno falso con un lienzo simple y campos de coordenadas, solo para Vitest y Playwright. Lo elige `NEXT_PUBLIC_MAP_PROVIDER` al construir. La construcción de producción rechaza el valor `fake`.

### 7. Formulario y pantallas
- Pantallas en `(app)`: `/dives/new`, `/dives/[id]` (ficha básica) y `/dives/[id]/edit`. La cabecera tiene un botón «Nueva inmersión».
- Un único componente `DiveForm` para crear y editar. Por orden, y pensando en el móvil (RNF-3): título, ubicación, fecha, duración, profundidad, gas (con sus porcentajes), visibilidad y un bloque plegable «Más datos» con hora, centro, compañero y notas.
- Campos numéricos con `inputmode="decimal"` o `"numeric"`, y la fecha con `type="date"` y `max` igual a hoy en el dispositivo.
- La clave de idempotencia se genera al abrir el formulario y se mantiene en los reintentos. El botón se desactiva mientras se guarda.
- **Cambios sin guardar**: `beforeunload` y un guardián de navegación del router que abre un diálogo de confirmación. Nada se guarda en `localStorage` ni en `sessionStorage` (HU-13 CA-8 y la regla de E1-a sobre lo que queda en el dispositivo).
- **Ficha**: los datos, sin huecos, con las unidades, el país traducido, las notas con `white-space: pre-line` como texto (React ya escapa el contenido), y «Editar» y «Eliminar».
- **Eliminar**: diálogo con el título y «no se puede deshacer». Tras eliminar → `/` (hasta que E3 tenga el listado). Con un 404 se avisa de que ya no existía y también se va a `/`.

### 8. La baja
- El módulo `dives` registra un participante en el `AccountDeletionService` que borra en la transacción las inmersiones del usuario (`deleteMany({ where: { authorId } })`). La relación también tiene `onDelete: Cascade`, como red de seguridad.
- E2-b añadirá a su participante el borrado de ficheros en `afterCommit`.

### 9. Pruebas
- **Puntos de referencia del país** (Jest e2e contra PostGIS, con la tabla cargada):
  - Cadaqués → ES; Tenerife → ES; mar a 20 km de Mallorca → ES; Islas Medas → ES;
  - Bonaire → BQ; Tahití → PF; Lisboa → PT;
  - Mar Rojo frente a Hurghada → EG; Gran Barrera de Coral → AU;
  - la Antártida y su mar → AQ; un lago de interior (Banyoles) → ES;
  - un punto en el océano abierto lejos de toda costa → el país más cercano, sin error.
- **Jest (unidad)**: todas las reglas de validación con sus límites (1899-12-31, 1900-01-01, hoy y mañana con distintos desfases, hora futura, 0/1/1.440/1.441, 350/350,1, «18,55», porcentajes 0/1/21/22/100/101 y la suma 100/101), y la conservación de porcentajes al cambiar de gas.
- **Jest (e2e)**: crear, idempotencia, leer, editar, eliminar; 404 para ajenas y privadas ajenas; edición de una eliminada; país recalculado ignorando el enviado; 503 con el `GeoService` simulado fallando; y que la baja borra las inmersiones.
- **Vitest**: `DiveForm` (valores iniciales, todos los errores a la vez con el foco en el primero, conservación de lo escrito, gas y porcentajes, longitudes máximas, confirmación al salir), `LocationPicker` con el proveedor falso (marcar, mover, buscar sin elegir, botón del centro, avisos de fallo) y la ficha (opcionales vacíos y notas).
- **Playwright y axe** (con el proveedor de mapa falso): crear una inmersión solo con lo obligatorio y llegar a la ficha, crear con todo, errores, doble clic, editar, cancelar con confirmación, eliminar, y otro usuario que no puede abrir la ficha privada ni editar por la dirección. En todos los motores y tamaños. axe en el formulario con y sin errores, en la ficha y en los diálogos.
- **Vitest** del `Geocoder` de Photon con `fetch` simulado: la petición con el idioma, la espera y la cancelación, la conversión de los resultados y el fallo.
- **A mano** con el mapa real (OpenFreeMap y Photon): búsqueda de «Islas Medas», resultados homónimos, arrastrar el punto en el móvil y uso solo con teclado.

## Risks / Trade-offs

- [Natural Earth puede no separar exactamente todos los territorios ISO, o sus costas a 1:10m pueden asignar mal un punto muy pegado a una frontera] → mapeo revisado a mano, batería de puntos de referencia y, para las zonas que fallen, subunidades. Un punto ambiguo entre dos costas muy próximas puede caer en cualquiera de las dos: es aceptable.
- [OpenFreeMap y la instancia pública de Photon son gratuitos y no garantizan su disponibilidad] → los avisos de fallo cubren las caídas, y las dos direcciones se configuran. Si hace falta, se cambian por una instancia propia de Photon o por mapas propios (Protomaps) o de pago (MapTiler) sin tocar el resto.
- [Photon encuentra peor que Google los sitios de buceo con nombre propio] → se encuentran la isla, la cala o el pueblo más cercanos, y el punto siempre se ajusta a mano.
- [El navegador envía la dirección IP del usuario a OpenFreeMap y a Photon] → se menciona en la información sobre el tratamiento de datos (T-1).
- [Las pruebas automáticas no usan el mapa real] → el proveedor falso cubre la lógica del formulario, y una tarea manual cubre la integración con MapLibre y Photon.
- [`clientUtcOffsetMinutes` lo envía el cliente] → solo amplía la ventana de fechas admitidas como mucho un día. Es aceptable por HU-15 CA-3.
- [Cookies] → ni OpenFreeMap ni Photon necesitan cookies, así que el mapa no requiere consentimiento. T-3 lo comprueba antes de publicar.

## Migration Plan

1. Cambiar la imagen en `docker-compose.yml` a `postgis/postgis:18-3.5`. Los datos existentes se conservan.
2. Migración `add-dive-records`: la extensión `postgis`, `country_area`, `Dive` y los enumerados.
3. `pnpm --filter backend geo:load` para cargar los países.
4. Copiar a `.env` las variables nuevas de `.env.example`: `NEXT_PUBLIC_MAP_PROVIDER=maplibre`, `NEXT_PUBLIC_MAP_STYLE_URL` y `NEXT_PUBLIC_GEOCODER_URL`, con los valores públicos por defecto. No hace falta crear ninguna cuenta ni clave.
5. Vuelta atrás: revertir la migración borra las inmersiones. En local basta con `prisma migrate reset`.

## Open Questions

- Versión exacta de Natural Earth y unidades que necesiten subunidades. Se fija en la primera tarea con la batería de puntos, sin cambiar las especificaciones.
