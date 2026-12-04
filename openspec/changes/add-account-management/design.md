# Design

## Context

- Parte de lo que dejan los dos cambios anteriores:
  - **`add-email-auth`**: usuarios con email y nombre de usuario normalizados, sesiones con hash, `LoginThrottle`, reglas de validación en `backend/src/auth/`, el campo de contraseña con mostrar y ocultar, y los grupos `(auth)` y `(app)`;
  - **`add-google-sign-in`**: `passwordHash` opcional, `googleLinkedAt`, el flujo de Google con `state` firmado y `from`, y los avisos `google=…` y `scubalog_notice`.
- Proveedor de correo: **SMTP gratuito de Gmail** (decisión confirmada). En desarrollo y en las pruebas, el correo se escribe en el log (decisión confirmada).
- Decisión confirmada: quien no tiene contraseña se vuelve a identificar para la baja pasando por Google.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que cambiar de proveedor de correo, o empezar a usar uno, sea solo añadir una implementación de la capa de correo.
- Que la recuperación no revele qué emails tienen cuenta, ni por la respuesta ni por el tiempo que tarda.
- Que la baja sea atómica y que las épicas siguientes puedan añadir datos a borrar sin rehacerla.

**Non-Goals:**
- Colas de envío y reintentos automáticos: con el volumen del MVP basta con enviar en el momento.
- Limitar las peticiones de recuperación (FA-28).
- Borrar ficheros del disco: aún no hay imágenes. Lo añadirá E2 (ver §6).

## Decisions

### 1. Capa de correo
- La interfaz `Mailer` tiene un único método `send({ to, subject, text, html })`, y se registra en un `MailModule` global.
- Dos implementaciones, elegidas con `MAIL_TRANSPORT`:
  - **`log`** (por defecto fuera de producción): `LogMailer` escribe el correo en el log del backend (destinatario, asunto y texto con el enlace). Si `MAIL_OUTBOX_FILE` está definido, además añade el correo como una línea JSON a ese fichero, que es como lo leen Playwright y las pruebas e2e;
  - **`smtp`**: `SmtpMailer` envía con `nodemailer` por el SMTP de Gmail (`smtp.gmail.com`, puerto 587 con STARTTLS). Se autentica con la cuenta de Gmail y una **contraseña de aplicación**, que exige tener la verificación en dos pasos. Al arrancar comprueba la conexión (`transporter.verify()`). Si falla, lo registra en el log sin impedir el arranque, para que un fallo de Gmail no tire la aplicación.
- Con `NODE_ENV=production`, `env.ts` **exige** `MAIL_TRANSPORT=smtp` y sus credenciales, y **rechaza** `MAIL_OUTBOX_FILE`. Así no se puede desplegar algo que no envía correo. Es la misma pauta que las URL de Google de prueba en E1-b.
- En desarrollo se puede poner `MAIL_TRANSPORT=smtp` con credenciales propias para probar a mano el envío real.
- Remitente: `MAIL_FROM`. Con `smtp` debe ser la propia cuenta de Gmail, porque Gmail sustituye cualquier otro remitente por la cuenta autenticada. Por ejemplo: `ScubaLog <cuenta@gmail.com>`. Con `log`, por defecto `ScubaLog <no-reply@localhost>`.
- Las plantillas del correo están en inglés (RF-6), en texto y en HTML sencillo, con funciones en `backend/src/mail/templates/`. No se usa un motor de plantillas, para no añadir dependencias.
- **Alternativa descartada:** Mailpit en Docker Compose para probar SMTP en local. Se prefirió el log, sin piezas nuevas (decisión confirmada). El envío real se prueba a mano con Gmail.

### 2. Enlaces de recuperación
- Tabla `PasswordResetToken`: `id`, `userId @unique` (con borrado en cascada), `tokenHash @unique`, `expiresAt` y `createdAt`.
  - El índice único sobre `userId` hace que pedir otro enlace **sustituya** al anterior con un `upsert`: solo vale el último (HU-09 CA-5).
  - Usar el enlace borra la fila: es de un solo uso (CA-4).
