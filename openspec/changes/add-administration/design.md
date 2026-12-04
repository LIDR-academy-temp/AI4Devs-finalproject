# Design

## Context

- **E1**:
  - el `SessionGuard` global, que en cada petición carga la sesión y su usuario;
  - el inicio de sesión con `LoginThrottle` y `INVALID_CREDENTIALS`;
  - el flujo de Google, que identifica la cuenta por el email verificado;
  - la recuperación de contraseña, que cierra las demás sesiones;
  - el `AccountDeletionService`;
  - el interceptor de `Origin`;
  - la búsqueda sin acentos con `f_normalize` y trigramas, que es de E4.
- **E2-a**: el servicio que elimina una inmersión (filas en la transacción y ficheros en `afterCommit`), y la edición, que devuelve 404 si la inmersión ya no existe.
- **E4 a E6**: `visibility.ts`, que es la única definición de visibilidad, con:
  - `visibleToOthersWhere` y `canViewDive`;
  - `isPubliclyAvailable` y `canShare`;
  - `DiveAccessPolicy` para las fotos.

  Todas las épicas anteriores dejaron aquí las ocultas y los autores bloqueados.
- **E3**: el componente `VisibilityBadge`, preparado para un tercer estado, y el listado y el mapa propios.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que ocultar y bloquear se apliquen en toda la aplicación **cambiando solo `visibility.ts`** y el `SessionGuard`, sin tocar cada consulta.
- Que las privadas de otros sean inalcanzables para el administrador **por construcción**: toda vía de administración filtra por `visibility = 'PUBLIC'`.
- Acciones que se pueden repetir sin error, para que dos administradores no choquen.

**Non-Goals:**
- Un registro de quién moderó o bloqueó, motivos, avisos o más roles.
- Gestionar el rol desde la aplicación.

## Decisions

### 1. Modelo de datos
```prisma
enum Role { USER ADMIN }

model User {
  // …campos de E1
  role      Role      @default(USER)
  blockedAt DateTime?
}

model Dive {
  // …campos de E2
  hiddenAt  DateTime?
}
```
- Índice parcial para el listado de ocultas: `CREATE INDEX dive_hidden_idx ON "Dive" ("hiddenAt" DESC, id DESC) WHERE "hiddenAt" IS NOT NULL AND visibility = 'PUBLIC'`.
- Índice GIN de trigramas sobre `f_normalize(email)`, para la búsqueda por email.
- Los índices parciales del feed de E4 añaden `AND "hiddenAt" IS NULL` a su condición, porque el feed nunca muestra ocultas.
- `hiddenAt` no está en los DTO de creación ni de edición de E2-a, que usan una lista blanca. Por eso el autor no puede quitarlo editando, y `PATCH` de la visibilidad no lo toca (HU-61 CA-3 y CA-4).
- **Alternativa descartada:** un estado único (`status: VISIBLE | HIDDEN`) en `Dive`. Mezclaría la decisión del autor (`visibility`) con la del administrador, cuando son independientes: una inmersión puede ser privada y oculta a la vez.

### 2. Visibilidad ampliada (un solo sitio)
`visibility.ts` pasa a ser:

| Función | Regla |
|---|---|
| `visibleToOthersWhere(viewerId)` | `visibility = 'PUBLIC' AND hiddenAt IS NULL AND author.blockedAt IS NULL AND authorId <> viewerId` |
| `canViewDive(viewer, dive)` | autor, **o** `isPubliclyAvailable(dive)` |
| `isPubliclyAvailable(dive)` | `visibility = 'PUBLIC' AND hiddenAt IS NULL AND !author.blockedAt` |
| `canShare(viewer, dive)` | autor y `isPubliclyAvailable`. El motivo, si no se puede, es `HIDDEN` antes que `PRIVATE` |
| `canModerate(viewer, dive)` | **nuevo**: `viewer.role = 'ADMIN' AND dive.authorId <> viewer.id AND dive.visibility = 'PUBLIC'` |

- Con esto, sin tocar sus consultas:
  - el feed, los puntos, los países, la lista de un usuario, las favoritas, la ficha ajena, los «me gusta» y las favoritas de E5, la vista previa y la imagen de E6 y las fotos excluyen las ocultas y las de autores bloqueados;
  - todas responden con el 404 idéntico de E4 (HU-38 CA-4 y CA-5, HU-44 CA-2, HU-45 CA-9, HU-52 CA-3 y CA-4, HU-59 CA-3 y CA-4).
