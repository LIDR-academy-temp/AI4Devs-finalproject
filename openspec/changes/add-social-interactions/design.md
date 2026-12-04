# Design

## Context

- Parte de E4:
  - `canViewDive` y `visibleToOthersWhere` (`backend/src/dives/visibility.ts`) como única definición de visibilidad;
  - `GET /api/dives/:id` con `author` e `isAuthor`, y el 404 idéntico para una inmersión privada y una inexistente;
  - el `FeedItem` con el autor, y la ficha en modo autor y en modo ajeno.
- Parte de E3: el almacén en memoria de un listado con la posición (`myDivesStore`) y la tarjeta de inmersión.
- Parte de E1-c: el `AccountDeletionService`, que borra el usuario en una transacción.
- Parte de E1-a: el interceptor que exige `Origin` en las peticiones que no son `GET`.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que las garantías («uno por persona», «solo públicas de otros» e «independiente») las dé el servidor y la base de datos, no la interfaz.
- Que la interfaz responda al momento y quede en el estado correcto aunque se pulse muy rápido o falle la red.
- Que la visibilidad de las favoritas use la misma definición que E4, para que E7 solo tenga que ampliarla.

**Non-Goals:**
- Actualizar el número de «me gusta» en directo, ver quién los ha dado o darlos desde el feed (fuera del MVP).
- Un contador guardado en `Dive`: se calcula al pedir la ficha (ver §2).

## Decisions

### 1. Modelo de datos
```prisma
model DiveLike {
  userId    String
  diveId    String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dive      Dive     @relation(fields: [diveId], references: [id], onDelete: Cascade)
  @@id([userId, diveId])
  @@index([diveId])
}

model DiveFavorite {
  userId    String
  diveId    String
  savedAt   DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dive      Dive     @relation(fields: [diveId], references: [id], onDelete: Cascade)
  @@id([userId, diveId])
  @@index([userId, savedAt(sort: Desc), diveId(sort: Desc)])
}
```
- **Uno por persona**: la clave primaria compuesta lo garantiza. La base de datos rechaza un segundo «me gusta» o una segunda favorita aunque lleguen dos peticiones a la vez.
- **Borrado en cascada**:
  - eliminar una inmersión borra sus «me gusta» y favoritas;
  - eliminar un usuario borra los que dio y las que guardó (RF-9, HU-36 CA-7, HU-52 CA-2 y CA-5).
  - El `AccountDeletionService` borra el usuario dentro de su transacción, así que las cascadas ocurren en ella y no hace falta registrar un participante. Una prueba de baja comprueba que no queda nada, como exige `account-deletion`.
- **Pasar a privada no borra nada**: los «me gusta» y las favoritas se conservan y vuelven a contar y a mostrarse al volver a pública, con la favorita en su posición original (alcance del MVP y HU-52 CA-6).

### 2. Número de «me gusta»
- `GET /api/dives/:id` añade:
  - `likeCount`, con `COUNT(*)` sobre `DiveLike` por `diveId`, que sirve el índice;
  - `viewer: { liked, favorited }`, solo cuando quien la ve no es el autor. Para el autor, `viewer` es `null`.
- La respuesta nunca incluye quién ha dado «me gusta» ni nada sobre cuántos la han guardado (HU-36 CA-4, HU-49 CA-6).
- Cuenta los «me gusta» de cualquier usuario que siga existiendo. Así, cuando E7 añada el bloqueo, los de un usuario bloqueado seguirán contando sin cambiar nada (HU-36 CA-8).
- **Alternativa descartada:** un contador guardado en `Dive`. Evita contar, pero hay que mantenerlo en cada «me gusta», en cada baja y en cada cascada, y se puede desincronizar. Contar es rápido con el índice para los volúmenes del MVP. Además, como la ficha no está en caché, el número está al día al abrirla (HU-36 CA-5).

### 3. API
| Ruta | Respuesta |
|---|---|
| `PUT /api/dives/:id/like` | 200 `{ liked: true, likeCount }` |
| `DELETE /api/dives/:id/like` | 200 `{ liked: false, likeCount }` |
| `PUT /api/dives/:id/favorite` (cuerpo opcional `{ undoToken }`) | 200 `{ favorited: true }` |
| `DELETE /api/dives/:id/favorite` | 200 `{ favorited: false, undoToken }` |
| `GET /api/me/favorites?cursor=…` | `{ items: FeedItem[], nextCursor }` |

