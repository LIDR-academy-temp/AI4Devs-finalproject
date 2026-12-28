# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado.

## Why

En el MVP, el país de una inmersión es el que propone el buscador de lugares (Photon) para el punto o el lugar elegido, y si no lo propone, el que elige el buceador (`add-dive-records`, HU-80). Mar adentro, junto a una frontera o en territorios alejados de su país, esa propuesta falla o no existe. Este cambio calcula el país **en el servidor con PostGIS**, también mar adentro, con la costa más cercana y los territorios alejados por separado. Es la parte aplazada de la épica **E2 — Registro de inmersiones**.

**Cubre:** historia **HU-18** y el requisito **RF-14**.

**Depende de** `add-dive-records` (modelo `Dive` con `countryCode` y la vista previa del país en el formulario).

## What Changes

- **PostGIS**: la imagen de Docker pasa de `postgres:18` a `postgis/postgis:18-3.5`, con una tabla de países y territorios cargada desde Natural Earth y ajustada a ISO 3166-1.
- **País calculado en el servidor** (HU-18): el país del punto o, en el mar, el de la costa más cercana. Los territorios alejados, como Bonaire o la Polinesia Francesa, con su propio código; las regiones integradas, como Canarias, con el del país; la Antártida, como «Antártida».
- El cálculo sustituye a la propuesta de Photon como fuente del país propuesto.

## Capabilities

### New Capabilities
- Ninguna.

### Modified Capabilities
- `dive-location`: el país propuesto pasa a calcularse en el servidor con precisión.

## Impact

- **Base de datos**: PostGIS y la tabla `country_area`.
- **Backend**: módulo `geo` con `GET /api/geo/country` y el script `geo:load`.
- **Frontend**: la vista previa del país usa `GET /api/geo/country` en lugar de la geocodificación inversa de Photon.
- **Documentación**: `AGENTS.md` (stack con PostGIS y puesta en marcha con la carga de países).

## Fuera de este cambio

- Nada más de E2: las fotos HEIC van en `add-heic-photos` y el vídeo en `add-dive-video`.