- La prueba estática de E4 sigue garantizando que nadie consulta inmersiones de otros sin `visibleToOthersWhere`.
- **Búsqueda de usuarios** (E4): añade `blockedAt IS NULL`. `GET /api/users/:username` da 404 `USER_UNAVAILABLE` para un bloqueado (HU-42 CA-8, HU-43 CA-7).
- **El número de «me gusta»** (E5) sigue contando todas las filas de `DiveLike`, también las de usuarios bloqueados (HU-36 CA-8, HU-66 CA-7).
- **Fotos**: `DiveAccessPolicy.canView` = `canViewDive || canModerate`. El administrador ve las fotos de cualquier pública, oculta o de un autor bloqueado, y nunca las de una privada (HU-64 CA-4).

### 3. Rol y acceso
- **Script** `pnpm --filter backend admin:set-role <email> <admin|user>`: actualiza `role` con Prisma y muestra el resultado. Lo ejecuta el equipo con acceso al servidor (RF-62). No hay ninguna ruta que cambie `role`, y una prueba lo comprueba buscando escrituras de `role` fuera del script.
- **`AdminGuard`** en el módulo `admin`: si el usuario de la sesión no es `ADMIN`, lanza el mismo `NotFoundException` que una ruta inexistente (HU-60 CA-3 y CA-5). Sin sesión, el `SessionGuard` responde 401 antes (CA-4).
- El rol se lee en cada petición del usuario que carga el `SessionGuard`, así que retirarlo tiene efecto en la siguiente acción (HU-60 CA-8).
- `GET /api/auth/me` añade `role`.
- **Frontend**:
  - el layout de `/admin` llama a `notFound()` si `me.role !== 'ADMIN'`;
  - la cabecera muestra «Administración» solo con `role === 'ADMIN'`;
  - si una acción de administración devuelve 404 de ruta, la interfaz vuelve a pedir `/me` y quita el acceso.

### 4. Moderación de inmersiones
| Ruta | Respuesta |
|---|---|
| `GET /api/admin/dives/:id` | La ficha completa con `hiddenAt` y `author { id, username, displayName, blocked }` · 404 |
| `PUT /api/admin/dives/:id/hidden` | 200 `{ hiddenAt }` |
| `DELETE /api/admin/dives/:id/hidden` | 200 `{ hiddenAt: null }` |
| `DELETE /api/admin/dives/:id` | 204 |

- **Comprobaciones**, en la misma transacción que la escritura y con `SELECT … FOR UPDATE`:
  1. existe y es pública. Si no, 404 `DIVE_UNAVAILABLE`, idéntico para una privada y una eliminada (HU-61 CA-12, HU-62 CA-8 y CA-9, HU-63 CA-11 y CA-13, HU-64 CA-11);
  2. no es del propio administrador. Si lo es, 403 `OWN_DIVE`.
- **Se pueden repetir**:
  - ocultar una ya oculta conserva su `hiddenAt` original;
  - mostrar una visible no cambia nada (HU-61 CA-13, HU-62 CA-12);
  - eliminar una que ya no existe da 404, y la interfaz dice «ya no existe».
- **Eliminar** reutiliza el servicio de E2-a: filas con sus cascadas de fotos, «me gusta» y favoritas, y ficheros después de confirmar. Una edición posterior del autor da 404 y no vuelve a crearla (HU-63 CA-5 y CA-12).
- **Sin avisos**: ninguna ruta usa el `Mailer`. Una prueba lo comprueba.
- **Panel de moderación en la ficha normal** (`ModerationPanel`): si `me.role === 'ADMIN'` y la inmersión es pública y de otro, la ficha ajena muestra el panel «Moderación» con «Ocultar» y «Eliminar» (HU-61 CA-7). Va visualmente separado de «Me gusta» y «Favorita», que el administrador sigue teniendo como buceador.
  - Al ocultar, se navega a `/admin/dives/{id}` con el aviso «Inmersión oculta» (HU-61 CA-9). La ficha normal de una oculta es «no disponible» también para el administrador, porque las ocultas solo se ven desde la administración.
- **Ficha de moderación** `/admin/dives/[id]`:
  - la ficha completa de E3, en solo lectura, con fotos, vídeo y mapa;
  - la marca «Oculta por moderación» si lo está, y «Autor bloqueado» si lo está;
  - «Volver a mostrar» u «Ocultar», según el estado, y «Eliminar»;
  - sin «me gusta», favorita ni compartir (HU-61 CA-16, HU-65 CA-16, HU-78 CA-4).