- **Idempotentes**: `PUT` deja el estado «dado» o «guardada» y `DELETE` lo quita, se repitan o no. Dar dos veces no suma dos (`INSERT … ON CONFLICT DO NOTHING`) y quitar algo que no estaba no da error. Esto hace seguras las pulsaciones seguidas y los reintentos.
- **Comprobaciones**, en este orden y en la misma transacción que la escritura:
  1. la inmersión existe y `canViewDive(viewer, dive)`. Si no, 404 `DIVE_UNAVAILABLE`, con la misma respuesta que para una inexistente;
  2. no es suya. Si lo es, 403 `OWN_DIVE`. El autor ya sabe que existe, así que no se oculta nada;
  3. es pública. Lo cubre `canViewDive`, porque una privada solo la ve su autor y el paso 2 ya la ha rechazado.
- **`DELETE` de algo que no se puede ver**: también da 404. No se puede quitar el «me gusta» de una inmersión que ha pasado a privada hasta que vuelva a ser pública. Es coherente con «como si no existiera», y el «me gusta» se conserva tal como estaba.
- **Rol**: no hay ninguna diferencia por rol. Un administrador da «me gusta» y guarda favoritas como cualquiera (RF-48).
- **Sin avisos**: ninguna de estas rutas usa el `Mailer` ni crea avisos (HU-47 CA-10).

### 4. Deshacer al quitar desde el listado
- `DELETE /api/dives/:id/favorite` devuelve un `undoToken`. Es un valor firmado con HMAC (`COOKIE_SECRET`) que contiene `userId`, `diveId` y el `savedAt` original.
- Para deshacer, se llama a `PUT …/favorite` con ese `undoToken`. Si la firma es válida y coinciden el usuario y la inmersión, se vuelve a crear la favorita **con su `savedAt` original**. Así recupera su posición en el listado.
- Un token manipulado o de otra persona se ignora, y la favorita se guarda como nueva.
- El token no caduca: solo sirve para recuperar la fecha de algo que el propio usuario tenía, y sigue pasando por las comprobaciones de §3.
- En la interfaz, la tarjeta quitada se sustituye por una fila «Quitada de favoritas · Deshacer» (`role="status"`), que dura hasta que se sale del listado. No hay un aviso temporal que desaparezca solo, para cumplir WCAG 2.2.1 y HU-50 CA-4.
- **Alternativa descartada:** guardar de nuevo sin más. Es más simple, pero la favorita saltaría al principio del listado al deshacer, lo que sorprende.

### 5. Listado de favoritas
- **Consulta**: `DiveFavorite` del usuario, unido a `Dive` con `visibleToOthersWhere(viewer)` (E4), ordenado por `savedAt DESC, diveId DESC`. El cursor es esa tupla, opaca y codificada como en E3.
  - Las favoritas no visibles no se borran. Simplemente no salen, y vuelven a salir cuando la inmersión vuelve a ser visible (HU-52 CA-1, CA-6 y CA-8). E7 añadirá la moderación y el bloqueo a `visibleToOthersWhere`, y con ello se cumplirán CA-3, CA-4 y CA-7 sin tocar esta consulta.
  - Si una página se queda corta porque se han filtrado favoritas, el cursor sigue siendo correcto: el filtro está en la consulta, no se aplica después.
- **Elementos**: `FeedItem` de E4, con el autor. Los datos se leen de `Dive` en cada petición, así que siempre están al día (HU-51 CA-10).
- **Pantalla `/favorites`**:
  - la primera página se genera en el servidor, como el feed;
  - carga por partes con `IntersectionObserver` más «Cargar más»;
  - almacén en memoria `favoritesStore`, con el mismo patrón que E3. Al volver con el botón atrás, se restaura la posición. Una navegación nueva a `/favorites` vuelve a pedir los datos;
  - estados vacío (con un texto que explica que se guardan desde la ficha y un enlace al feed) y de error (con «Reintentar»);
  - cada tarjeta lleva el botón «Quitar de favoritas» con su nombre accesible («Quitar {título} de favoritas»).
- **Con la lista abierta** (HU-52 CA-9): la ficha que se abre desde una favorita (`from=favorites`) y recibe 404 muestra «no disponible» y quita esa inmersión de `favoritesStore`. Al volver, ya no está.

### 6. Botones de la ficha
- Componente `LikeButton`:
  - un `<button aria-pressed>` con el icono de corazón, relleno si está dado y de contorno si no, y el texto visible «Me gusta»;
  - al lado, el número, con el formato del idioma («1.234 me gusta» / «1,234 likes»), en una región `aria-live="polite"`;
  - en las propias solo se muestra el número, sin botón.
- Componente `FavoriteButton`: un `<button aria-pressed>` con el icono de marcador relleno o de contorno, y el texto «Guardar en favoritas» o «En favoritas». No se muestra en las propias.
- **Respuesta inmediata y pulsaciones seguidas**: un pequeño controlador común, `useToggleMutation`:
  - guarda el estado confirmado por el servidor y el deseado;
  - cada pulsación cambia el deseado y la interfaz lo muestra al momento, con el número ±1 según el confirmado;
  - solo hay una petición en curso a la vez. Al terminar, si el deseado es distinto del confirmado, envía la que falta;
  - por eso queda siempre el estado de la última pulsación, y las peticiones idempotentes garantizan un «me gusta» como máximo (HU-47 CA-7).
