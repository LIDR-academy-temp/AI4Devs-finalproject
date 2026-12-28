# Design

## Context

- La base técnica ya existe: Next.js 16 en `frontend/` (puerto 3000), NestJS 12 en `backend/` (puerto 3001, prefijo `/api`), Prisma 7.10 contra PostgreSQL 18, sin modelos ni migraciones todavía. La configuración se valida al arrancar (`backend/src/config/env.ts`).
- El stack fija una autenticación **propia**, con contraseñas en argon2 y sesiones guardadas en la base de datos. Passport se reserva para Google (E1-b) y aquí no hace falta.
- Toda la lógica y los permisos viven en el backend. El frontend solo muestra y redirige.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que la sesión sea una **cookie del mismo origen que la interfaz**, opaca y validada siempre en el servidor.
- Que el modelo de datos admita después Google (E1-b), la recuperación de la contraseña (E1-c) y el bloqueo (E7) sin rehacerlo.
- Que la caducidad por inactividad sea fiable con varias pestañas y varios dispositivos.

**Non-Goals:**
- Roles y administración. El campo de administrador llegará con E7.
- Una pantalla para darse de baja: es de la fase 2 (`add-account-management`). Aquí solo hay el borrado manual (§13).
- Limpieza periódica de sesiones caducadas. Se borran al detectarlas y, con el volumen del MVP, basta.
- Un paquete compartido de validación entre frontend y backend (ver la decisión 9).

## Decisions

### 1. Sesión opaca en base de datos, en una cookie `HttpOnly`
- Al entrar o registrarse, el backend genera un token aleatorio de 32 bytes, lo envía en la cookie `scubalog_session` y guarda en la tabla `Session` **solo su hash SHA-256**. Si alguien lee la base de datos, no puede suplantar a nadie.
- La cookie es `HttpOnly`, `SameSite=Lax` y `Path=/`, y `Secure` fuera de desarrollo (con `NODE_ENV=production`). Su `Max-Age` es de 2 horas y se renueva cada vez que se registra actividad, así que sobrevive a cerrar el navegador (HU-79 CA-4).
- El backend decide siempre: la sesión es válida si existe y `now - lastActivityAt < 2 h`. Si ha caducado, se borra y se responde 401.
- **Alternativas descartadas:** un JWT sin estado, porque no permite cerrar solo un dispositivo ni invalidar la sesión al bloquear (RF-8) o al anular la contraseña (RF-3); y `express-session` con un almacén en Prisma, que añade una dependencia y su propio formato de cookie sin ahorrar apenas código.

### 2. La interfaz reenvía `/api/*` al backend
- `frontend/src/proxy.ts` (el antiguo *middleware* de Next.js 16) reescribe en tiempo de ejecución cada petición `/api/*` hacia `BACKEND_URL` (por defecto `http://localhost:3001`). El navegador solo habla con el origen de la interfaz, así que la cookie es del mismo origen y no hace falta CORS.
- Se hace en `proxy.ts` y no en `rewrites()` de `next.config.ts` porque `rewrites()` fija el destino al construir. Con `proxy.ts`, la misma construcción sirve para las pruebas (backend en el puerto 3101) y para cualquier despliegue.
- Las pantallas que se generan en el servidor **no** pasan por `proxy.ts`: llaman directamente a `BACKEND_URL` y reenvían la cookie de la petición. Lo hacen siempre con una única función, `serverApi` (`frontend/src/lib/server-api.ts`), que solo se puede importar en el servidor (`server-only`):
  - lee la cookie `scubalog_session` con `cookies()` de Next.js y la envía en la cabecera `Cookie`;
  - usa `cache: 'no-store'`, para que nunca se sirva a una persona la respuesta de otra;
  - devuelve el estado y el cuerpo tal cual (también 401 y 404), y cada pantalla decide si redirige o muestra «no encontrada»;
  - **no** reenvía al navegador el `Set-Cookie` del backend: un componente del servidor no puede escribir cookies. La renovación de la cookie del navegador llega por otro camino (§5).

