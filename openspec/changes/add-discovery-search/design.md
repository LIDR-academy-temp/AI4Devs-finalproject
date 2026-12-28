# Design

## Context

- Parte de `add-dive-discovery`: `visibleToOthersWhere` y `canViewDive`, el feed con cursor, el filtro de país en la dirección, el mapa público y la ficha ajena con «Volver» según `from`.
- `User` guarda `username` tal como se escribió y `usernameKey` en minúsculas (E1-a).
- Este diseño es la parte de búsqueda que tenía `add-dive-discovery` antes de dividir el MVP en dos fases.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Búsquedas sin acentos que usen índices, no recorridos completos de la tabla.

**Non-Goals:**
- Búsqueda de texto completo con relevancia: RF-32 pide «contiene», no clasificar.

## Decisions

### 1. Búsqueda sin acentos
- La migración crea las extensiones `unaccent` y `pg_trgm`, y una función **inmutable** que las envuelve. Hace falta porque `unaccent()` no lo es y no se puede indexar:
  ```sql
  CREATE FUNCTION f_normalize(text) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
    AS $$ SELECT lower(public.unaccent('public.unaccent'::regdictionary, $1)) $$;
  ```
  `unaccent` convierte también «ñ» en «n» (HU-40 CA-4).
- Índices GIN con trigramas: `f_normalize(title)` en `Dive`, y `f_normalize(username)` y `f_normalize("displayName")` en `User`.
- **Consulta**: `f_normalize(title) LIKE '%' || f_normalize(:q) || '%' ESCAPE '\'`, donde en `:q` se escapan `%`, `_` y `\` antes de enviarlo. Así los símbolos se buscan tal cual (HU-40 CA-7). Se hace con SQL en bruto con parámetros, nunca concatenando texto.
- El texto se recorta. Si queda vacío, no se filtra (HU-40 CA-6).
- **Alternativa descartada:** una columna normalizada guardada (`titleSearch`). Obliga a mantenerla en cada escritura, cuando un índice sobre la expresión da lo mismo sin duplicar datos.

### 2. Filtro de título en el feed y en el mapa
- `GET /api/feed?country=XX&q=…&cursor=…` y `GET /api/feed/points?country&q` aplican además el filtro de §1.
- Los filtros van en la dirección: `/?country=EG&q=arrecife` y `/map?country=EG&q=arrecife`.
- El texto del título se aplica con una espera de 300 ms y `router.replace`, para no llenar el historial.
- La barra de filtros aplicados muestra cada filtro con su botón para quitarlo, y «Quitar filtros» cuando hay dos (HU-41 CA-3 a CA-5).
- El almacén en memoria del feed se indexa por la combinación de filtros.

### 3. Usuarios
- `GET /api/users?q=…&cursor=…` (como mínimo 2 caracteres tras recortar; si no, 400 `QUERY_TOO_SHORT`) → `{ items: { username, displayName }[], nextCursor }`.
  - **Filtro**: `id <> viewer AND (f_normalize(username) LIKE … OR f_normalize("displayName") LIKE …)`. Los usuarios dados de baja ya no existen (E1-c).
  - **Orden**: `(usernameKey = lower(:q)) DESC, f_normalize("displayName") ASC, id ASC`, con el cursor sobre esa tupla. La coincidencia exacta del nombre de usuario sí distingue acentos, porque los nombres de usuario no los admiten.
- `GET /api/users/:username` → `{ username, displayName }` · 404 `USER_UNAVAILABLE`. Se busca por `usernameKey`.
- `GET /api/users/:username/dives?cursor=…` → como el feed, sin `author` en cada elemento. Si el usuario no existe → 404.
- **Pantallas**:
  - `/users`: campo de búsqueda con espera, mensaje de mínimo 2 caracteres, resultados con los dos nombres y carga por partes;
  - `/users/[username]`: cabecera con los dos nombres y el listado de sus públicas, con los estados vacío y «usuario no disponible»;
  - el nombre del autor en el feed y en la ficha ajena enlaza a `/users/[username]`.
- La cabecera de `(app)` pasa a tener «Explorar» (el feed `/`), «Mapa», «Buscar usuarios», «Mis inmersiones» y «Nueva inmersión». En el móvil van en un menú desplegable, salvo «Nueva inmersión», que se mantiene visible (HU-38 CA-16).

- La lista de un usuario usa `{ authorId: target, visibility: 'PUBLIC' }` dentro de `visibleToOthersWhere`. Si el propio buceador abre su página, ve sus públicas, como las ve cualquiera.
- «Volver» en la ficha ajena admite también `from=user`.

### 4. Pruebas
- **Búsqueda**: «medas» frente a «Islas Medas», «mediterraneo» frente a «Mediterráneo» y al revés, «canon» frente a «Cañón», «100%» frente a «100% azul» y «1000 azul», «a_b», texto solo en las notas, y espacios. En usuarios: los casos de la especificación y el orden con la coincidencia exacta.
- **Matriz de visibilidad**: se amplía con la lista de un usuario.
- **Vitest**: filtros combinados (aplicar, quitar uno, quitar todos, conservar al pasar al mapa), búsqueda de usuarios (mínimo de 2 caracteres y estados), página de usuario (vacío y no disponible) y autor enlazado.
- **Playwright y axe**: filtrar por país y título, abrir una ficha y volver con los filtros; buscar un usuario y ver sus públicas. axe en la búsqueda y en la página de usuario.

## Risks / Trade-offs

- [Los trigramas no aceleran búsquedas de 1 o 2 caracteres] → los usuarios exigen 2 como mínimo. Para el título, el índice ordenado y el filtro de visibilidad mantienen la consulta acotada.

## Migration Plan

- Migración `add-discovery-search`: extensiones `unaccent` y `pg_trgm`, la función `f_normalize` y los índices GIN. No toca datos.
- Vuelta atrás: revertir la migración quita los índices y la función. Las extensiones pueden quedarse.

## Open Questions

- Ninguna.