- **Fallo de red o del servidor** (5xx): vuelve al estado confirmado y muestra un aviso con `role="alert"`, «No se ha podido guardar. Inténtalo de nuevo.» (HU-47 CA-8, HU-48 CA-5, HU-49 CA-8, HU-50 CA-6).
- **404**: la ficha pasa al estado «Esta inmersión no está disponible» de E4 (HU-47 CA-9, HU-49 CA-9).
- Los botones no aparecen en las tarjetas del feed, de un usuario, del mapa ni de las favoritas, salvo «Quitar de favoritas» en estas últimas (HU-47 CA-6).

### 7. Navegación
- La cabecera de `(app)` añade «Favoritas» → `/favorites`, en el menú desplegable en el móvil.
- La ficha acepta `from=favorites` para «Volver», con la pauta de E3 y E4.

### 8. Pruebas
- **Jest (unidad)**:
  - `undoToken`: firmar, verificar y rechazarlo si está manipulado o es de otro usuario;
  - `useToggleMutation` no se prueba aquí: se prueba en el frontend.
- **Jest (e2e)**:
  - **«me gusta»**: dar y quitar, el número, idempotencia (dos `PUT` seguidos y dos en paralelo dejan un solo «me gusta»), 403 en una propia, 404 idéntico en una privada ajena y en una inexistente, 404 al quitarlo de una que ha pasado a privada, conservarlo al pasar a privada y volver a pública, y que la respuesta no revela quién los dio;
  - **favoritas**: lo mismo, más que guardar no da «me gusta» y al revés, y que ninguna respuesta incluye cuántos la han guardado;
  - **deshacer**: recupera el `savedAt` original, y con un token manipulado se guarda como nueva;
  - **listado**: el orden por `savedAt`, la paginación con favoritas no visibles intercaladas sin huecos ni duplicados, que desaparece al pasar a privada y vuelve a su posición, que desaparece al eliminarse, y los datos al día tras editar el título;
  - **baja**: tras la baja de un usuario, no quedan sus «me gusta» ni sus favoritas, el número de una inmersión que le gustaba baja en uno, y las favoritas de otros sobre sus inmersiones desaparecen;
  - **sin avisos**: el `Mailer` en memoria sigue vacío tras dar «me gusta».
- **Vitest**:
  - `useToggleMutation`: respuesta inmediata, tres pulsaciones rápidas con peticiones lentas que acaban en el estado de la última con como mucho dos peticiones, vuelta atrás si falla y paso a «no disponible» con un 404;
  - `LikeButton` y `FavoriteButton`: `aria-pressed`, el texto y el icono de cada estado, el número formateado en los dos idiomas y que no aparecen en las propias;
  - `/favorites`: vacío, error con «Reintentar», «Cargar más», quitar con «Deshacer» y su anuncio, restauración de la posición y que se quita del almacén una favorita que da 404.
- **Playwright y axe**:
  - dar y quitar «me gusta» y verlo tras recargar;
  - guardar una favorita, verla en el listado, abrirla y volver al mismo punto;
  - quitarla desde el listado y deshacerlo;
  - una favorita que pasa a privada mientras el listado está abierto;
  - el fallo de red con la red cortada en Playwright (`context.setOffline(true)`);
  - en todos los motores y tamaños. axe en la ficha ajena con los botones en los dos estados, en la propia con el número y en `/favorites` (con datos, vacío, con error y con una fila «Deshacer»).

## Risks / Trade-offs

- [Contar los «me gusta» en cada ficha] → con el índice por `diveId` es una lectura de índice. Si en el futuro hiciera falta, se podría añadir un contador sin cambiar la API.
- [El `undoToken` no caduca] → solo permite recuperar la fecha de una favorita propia, y sigue sujeto a las comprobaciones de visibilidad. No da acceso a nada.
- [No se puede quitar un «me gusta» de una inmersión que ha pasado a privada] → es lo coherente con tratarla como si no existiera. El «me gusta» vuelve a poder quitarse cuando vuelve a ser pública.
- [Las cascadas dependen de las claves foráneas] → la prueba de baja y la de eliminación lo comprueban explícitamente.

## Migration Plan

- Migración `add-social-interactions`: crea `DiveLike` y `DiveFavorite` con sus claves e índices. No toca datos.
- Vuelta atrás: revertir la migración elimina las dos tablas y, con ellas, los «me gusta» y las favoritas.