- Token aleatorio de 32 bytes en la dirección `${APP_ORIGIN}/reset-password?token=…`. Solo se guarda su hash SHA-256.
- `POST /api/auth/password/forgot` `{ email }` (público):
  - valida el formato. Con un formato no válido responde 400 `VALIDATION`, que no revela nada;
  - responde **202 siempre** con un formato válido;
  - el trabajo de verdad (buscar la cuenta, guardar el token y enviar el correo) se lanza **después de responder**, para que el tiempo de respuesta sea igual exista o no la cuenta (CA-3). Si falla, se registra en el log y el usuario no lo nota. Puede pedir otro enlace.
- `GET /api/auth/password/reset/:token` (público): 204 si el enlace es válido · 410 `RESET_LINK_INVALID` si está caducado, usado o no existe, sin distinguir el motivo. La pantalla lo consulta antes de mostrar el formulario.
- `POST /api/auth/password/reset` `{ token, password }` (público), en una transacción:
  1. comprueba el token; si no es válido, 410 `RESET_LINK_INVALID`;
  2. valida la contraseña con la regla de 8 a 64 de E1-a. Si no es válida, 400 `VALIDATION` y el token **sigue sirviendo**;
  3. guarda el nuevo hash, borra el token, **borra todas las sesiones** del usuario (CA-7) y borra su fila de `LoginThrottle` (HU-05 CA-4);
  4. no toca `googleLinkedAt`: si la cuenta ya había entrado con Google, la nueva contraseña no se anula al volver a hacerlo (HU-07 CA-7, HU-09 CA-9).
- Tras el cambio, la interfaz lleva a `/login?notice=password-changed`. El aviso es inofensivo si alguien fabrica la dirección, así que basta con un parámetro. `[SUPUESTO]` No se inicia sesión automáticamente: HU-09 solo pide poder entrar con la contraseña nueva, y obligar a escribirla la confirma.

### 3. Mi cuenta y el nombre visible
- `GET /api/account` → `{ email, username, displayName, hasPassword }`. `hasPassword` sirve para decidir cómo volver a identificarse para la baja.
- `PATCH /api/account` `{ displayName }` → 200 `{ user }` · 400 `VALIDATION`. Solo se acepta `displayName`. Cualquier otro campo, `username` incluido, se rechaza con 400 (HU-77 CA-3).
- Se reutiliza la validación del nombre visible de E1-a.
- Pantalla `/account` dentro de `(app)`, con un enlace desde la cabecera:
  - el email y el nombre de usuario se muestran como texto, no como campos;
  - el nombre visible tiene «Editar» y, al editar, un campo con «Guardar» y «Cancelar»;
  - tras guardar, `router.refresh()` actualiza la cabecera.

### 4. Nueva identificación para la baja
- `Session` gana `reauthenticatedAt DateTime?`. Una baja solo se acepta si `now - reauthenticatedAt < 5 min` **en esa misma sesión**.
- **Con contraseña**: `POST /api/account/reauthenticate` `{ password }` → 204 · 401 `INVALID_PASSWORD` · 429 `LOGIN_LOCKED`.
  - Usa el mismo recuento de intentos fallidos que el inicio de sesión, por email, para que no sirva para adivinar contraseñas por otra vía.
  - Solo se acepta si la cuenta tiene contraseña. Si no la tiene, responde 409 `NO_PASSWORD`.
- **Sin contraseña**: se reutiliza el flujo de E1-b con `from=reauth`:
  - `GET /api/auth/google/start?from=reauth&next=/account?delete=1` exige sesión;
  - en la vuelta, si el email verificado coincide con el de la sesión, fija `reauthenticatedAt` y redirige a `next`. **No se aplica la vinculación ni se crea otra sesión**;
  - si no coincide → `/account?delete=1&google=mismatch`. Si se cancela o falla → `google=cancelled|unavailable`, con los mismos avisos de E1-b;
  - la cookie firmada `scubalog_oauth` guarda también el identificador de la sesión que empezó el flujo, y la vuelta comprueba que sea la misma.