- **Confirmación de eliminar**: un `AlertDialog` de shadcn/ui con el título, el autor, «No se puede deshacer» y el foco inicial en «Cancelar». Al terminar, `router.back()` a la pantalla de origen con el aviso «Inmersión eliminada» y la inmersión quitada de su almacén (HU-63 CA-3, CA-4 y CA-15).
- **Fallos**: con un error de red o 5xx, aviso con `role="alert"` y sin cambiar el estado mostrado. Aquí no hay respuesta inmediata en la interfaz: se espera la confirmación del servidor, porque son acciones con consecuencias para otros (HU-61 CA-15, HU-62 CA-11, HU-63 CA-14).

### 5. Lo que ve el autor de una oculta
- `GET /api/me/dives`, `GET /api/me/dives/points` y `GET /api/dives/:id` para el autor añaden `hidden: boolean`. Nunca se devuelve `hiddenAt` ni ningún motivo (HU-37 CA-6).
- `VisibilityBadge` añade el estado «Oculta por moderación», con un icono de ojo tachado y su texto, y puede mostrar dos distintivos a la vez (HU-31 CA-3 y CA-4).
- En el mapa propio, el marcador de una oculta lleva el ojo tachado y su nombre accesible añade «oculta por moderación» (HU-32 CA-3).
- En la ficha propia, un aviso fijo: «Oculta por moderación: los demás no pueden verla» (HU-37 CA-5). `ShareOptions` muestra «No puedes compartirla porque está oculta por moderación», con prioridad sobre el texto de las privadas (HU-55 CA-6).
- `POST /api/dives/:id/share` devuelve 409 `{ reason: 'HIDDEN' }` (HU-55 CA-5).

### 6. Listados de administración
| Ruta | Orden | Elementos |
|---|---|---|
| `GET /api/admin/hidden-dives?cursor` | `hiddenAt DESC, id DESC` | título, autor (`username`, `displayName`, `blocked`), fecha, país, `firstPhotoId` y `hiddenAt` |
| `GET /api/admin/users?q&blocked=true&cursor` | `usernameKey ASC` | `id`, `username`, `displayName`, `email`, `role` y `blocked` |
| `GET /api/admin/users/:id` | — | lo mismo · 404 `USER_NOT_FOUND` |
| `GET /api/admin/users/:id/dives?cursor` | el del feed (E3) | `DiveSummary` con `hidden` |

- **Ocultas**: `hiddenAt IS NOT NULL AND visibility = 'PUBLIC'`, que sirve el índice parcial. Las privadas no salen y vuelven si vuelven a ser públicas, porque `hiddenAt` no se toca (HU-64 CA-6 y CA-7, HU-78 CA-6). Las eliminadas y las de autores dados de baja ya no existen.
- **Usuarios**:
  - la búsqueda usa `f_normalize` sobre `username`, `displayName` y `email`, con el escape de E4, y un mínimo de 1 carácter;
  - no se excluye a nadie, salvo a los dados de baja, que ya no existen;
  - la respuesta se construye con un `select` explícito, sin `passwordHash` ni nada más de la cuenta (HU-65 CA-3). Una prueba compara las claves.
- **Inmersiones de un usuario**: `authorId = :id AND visibility = 'PUBLIC'`, incluidas las ocultas y las de un autor bloqueado. No se devuelve ningún total ni nada de las privadas (HU-64 CA-8, HU-65 CA-17).
- **Pantallas**:
  - `/admin` redirige a `/admin/users`. Las pestañas «Usuarios» y «Ocultas» usan `aria-current`;
  - `/admin/users` tiene el buscador con espera, el interruptor «Solo bloqueados», la lista con distintivos («Administrador», «Bloqueado»), «Cargar más» y los estados vacío y de error;
  - `/admin/users/[id]` tiene los datos del usuario, «Bloquear» o «Desbloquear» y sus inmersiones públicas, con las ocultas marcadas;
  - `/admin/hidden` tiene la lista con «Volver a mostrar» en cada elemento y el enlace a la ficha de moderación;
  - todas siguen la pauta de E3: almacén en memoria con la posición, filtros en la dirección y 360 px.

### 7. Bloqueo
| Ruta | Respuesta |
|---|---|
| `PUT /api/admin/users/:id/block` | 200 `{ blocked: true }` · 403 `CANNOT_BLOCK_ADMIN` · 404 `USER_NOT_FOUND` |
| `DELETE /api/admin/users/:id/block` | 200 `{ blocked: false }` · 404 `USER_NOT_FOUND` |

