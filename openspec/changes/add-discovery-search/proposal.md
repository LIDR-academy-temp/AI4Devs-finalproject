# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado.

## Why

El MVP permite descubrir inmersiones en el feed y en el mapa filtrando por país (`add-dive-discovery`). Este cambio añade las dos formas de afinar que se aplazaron: el filtro por texto del título y la búsqueda de usuarios con la lista de las inmersiones públicas de cada uno. Es la parte aplazada de la épica **E4 — Descubrir inmersiones**.

**Cubre:** historias **HU-40 a HU-43**, los requisitos **RF-32 a RF-34**, y la parte de **RF-35** sobre el filtro por título en el mapa público. Completa el flujo de éxito **C-3** de la fase 2.

**Depende de** `add-dive-discovery`.

## What Changes

- **Filtro por texto del título** (HU-40): en cualquier posición y sin distinguir mayúsculas, acentos ni la eñe, con los símbolos tal cual y los espacios de los extremos ignorados.
- **Combinar filtros** (HU-41): país y título combinables, siempre a la vista y que se pueden quitar uno a uno o los dos a la vez, también en el mapa público y al pasar entre el feed y el mapa.
- **Buscar usuarios** (HU-42): por una parte del nombre de usuario o del nombre visible, sin distinguir mayúsculas ni acentos, desde 2 caracteres. Muestra los dos nombres y nada más. Va primero quien tiene exactamente ese nombre de usuario y después el resto por nombre visible. No incluye al propio buceador. Incluye a quien no tiene inmersiones públicas.
- **Inmersiones de un usuario** (HU-43): sus nombres y sus inmersiones públicas por fecha. Se llega desde la búsqueda, el feed o una ficha, porque el nombre del autor pasa a ser un enlace. Si no tiene ninguna, se explica, y si ya no existe, se indica que no está disponible.

## Capabilities

### New Capabilities
- `user-search`: buscar usuarios y ver las inmersiones públicas de uno.

### Modified Capabilities
- `dive-discovery`: añade el filtro por título y la combinación de filtros.

## Impact

- **Base de datos**: extensiones `unaccent` y `pg_trgm` (incluidas en la imagen oficial de PostgreSQL), una función de normalización e índices GIN para las búsquedas sin acentos.
- **Backend**: el parámetro `q` en `GET /api/feed` y `GET /api/feed/points`, y las rutas `GET /api/users`, `GET /api/users/:username` y `GET /api/users/:username/dives`.
- **Frontend**: el campo de título en los filtros, la búsqueda en `/users`, la página de un usuario en `/users/[username]`, el autor enlazado en el feed y en la ficha ajena, y «Buscar usuarios» en la cabecera.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- **Excluir a los usuarios bloqueados de la búsqueda** (HU-42 CA-8, HU-43 CA-3 y CA-7): llega con **E7**, que crea ese estado.