- **Alternativa descartada:** pedir de nuevo los datos de acceso en la propia petición de baja. Mezcla dos pasos y no funciona con Google, que necesita navegar.

### 5. Diálogo de baja
- En `/account`, «Darme de baja» abre un diálogo accesible con tres pasos:
  1. **Aviso**: qué se borra, que no se puede deshacer y lo enviado por WhatsApp o Facebook (HU-12 CA-3). Botones «Cancelar» y «Continuar».
  2. **Identificación**: un campo de contraseña si `hasPassword`. Si no, un botón «Continuar con Google» que navega al flujo de §4. Al volver, `?delete=1` reabre el diálogo directamente en el paso 3.
  3. **Confirmación final**: un botón destructivo «Borrar mi cuenta».
- Tras el borrado: `/login?notice=account-deleted`.
- Con un error 5xx, el diálogo muestra el aviso y deja reintentar sin repetir la identificación mientras no hayan pasado los 5 minutos (CA-13).

### 6. Borrado
- `DELETE /api/account` → 204 y borra la cookie · 403 `REAUTH_REQUIRED` · 500 si falla.
- Se ejecuta en una **transacción**: borra el `User`, y las relaciones con `onDelete: Cascade` se llevan las sesiones y el enlace de recuperación. Los registros de Google a medias no están ligados al usuario y caducan solos.
- `LoginThrottle` está indexada por email y no por usuario: se borra también su fila, porque contiene el email (RGPD).
- **Extensión para las épicas siguientes**: un `AccountDeletionService` recibe *participantes* registrados por otros módulos (`registerParticipant({ deleteInTransaction(tx, userId), afterCommit?(userId) })`).
  - E2 registrará uno que borra en la transacción las filas de inmersiones e imágenes y, en `afterCommit`, los ficheros del disco. Un fallo al borrar ficheros se registra para reintentarlo, pero no revive la cuenta;
  - E5 y E6 harán lo mismo con sus datos.
  - En este cambio no hay participantes. El servicio se prueba con uno falso.
- Como no hay administradores ni bloqueo, CA-11 y la restricción de RF-8 se añadirán en E7. El servicio no hace ninguna excepción por rol.

### 7. Accesos a la recuperación en las pantallas existentes
- `/login`: enlace «¿Has olvidado tu contraseña o no tienes una?» a `/forgot-password`.
- `/register`, con `EMAIL_TAKEN`: el aviso ofrece iniciar sesión y recuperar la contraseña.
- `/login`, con `LOGIN_LOCKED`: el aviso enlaza a `/forgot-password`.
- Avisos de Google (`unavailable` en `/login`, contraseña anulada en `(app)`) y mensaje de `INVALID_CREDENTIALS`: el texto «crear una contraseña» pasa a ser un enlace a `/forgot-password`.
- `/forgot-password` y `/reset-password` van en `(auth)`: se ven sin sesión y, con sesión, también se pueden usar, porque crear una contraseña desde dentro es legítimo. El email se rellena con el de `?email=` si viene del inicio de sesión.

### 8. Configuración
| Variable | Notas |
|---|---|
| `MAIL_TRANSPORT` | `log` o `smtp`. Por defecto `log`. Obligatoriamente `smtp` en producción |
| `SMTP_HOST`, `SMTP_PORT` | Por defecto `smtp.gmail.com` y `587` |
| `SMTP_USER` | La cuenta de Gmail. Obligatoria con `smtp` |
| `SMTP_PASSWORD` | La contraseña de aplicación de esa cuenta. **Secreto**. Obligatoria con `smtp` |
| `MAIL_FROM` | Remitente. Con `smtp`, la misma cuenta de Gmail |
| `MAIL_OUTBOX_FILE` | Solo para pruebas. Rechazada en producción |

Van en `env.ts` y sus nombres en `.env.example`, sin valores reales. Los errores de configuración nombran la variable sin mostrar su valor, como ya hace `env.ts`.
- Las constantes de producto (1 hora, 5 minutos) son constantes del código.