- **Bloquear**:
  - pone `blockedAt = now()` si era nulo. Si ya estaba bloqueado, no hace nada y no da error (HU-66 CA-12);
  - no se puede bloquear a uno mismo ni a un `ADMIN`. En los dos casos, 403 `CANNOT_BLOCK_ADMIN` (HU-66 CA-10 y CA-11);
  - no borra nada (CA-8).
- **Desbloquear** pone `blockedAt = null` sin más condiciones.
- **Confirmación de bloquear**: un `AlertDialog` con el nombre de usuario y los efectos («Se cerrará su sesión, no podrá entrar y sus inmersiones dejarán de verse»). Desbloquear no pide confirmación.
- **Cierre de sesión en la siguiente acción** (RF-8): en cada petición, el `SessionGuard` comprueba `user.blockedAt`. Si está bloqueado:
  1. borra **todas** las sesiones del usuario;
  2. borra la cookie;
  3. responde 403 `ACCOUNT_BLOCKED`.

  Así se pierde el acceso en todos los dispositivos (HU-66 CA-2 y CA-3).
  - Las sesiones no se borran al bloquear, porque entonces la siguiente acción daría el 401 genérico y el usuario no vería el aviso.
  - La comprobación va antes que cualquier controlador, así que la acción no se realiza.
- **Interfaz**: el cliente de API trata `ACCOUNT_BLOCKED` llevando a `/account-blocked`. Lo mismo hace el layout de `(app)` y la página `(shared)` si `/me` lo devuelve.
- **Inicio de sesión con email**:
  - tras comprobar la contraseña, si la cuenta está bloqueada, 403 `ACCOUNT_BLOCKED` y no se crea sesión;
  - con una contraseña incorrecta se mantiene `INVALID_CREDENTIALS`, así que el bloqueo solo se revela a quien conoce la contraseña (HU-11 CA-1 y CA-3);
  - el `LoginThrottle` se aplica igual.
- **Google**: en la vuelta, si la cuenta del email verificado está bloqueada, no se crea sesión y se redirige a `/account-blocked` (HU-06 CA-5, HU-07 CA-6).
- **Recuperar la contraseña**: funciona igual para no revelar el bloqueo por esa vía, pero el inicio de sesión posterior sigue bloqueado (HU-09 CA-8).
- **Registro**: con email da el `EMAIL_TAKEN` de siempre, y con Google entra por el camino de una cuenta existente, que está bloqueada. No se crea otra cuenta (HU-11 CA-4).
- **Baja**: el `AccountDeletionService` rechaza con 403 `ACCOUNT_BLOCKED` a un usuario bloqueado, por si la petición llega antes que el guard. En la práctica, el guard ya lo impide (HU-11 CA-7). La baja de un `ADMIN` no tiene ninguna excepción (HU-12 CA-11).
- **Pantalla `/account-blocked`** (pública):
  - «Tu cuenta está bloqueada»;
  - «Si crees que es un error o quieres que borremos tus datos, escríbenos a {SUPPORT_EMAIL}», con un enlace `mailto:`;
  - un enlace a la página de acceso.
- `[SUPUESTO]` **Dirección de contacto** (T-2 de E1): se configura con la variable `SUPPORT_EMAIL`, que no es un secreto y es obligatoria en producción. Su valor lo decide el equipo al desplegar. En `.env.example` va un valor de ejemplo, `support@scubalog.example`.
- **Vista previa** (HU-11 CA-8, HU-58 CA-8): sin sesión, un bloqueado es un visitante más. Al iniciar sesión recibe `ACCOUNT_BLOCKED` y va a `/account-blocked`, sin seguir a `next`.

### 8. Pruebas
- **Jest (unidad)**:
  - `visibility.ts` con todas las combinaciones de pública o privada, oculta o no, autor bloqueado o no, y quien mira (autor, otro, administrador o sin sesión);
  - los motivos de `canShare`;
  - el `AdminGuard`;
  - la ausencia de escrituras de `role` fuera del script.