### 3. Protección de pantallas en dos capas
- **`proxy.ts`**: si una ruta protegida llega sin la cookie, redirige al momento a `/login?next=<ruta>`. Es solo un atajo y no valida nada.
- **Layout del grupo `(app)`**: en el servidor llama a `GET /api/auth/me`. Con un 401, redirige a `/login?next=<ruta>`. Esta es la comprobación real.
- Las pantallas públicas van en el grupo `(auth)`: `/login` y `/register`. Si hay sesión válida, redirigen a `next` o a `/` (HU-05 CA-9).
- `not-found` se queda fuera de los dos grupos: se ve con sesión y sin ella y no muestra datos.
- En el backend, un `SessionGuard` global protege todo salvo lo marcado con `@Public()`: `health`, `register` y `login`. Así una ruta nueva nace protegida.

### 4. Destino seguro tras entrar (`next`)
- Solo se acepta un `next` que empiece por `/` y no por `//` ni `/\`, y que no apunte a `/login` ni a `/register`. En cualquier otro caso se usa `/`. Así se evita la redirección abierta (scenario «Destino externo»).
- `next` pasa de `/login` a `/register` cuando el visitante elige registrarse.

### 5. Actividad e inactividad
- **En el servidor**: cada petición autenticada actualiza `lastActivityAt` y renueva la cookie, como mucho una vez por minuto por sesión para no escribir en cada petición.
- **Dos efectos distintos al navegar**: la llamada a `/me` del layout de `(app)` sale del servidor de Next.js (§2), así que actualiza `lastActivityAt` en la base de datos, pero el `Set-Cookie` con el nuevo `Max-Age` se queda en el servidor y **no** llega al navegador. La cookie del navegador se renueva con las peticiones que hace el propio navegador por `/api/*`, que sí devuelven el `Set-Cookie`: sobre todo `POST /api/auth/activity` del `ActivityTracker`. Navegar implica tocar o pulsar teclas, así que el `ActivityTracker` ya lo envía. Como ese envío se limita a uno cada 5 minutos, la cookie puede caducar hasta 5 minutos antes que la sesión de la base de datos; en ese caso se pide iniciar sesión, que es el lado seguro.
- **En el cliente**: un componente `ActivityTracker` en el layout de `(app)`:
  - escucha `keydown`, `pointerdown` e `input` y, como mucho cada 5 minutos, envía `POST /api/auth/activity`. Así, escribir un formulario largo cuenta como actividad (HU-79 CA-3). No hay ningún sondeo periódico: con la aplicación abierta y sin tocarla no se envía nada;
  - lleva un temporizador de 2 horas desde la última actividad local. Al vencer, consulta `/me`: si la sesión sigue viva porque se usó otra pestaña, reprograma el temporizador; si no, lleva a `/login?next=<ruta actual>`. Así no queda contenido a la vista en un dispositivo desatendido;
  - cualquier 401 de una acción lleva igualmente a `/login?next=<ruta actual>` (HU-08 CA-6, HU-79 CA-1 y CA-6).
- **Alternativa descartada:** renovar la sesión con un sondeo periódico. Contradice HU-79 CA-3, porque la sesión no caducaría nunca con la aplicación abierta.

### 6. Cierre de sesión y botón atrás
- `POST /api/auth/logout` es público e idempotente: borra la sesión si existe, borra siempre la cookie y responde 204. Por eso con la sesión caducada no hay error (HU-08 CA-5).
- Las pantallas de `(app)` son dinámicas y se sirven con `Cache-Control: no-store`. Además, `ActivityTracker` escucha `pageshow` y, si la página viene de la caché de ida y vuelta (`event.persisted`), la recarga. La recarga pasa por el layout, que redirige al acceso (HU-08 CA-3).
- Al cerrar sesión, la interfaz borra cualquier estado del cliente (`sessionStorage` y la caché del router con `router.refresh()`). En este cambio no se guarda nada a medias en el cliente, así que HU-79 CA-8 se cumple por construcción. La regla queda escrita para los formularios de E2.

### 7. Intentos fallidos
- Una tabla `LoginThrottle` con el email normalizado como clave, `failedAttempts` y `lockedUntil`. Funciona **exista o no la cuenta**, así que la espera no revela si el email está registrado.
- El quinto fallo seguido fija `lockedUntil = now + 15 min`. Mientras dure, el login responde 429 sin comprobar la contraseña. Cuando vence, el recuento vuelve a 0. Un acceso correcto borra la fila.
- Cuando el email no existe, igualmente se verifica la contraseña contra un hash de relleno, para que el tiempo de respuesta no delate si la cuenta existe.
- E1-c añadirá que, al cambiar la contraseña, se borre la fila (HU-05 CA-4).
- **Alternativa descartada:** `@nestjs/throttler`, que limita por IP y por ventana de tiempo, no por intentos seguidos sobre un email, que es lo que pide la historia.

### 8. Modelo de datos (Prisma)
```prisma
model User {
  id                String    @id @default(uuid()) @db.Uuid
  email             String    @unique          // normalizado: sin espacios y en minúsculas
  passwordHash      String                     // argon2id; E1-b lo hará opcional
  username          String                     // tal como lo escribió el usuario
  usernameKey       String    @unique          // el mismo en minúsculas, para la unicidad y las búsquedas
  displayName       String
  privacyAcceptedAt DateTime
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  sessions          Session[]
}

model Session {
  id             String   @id @default(uuid()) @db.Uuid
  tokenHash      String   @unique
  userId         String   @db.Uuid
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt      DateTime @default(now())
  lastActivityAt DateTime @default(now())
  @@index([userId])
}

model LoginThrottle {
  email          String    @id
  failedAttempts Int       @default(0)
  lockedUntil    DateTime?
  updatedAt      DateTime  @updatedAt
}
```
- La unicidad del email y del nombre de usuario la garantiza la base de datos con índices únicos sobre los valores normalizados. Si dos registros chocan, Prisma devuelve `P2002` y se traduce a 409 con el campo afectado (HU-03 CA-6).
- El nombre de usuario se guarda y se muestra **tal como lo escribió el usuario** (decisión confirmada). La unicidad sin distinguir mayúsculas la da `usernameKey`, que es el mismo nombre en minúsculas, con su propio índice único. Se prefiere una columna aparte a un índice sobre `lower(username)` creado a mano en la migración: Prisma la modela, el conflicto llega como `P2002` con el campo identificado, y las búsquedas de usuarios de E4 pueden usarla directamente.
- `privacyAcceptedAt` deja constancia de la aceptación (RNF-9).
- Es la **primera migración** del proyecto: se introduce `prisma migrate` con los scripts `migrate:dev` y `migrate:deploy` en `backend/`.

### 9. Validación duplicada a propósito
- El backend valida siempre con funciones propias y probadas en Jest, en el mismo estilo que `env.ts`, sin librerías nuevas. El frontend repite las mismas reglas para avisar al momento, con pruebas en Vitest.
- Las reglas son pocas y estables. Un paquete compartido en el workspace añadiría estructura y configuración de construcción por muy poco. Decisión confirmada. Si las reglas crecen con E2, se replanteará.
- Reglas:
  - **email**: tras quitar espacios y pasar a minúsculas, como mucho 254 caracteres, con forma `local@dominio.tld` y sin espacios;
  - **contraseña**: de 8 a 64 caracteres (decisión confirmada). El máximo no está en el PRD: frena el envío de textos enormes contra argon2 y cumple el mínimo de 64 que recomienda NIST SP 800-63B. En el inicio de sesión, una contraseña de más de 64 caracteres no se valida aparte: se responde `INVALID_CREDENTIALS` sin calcular el hash;
  - **nombre de usuario**: `^[A-Za-z0-9._]{3,30}$`. Se guarda tal cual y su clave de unicidad es el mismo nombre en minúsculas;
  - **nombre visible**: de 1 a 50 caracteres tras quitar los espacios sobrantes;
  - **aceptación**: tiene que ser `true`.

### 10. API
Todas las rutas van bajo `/api/auth` y usan JSON. Los errores llevan un `code` estable que la interfaz traduce; el backend no devuelve textos para el usuario.

| Método y ruta | Público | Respuestas |
|---|---|---|
| `POST /register` | Sí | 201 `{ user }` y la cookie · 400 `VALIDATION` con los campos que fallan · 409 `EMAIL_TAKEN` o `USERNAME_TAKEN` |
| `POST /login` | Sí | 200 `{ user }` y la cookie · 400 `VALIDATION` · 401 `INVALID_CREDENTIALS` · 429 `LOGIN_LOCKED` |
| `POST /logout` | Sí | 204 siempre |
| `GET /me` | No | 200 `{ user }` · 401 |
| `POST /activity` | No | 204 · 401 |

- **Formato de los errores**, común a toda la API y a todos los cambios: el cuerpo es `{ code, fields?, reason? }`.
  - `code` es el código estable, por ejemplo `VALIDATION` o `INVALID_CREDENTIALS`;
  - `fields` solo aparece con `VALIDATION` y lleva un código por campo, por ejemplo `{ "username": "TOO_SHORT" }`;
  - `reason` es un motivo opcional de los errores que lo necesitan, como `NOT_SHAREABLE` de E6.

  Un filtro de excepciones global (`ApiExceptionFilter`) da esta forma a todos los errores, también a los de NestJS (404 de ruta, 413, 500). Así nunca salen mensajes ni trazas internas. Las respuestas 401, 403, 404 y 500 sin un código propio llevan `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND` e `INTERNAL`.
- `user` lleva `id`, `email`, `username` y `displayName`. Nunca lleva el hash ni nada de la sesión.
- **CSRF**: además de `SameSite=Lax`, un interceptor exige que toda petición que no sea `GET` traiga una cabecera `Origin` igual a `APP_ORIGIN` y el tipo `application/json`.

### 11. Pantallas y textos
- Las pantallas son `/login`, `/register`, `/privacy` (dentro de `(app)`) y `/`, la página provisional, que pasa a `(app)` con una cabecera que incluye el botón de cerrar sesión y un enlace a la información sobre los datos.
- El registro:
  - es un formulario de una sola pantalla. Al pedir crear la cuenta, se abre un **paso de confirmación** que muestra el email, con «Corregir» y «Crear cuenta» (HU-01 CA-10);
  - muestra la información sobre los datos en un diálogo accesible dentro del propio registro, que no pierde lo escrito (HU-04 CA-1 y CA-4). El mismo contenido se usa en `/privacy`;
  - tras un error del servidor, conserva lo escrito, vacía la contraseña y lleva el foco al primer campo con error (HU-01 CA-5).
- Componentes de shadcn/ui que se añaden: `input`, `label`, `checkbox`, `dialog` y `alert`. Las propiedades de texto de los componentes nuevos se registran en `eslint-rules/no-untranslated-text.mjs`.
- Los textos van en `messages/es.json` y `messages/en.json`, en los grupos `auth`, `register`, `login`, `privacy` y `appShell`. El texto de `privacy` es **provisional** (T-1) y lo indica de forma visible. Incluye cómo pedir el borrado de la cuenta, con la dirección de `SUPPORT_EMAIL` como parámetro del mensaje (`{supportEmail}`).

### 12. Configuración nueva
- **Backend**: `APP_ORIGIN` (por defecto `http://localhost:3000`), validada en `env.ts`. La cookie usa `Secure` cuando `NODE_ENV=production`.
- **Frontend**: `BACKEND_URL` (por defecto `http://localhost:3001`) y `SUPPORT_EMAIL`, la dirección de contacto (T-2). La lee el servidor de Next.js y la pasa al contenido de `privacy`, así que no hace falta exponerla con `NEXT_PUBLIC_`. Es obligatoria cuando `NODE_ENV=production`; en desarrollo, si falta, se usa `support@scubalog.example`.
- Las tres van en `.env.example`. Ninguna es un secreto.
- La duración de 2 horas, los 5 intentos y los 15 minutos son constantes del código y no variables: son reglas de producto.

### 13. Borrado manual de una cuenta
- **`AccountDeletionService`** en `backend/src/account/`: `deleteAccount(userId)` borra en **una transacción** el `User` (las sesiones se van con `onDelete: Cascade`) y la fila de `LoginThrottle` de su email, que también es un dato personal.
- **Participantes**: los módulos que guardan datos de un usuario se registran con `registerParticipant({ deleteInTransaction(tx, userId), afterCommit?(userId) })`.
  - E2 registrará las inmersiones y las fotos (y, en `afterCommit`, los ficheros del disco); E6, lo que necesite de los enlaces compartidos.
  - Si un participante falla, se deshace todo y la cuenta queda intacta. Un fallo de `afterCommit` (por ejemplo, un fichero que no se puede borrar) se registra para repetirlo a mano, pero no revive la cuenta.
  - En este cambio no hay participantes. El servicio se prueba con uno falso.
- **Comando**: `pnpm --filter backend account:delete -- <email>`. Arranca un contexto de Nest sin servidor HTTP (`NestFactory.createApplicationContext`), busca la cuenta por el email normalizado y muestra su nombre de usuario. Pide escribir ese nombre de usuario para confirmar, salvo con `--yes`. Termina con el código 0 si la ha borrado, 1 si no existe ninguna cuenta con ese email (borra igualmente su fila de `LoginThrottle`, si la hay) y 2 si falla, sin haber borrado nada.
- El comando no escribe en el log ningún dato de la cuenta: solo muestra en la consola de quien lo ejecuta lo que se va a borrar.
- Se documenta en `AGENTS.md` (sección "Comandos"), junto con cómo responder a una petición de borrado.
- `add-account-management` (fase 2) reutilizará el mismo servicio para la baja desde la aplicación.
- **Alternativa descartada:** un procedimiento con SQL a mano. Es fácil olvidarse de una tabla o de los ficheros del disco, y no deshace nada si falla a medias.

### 14. Pruebas
- **Jest (unidad)**: reglas de validación, normalización, decisión de caducidad con un reloj inyectado, recuento de intentos, validación de `next`, y el `AccountDeletionService` con un participante falso que falla, para comprobar que se deshace todo.
- **Jest (e2e, con base de datos)**: cada endpoint y sus errores, la unicidad con mayúsculas, el registro simultáneo con el mismo nombre de usuario, la caducidad (moviendo `lastActivityAt` hacia atrás en la base de datos), la espera de 15 minutos (moviendo `lockedUntil`), el cierre de un solo dispositivo, el rechazo sin `Origin`, que el hash no salga en ninguna respuesta, y el comando `account:delete` (borrado con dos sesiones abiertas, la fila de `LoginThrottle`, el email inexistente, la confirmación con el nombre de usuario y el nuevo registro con el mismo email y el mismo nombre de usuario).
- **Vitest**: `serverApi` (envía la cookie de la petición a `BACKEND_URL` con `no-store`, sin cookie no envía cabecera, y devuelve 401 y 404 sin lanzar errores); formularios (mostrar la contraseña, errores por campo, conservar lo escrito, paso de confirmación, casilla sin marcar) y `ActivityTracker` con temporizadores falsos (envíos limitados, nada sin interacción, redirección al caducar).
- **Playwright y axe**: Playwright arranca el backend construido en el puerto 3101 y la interfaz en el 3100, con `BACKEND_URL` apuntando a él. Cubre el registro y la entrada directa, el cierre de sesión con el botón atrás, el inicio de sesión, la redirección y vuelta a la pantalla de destino, la acción en otra pestaña tras cerrar sesión y el email repetido, en todos los motores y tamaños. axe y la adaptación a la pantalla se comprueban en las pantallas nuevas.
- **Renovación de la cookie** (Playwright): con sesión, una pulsación en una pantalla de `(app)` hace que el navegador envíe `POST /api/auth/activity` por `/api` y reciba la cookie con `Max-Age` de 2 horas (§5).
- Datos de prueba: cada prueba usa emails y nombres únicos (prefijo `e2e-` y un sufijo aleatorio) y borra lo que crea. Se usa la misma base de datos local, como ya hacía `pnpm test:e2e`.

## Risks / Trade-offs

- [Las pruebas escriben en la base de datos de desarrollo] → datos con un prefijo propio, borrados al terminar. Si molesta, se puede pasar a una base de datos de pruebas separada sin cambiar las pruebas.
- [El registro revela si un email ya tiene cuenta, porque HU-01 CA-3 y CA-4 lo piden] → aceptado por producto. El inicio de sesión y la espera sí lo ocultan.
- [Que la caché de ida y vuelta muestre una página tras cerrar sesión, porque cada navegador la trata de forma distinta] → `no-store` más la recarga con `pageshow`, probado en los tres motores con Playwright.
- [Validaciones duplicadas que pueden divergir] → mismas reglas probadas en los dos lados, y el backend es quien decide.
- [`proxy.ts` añade un salto a cada petición `/api`] → coste despreciable en el MVP. En producción se podrá servir todo tras un mismo dominio con un proxy inverso sin tocar el código.
- [La actividad se registra en el servidor como mucho cada minuto] → la caducidad puede llegar hasta un minuto más tarde de las 2 horas exactas. Es aceptable.

## Migration Plan

- Primera migración de Prisma (`add-email-auth`). En local: `pnpm --filter backend migrate:deploy` tras arrancar la base de datos. Se añade como paso en "Puesta en marcha" de `AGENTS.md`, y `test:e2e` del backend la aplica antes de las pruebas.
- Vuelta atrás: no hay datos previos. Basta con revertir el código y borrar las tablas con `prisma migrate reset` en local.

## Open Questions

- Texto definitivo de la información sobre los datos (T-1). Se sustituye en `messages/` sin tocar el diseño.