### 9. Pruebas
- **Jest (unidad)**: plantillas en inglés con el enlace, `LogMailer` y el fichero, `SmtpMailer` con el transporte de flujo de `nodemailer` (`streamTransport`), que genera el mensaje sin enviarlo, para comprobar el remitente, el destinatario, el asunto y las dos versiones; `env.ts` con las variables de correo en desarrollo y en producción, el `upsert` del token, la caducidad con un reloj inyectado, la ventana de 5 minutos de la nueva identificación y el `AccountDeletionService` con un participante falso que falla, para comprobar que se deshace todo.
- **Jest (e2e)** con un `Mailer` en memoria sustituido en el módulo de pruebas:
  - `forgot` con un email con cuenta, sin cuenta y de una cuenta sin contraseña;
  - `reset` correcto, caducado (moviendo `expiresAt`), usado, sustituido, alterado y con una contraseña no válida que conserva el token;
  - sesiones cerradas y espera anulada tras el cambio;
  - `PATCH /account` con cada regla y con `username`;
  - la nueva identificación con contraseña correcta, equivocada (que cuenta como intento), caducada y desde otra sesión;
  - la vuelta de Google en modo `reauth` con el email correcto y con otro, usando el servidor falso de E1-b;
  - la baja sin identificarse, la baja correcta con dos sesiones, volver a registrarse con el mismo email y el mismo nombre de usuario, y el fallo simulado sin borrado parcial.
- **Vitest**: `/forgot-password`, `/reset-password` (enlace no válido, longitud, mostrar la contraseña), `/account` (editar, cancelar, errores, nombre de usuario sin edición) y los pasos del diálogo de baja.
- **Playwright y axe**:
  - recuperación completa leyendo el enlace de `MAIL_OUTBOX_FILE`;
  - creación de una contraseña en una cuenta de Google;
  - cambio del nombre visible;
  - baja con contraseña y con Google (servidor falso), y nuevo registro con el mismo email;
  - en todos los motores y tamaños. axe en las pantallas nuevas y en cada paso del diálogo.

## Risks / Trade-offs

- [El SMTP de Gmail gratuito limita el envío a unos 500 destinatarios al día y está pensado para uso personal] → de sobra para el MVP. Si se supera o Google bloquea el envío, cambiar de proveedor es solo cambiar las variables `SMTP_*`, o añadir otra implementación de `Mailer`.
- [Que los correos lleguen a la carpeta de spam] → enviar desde la propia cuenta de Gmail, con su SPF y DKIM, reduce el riesgo. Se comprueba a mano antes de la demo.
- [Que la contraseña de aplicación se filtre] → solo en `.env`, que no se versiona. Se puede revocar desde la cuenta de Google sin cambiar la contraseña principal.
- [El envío real no se prueba de forma automática] → las pruebas cubren el mensaje generado con `streamTransport`, y la tarea manual comprueba un envío real por Gmail.
- [El envío después de responder puede fallar sin que el usuario lo sepa] → se registra en el log, y el usuario puede volver a pedir el enlace. Es el precio de no revelar qué emails existen.
- [El enlace de recuperación queda en el log del backend en desarrollo] → solo con `LogMailer`, que no se puede usar en producción.
- [Que una épica posterior olvide registrar su participante en la baja] → la especificación `account-deletion` lo exige, y cada cambio que añada datos de usuario debe incluir una prueba de baja que compruebe que desaparecen.
- [Que la nueva identificación con Google en una sesión se reutilice en otra] → `reauthenticatedAt` está en la sesión, y la cookie del flujo comprueba que vuelve la misma sesión que lo empezó.

## Migration Plan

- Migración de Prisma `add-account-management`: crea `PasswordResetToken` y añade `Session.reauthenticatedAt`. No toca datos existentes.
- En desarrollo no hace falta nada: el correo va al log por defecto. Para enviar de verdad, hay que activar la verificación en dos pasos en la cuenta de Gmail, crear una contraseña de aplicación y rellenar `MAIL_TRANSPORT=smtp`, `SMTP_USER`, `SMTP_PASSWORD` y `MAIL_FROM` en `.env`. Se documenta en `AGENTS.md`.
- Vuelta atrás: revertir la migración no pierde datos de cuentas, solo enlaces pendientes.