- **Jest (e2e)**:
  - **acceso**: 404 de ruta para un buceador en todas las rutas de `/api/admin`, 401 sin sesión, y que retirar el rol corta la siguiente petición;
  - **moderación**:
    - ocultar, mostrar y eliminar con sus respuestas, y repetirlas sin error;
    - 404 idéntico para una privada y una eliminada, y 403 en una propia;
    - una oculta sigue oculta tras editarla y tras cambiar su visibilidad dos veces;
    - ocultar no borra «me gusta» ni favoritas, y al mostrarla vuelven;
    - eliminar borra fotos, «me gusta» y favoritas, y la edición posterior del autor da 404;
    - el `Mailer` sigue vacío;
  - **matriz de visibilidad de E4** ampliada con una oculta y una de un autor bloqueado en todas las rutas: feed, puntos, países, búsqueda, lista y página de usuario, favoritas, ficha, foto, «me gusta», favorita, vista previa, imagen y `share` con su motivo;
  - **listados**: el orden y el filtro de ocultas, una oculta que pasa a privada sale y vuelve, la búsqueda de usuarios por email sin acentos con «solo bloqueados», las claves de la respuesta sin contraseña, y las inmersiones de un usuario bloqueado con la oculta marcada y sin las privadas;
  - **bloqueo**:
    - bloquear y desbloquear, también repetidos, y 403 a uno mismo y a otro administrador;
    - dos sesiones del bloqueado que reciben 403 `ACCOUNT_BLOCKED` en su siguiente petición y desaparecen;
    - el inicio de sesión con la contraseña correcta (`ACCOUNT_BLOCKED`) y con una incorrecta (`INVALID_CREDENTIALS`);
    - Google con el servidor OAuth falso, la recuperación de contraseña seguida de un inicio de sesión bloqueado, y el registro con el mismo email;
    - los «me gusta» del bloqueado siguen contando y no se borra nada;
    - al desbloquear, vuelve todo salvo las ocultas;
  - **baja**: la del único administrador funciona, y la de un bloqueado da 403.
- **Vitest**:
  - el layout de `/admin` con `notFound()` y la cabecera según el rol;
  - `ModerationPanel` (visible solo para un administrador en una pública ajena), la ficha de moderación (marcas, botones según el estado, sin «me gusta») y la confirmación de eliminar (contenido, foco en «Cancelar», cancelar);
  - las pantallas de usuarios y ocultas (búsqueda, «solo bloqueados», estados vacío y de error, «Cargar más», volver a mostrar desde la lista);
  - la confirmación de bloquear, `VisibilityBadge` con dos estados, el aviso en la ficha propia, `ShareOptions` con `HIDDEN` y `/account-blocked` con `SUPPORT_EMAIL`;
  - el cliente de API, que lleva a `/account-blocked` con `ACCOUNT_BLOCKED`.
- **Playwright y axe**:
  - un administrador oculta desde la ficha, lo ve en el listado de ocultas, la vuelve a mostrar y la elimina con confirmación;
  - el autor ve su oculta marcada en el listado, el mapa y la ficha;
  - otro buceador ya no la ve en el feed ni por su enlace;
  - un administrador bloquea a un usuario con sesión abierta en otro contexto del navegador, que en su siguiente acción va a `/account-blocked`;
  - el bloqueado no puede entrar;
  - tras desbloquearlo, entra;
  - un buceador abre `/admin/users` y ve «página no encontrada»;
  - en todos los motores y tamaños. axe en todas las pantallas de administración, en las confirmaciones, en la ficha de moderación, en `/account-blocked` y en las marcas de la ficha y el listado propios.

## Risks / Trade-offs

- [El `SessionGuard` consulta `blockedAt` y `role` en cada petición] → ya carga el usuario con la sesión en la misma consulta. No añade ninguna lectura.
- [Las sesiones del bloqueado siguen en la tabla hasta su siguiente petición] → no sirven para nada, porque el guard las rechaza, y caducan a las 2 horas de inactividad.
- [Que una consulta futura muestre ocultas o bloqueados] → la prueba estática de E4 y la matriz de visibilidad ampliada.
- [Un administrador puede ser bloqueado si primero se le retira el rol] → es una decisión del equipo fuera de la aplicación y está permitida: RF-53 solo impide bloquear a quien es administrador.
- [La ficha normal de una oculta es «no disponible» también para el administrador] → es lo que dicen las reglas («salvo al administrador desde las pantallas de administración»). Tras ocultar, se le lleva a la ficha de moderación, desde donde puede volver a mostrarla.

## Migration Plan

- Migración `add-administration`:
  - crea `Role`, `User.role` (todas las cuentas existentes como `USER`), `User.blockedAt`, `Dive.hiddenAt`, el índice de ocultas y el índice de email;
  - recrea los índices parciales del feed con `hiddenAt IS NULL`.
- Tras desplegar, el equipo asigna el primer administrador con `admin:set-role`.
- Vuelta atrás: revertir la migración elimina el rol, los bloqueos y las ocultas. Todas las inmersiones públicas vuelven a verse.
