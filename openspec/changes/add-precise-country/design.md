# Design

## Context

- Parte de `add-dive-records`: `Dive` con `latitude`, `longitude` y `countryCode`; el formulario con la vista previa del país y el selector de país (HU-80).
- Prisma 7.10 con PostgreSQL 18. Prisma no tiene tipos geográficos propios: las columnas de PostGIS se declaran como `Unsupported(...)` y se consultan con SQL en bruto (`$queryRaw`).
- Este diseño es el que tenía `add-dive-records` antes de dividir el MVP en dos fases.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Un cálculo de país determinista, rápido y probado con puntos de referencia.

**Non-Goals:**
- Zonas por debajo del país: fuera de alcance (R-7).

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

### 3. Relación con el selector de país del MVP
- El servidor calcula el país con `GeoService.countryAt` y la interfaz lo propone en el mismo sitio donde el MVP proponía el de Photon.
- Si se mantiene la corrección manual (HU-80 CA-4) o se vuelve a HU-18 CA-3 («No se elige») es una pregunta abierta (ver "Open Questions"). Mientras no se decida, el servidor recalcula el país solo cuando el buceador no lo ha cambiado a mano.

### 4. Pruebas
- **Puntos de referencia del país** (Jest e2e contra PostGIS, con la tabla cargada):
  - Cadaqués → ES; Tenerife → ES; mar a 20 km de Mallorca → ES; Islas Medas → ES;
  - Bonaire → BQ; Tahití → PF; Lisboa → PT;
  - Mar Rojo frente a Hurghada → EG; Gran Barrera de Coral → AU;
  - la Antártida y su mar → AQ; un lago de interior (Banyoles) → ES;
  - un punto en el océano abierto lejos de toda costa → el país más cercano, sin error.
- **Jest (e2e)**: `GET /api/geo/country` con los puntos de referencia, un 400 con coordenadas no válidas y un 503 cuando la consulta falla.

## Risks / Trade-offs

- [Natural Earth puede no separar exactamente todos los territorios ISO, o sus costas a 1:10m pueden asignar mal un punto muy pegado a una frontera] → mapeo revisado a mano, batería de puntos de referencia y, para las zonas que fallen, subunidades. Un punto ambiguo entre dos costas muy próximas puede caer en cualquiera de las dos: es aceptable.

## Migration Plan

1. Cambiar la imagen en `docker-compose.yml` a `postgis/postgis:18-3.5`. Los datos existentes se conservan.
2. Migración `add-precise-country`: la extensión `postgis` y `country_area`.
3. `pnpm --filter backend geo:load` para cargar los países.
4. Vuelta atrás: revertir la migración y volver a la propuesta de Photon.

## Open Questions

- Versión exacta de Natural Earth y unidades que necesiten subunidades. Se fija en la primera tarea con la batería de puntos.
- ¿Se mantiene la corrección manual del país del MVP (HU-80 CA-4) o el país vuelve a no poder elegirse (HU-18 CA-3)?
