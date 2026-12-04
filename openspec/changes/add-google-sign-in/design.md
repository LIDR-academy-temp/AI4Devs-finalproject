# Design

## Context

- Parte de lo que deja `add-email-auth`:
  - una sesión opaca guardada en la base de datos, en la cookie `scubalog_session`;
  - `/api/*` reenviado por `frontend/src/proxy.ts`, para que todo sea del mismo origen;
  - un `SessionGuard` global con `@Public()`, y un interceptor que exige `Origin` en las peticiones que no son `GET`;
  - las reglas de nombres en `backend/src/auth/`, el destino `next` validado y los grupos de rutas `(auth)` y `(app)`.
- El stack fija Passport para Google.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/google-sign-in/spec.md`.

## Goals / Non-Goals

**Goals:**
- Un flujo OAuth seguro (`state` y PKCE) **sin sesiones de Express**, que el proyecto no usa.
- Que la regla «un email, una cuenta» y la anulación de la primera vez sean atómicas.
- Que todo se pueda probar sin Google real.

**Non-Goals:**
- Guardar datos de Google más allá del email y del nombre sugerido. No se guardan foto, tokens de acceso ni tokens de refresco.
- Usar las API de Google después de la entrada: solo se pide `openid email profile`.

## Decisions

### 1. Passport con un almacén de `state` propio en una cookie firmada
- Se usa `passport-google-oauth20` a través de `@nestjs/passport`, con `pkce: true`, `state: true` y un **`store` propio**: el `state`, el verificador PKCE, el `next` validado y la pantalla de origen (`login` o `register`) se guardan en la cookie `scubalog_oauth`. Es una cookie firmada con `COOKIE_SECRET` mediante `cookie-parser`, `HttpOnly`, `SameSite=Lax` (hace falta para que llegue en la vuelta desde Google, que es una navegación `GET` entre sitios) y con una validez de 10 minutos. En la vuelta se comprueba y se borra.
- `prompt=select_account` en cada inicio del flujo (HU-06 CA-6).
- **Alternativas descartadas:** `express-session` solo para el `state`, que añade una pieza y una tabla para guardar un dato de 10 minutos; y `openid-client` en lugar de Passport, que contradice el stack fijado.

### 2. Rutas
Todas son públicas, van bajo `/api/auth/google` y el navegador llega a ellas a través del reenvío de la interfaz.

| Ruta | Qué hace |
|---|---|
| `GET /start?from=login\|register&next=…` | Prepara la cookie `scubalog_oauth` y redirige a Google |
| `GET /callback` | Vuelta desde Google. Decide y redirige (ver §3) |
| `GET /pending` | Datos del registro a medias: `{ email, suggestedDisplayName }` · 404 si no hay o ha caducado |
| `POST /complete` | Termina el registro: 201 `{ user }` y la cookie de sesión · 400 `VALIDATION` · 409 `USERNAME_TAKEN` · 410 `PENDING_EXPIRED` |

- `GOOGLE_CALLBACK_URL` apunta a la **interfaz** (`http://localhost:3000/api/auth/google/callback` en local). Así, las cookies que pone la vuelta son del origen de la interfaz. La dirección que hay que registrar en Google Cloud es la del puerto 3000, no la del backend.
- Las redirecciones del backend son direcciones absolutas sobre `APP_ORIGIN`.

### 3. Decisión en la vuelta
1. Con `error=access_denied` u otro error de Google → `/<from>?google=cancelled` (HU-02 CA-4, HU-06 CA-3).
2. Si la cookie `scubalog_oauth` falta, la firma no es válida, el `state` no coincide o falla el canje del código o la lectura del perfil → `/<from>?google=unavailable`, que incluye el caso de Google sin respuesta.
3. Si el email no está verificado (`email_verified` distinto de `true`) → `/<from>?google=unverified`.
4. Se normaliza el email igual que en E1-a y se busca la cuenta **solo por email**:
   - **Existe** → vinculación (§4), sesión nueva y redirección a `next` o a `/`.
   - **No existe** → registro a medias (§5) y redirección a `/register/google?next=…`.

### 4. Vinculación y anulación de la primera vez
- `User` pasa a tener `passwordHash String?` y `googleLinkedAt DateTime?`.
- En una transacción:
  - si `googleLinkedAt` es nulo, se fija a ahora. Si además había contraseña, se pone `passwordHash = null` y se **borran todas las sesiones** de la cuenta. La sesión nueva se crea después, así que solo se cierran las demás;
  - si `googleLinkedAt` ya tenía valor, no se toca nada (HU-07 CA-7).
- No se guarda el identificador de Google (`sub`). La cuenta se identifica por el email verificado, como dice RF-3. Así no hay conflictos si alguien cambia de cuenta de Google con el mismo email, y no hay dos claves de identidad que puedan contradecirse.
- **Alternativa descartada:** guardar `googleId` como clave. Con ella, una cuenta de Google cuyo email cambia seguiría entrando en la cuenta antigua, en contra de «un email, una cuenta», y habría que resolver casos de dos identificadores para el mismo email.
- **Aviso de contraseña anulada**: cuando se anula, la respuesta pone la cookie de un solo uso `scubalog_notice=password-revoked`, `HttpOnly` y de 1 minuto. El layout de `(app)` la lee, muestra el aviso y la borra. Se usa una cookie y no un parámetro en la dirección para que nadie pueda fabricar un enlace que muestre un aviso falso.
- El login con email de E1-a: si `passwordHash` es nulo, se trata como contraseña incorrecta, con verificación contra el hash de relleno y recuento de intentos.

### 5. Registro a medias
- Una tabla `PendingGoogleSignup` con `id`, `tokenHash @unique`, `email`, `suggestedDisplayName`, `expiresAt` (30 minutos) y `createdAt`.
- La cookie `scubalog_google_signup` (token opaco, `HttpOnly`, `SameSite=Lax`, 30 minutos) la identifica. Un nuevo intento con Google sustituye al anterior del mismo navegador.
- `POST /complete`:
  - valida con las mismas funciones que el registro con email (nombre de usuario, nombre visible y aceptación) y crea el `User` con `passwordHash = null` y `googleLinkedAt = now`;
  - borra el registro a medias y la cookie, y crea la sesión;
  - si el email se registró entretanto, aplica la vinculación (§4) a esa cuenta en lugar de crear otra;
  - con un nombre de usuario ocupado, el registro a medias se conserva para reintentarlo (HU-03 CA-6).
- Los registros caducados se borran cuando se crea o se completa otro. No hace falta una tarea periódica.

### 6. Configuración
| Variable | Notas |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Secretos. Opcionales en desarrollo: si faltan, el arranque avisa en el registro y `/start` redirige con `google=unavailable`. Obligatorios con `NODE_ENV=production` |
| `GOOGLE_CALLBACK_URL` | Por defecto `http://localhost:3000/api/auth/google/callback` |
| `COOKIE_SECRET` | Secreto obligatorio, de al menos 32 caracteres. Firma `scubalog_oauth` |
| `GOOGLE_AUTH_URL`, `GOOGLE_TOKEN_URL`, `GOOGLE_USERINFO_URL` | Solo para las pruebas: apuntan al servidor falso. `env.ts` las **rechaza** con `NODE_ENV=production` |

Los nombres van en `.env.example`, sin valores reales.

### 7. Interfaz
- **Botón «Continuar con Google»** en `/login` y `/register`: es un enlace a `/api/auth/google/start?from=…&next=…`, no una llamada `fetch`, porque el flujo necesita navegar. Sigue las pautas de marca de Google: el logotipo oficial y un contraste accesible.
- **`/register/google`**, en `(auth)`:
  - en el servidor pide `/pending`. Sin registro a medias, redirige a `/register?google=expired`;
  - el formulario reutiliza los campos de nombre de usuario y nombre visible, la casilla y el diálogo de la información sobre los datos del registro con email, y muestra el email sin dejar cambiarlo.
- **Avisos** en `/login` y `/register` según `google=cancelled|unavailable|unverified|expired`, accesibles con `role="status"` o `role="alert"`, y con la salida por email que pide cada criterio. El aviso de `unavailable` en `/login` recuerda que, si no se tiene contraseña, se puede crear una por email.
- **Mensaje de `INVALID_CREDENTIALS`** ampliado con el recordatorio de Google (HU-05 CA-8).
- Textos nuevos en `es.json` y `en.json`, en un grupo `google`.

### 8. Pruebas
- **Servidor OAuth falso** (`backend/test/support/fake-google/`), un servidor HTTP mínimo:
  - `/authorize` muestra una página con un formulario (email, nombre, verificado o no) y los botones «Aceptar» y «Cancelar»;
  - `/token` y `/userinfo` responden según lo elegido;
  - un parámetro permite simular que Google no responde.
- Jest e2e lo arranca en un puerto libre. Playwright lo arranca en el 3102 como otro `webServer`.
- **Jest (unidad)**: el almacén de `state` (firma, caducidad, `state` distinto), la decisión de la vuelta y la vinculación con y sin contraseña y con y sin `googleLinkedAt`, con un reloj inyectado.
- **Jest (e2e)**:
  - el flujo completo con el servidor falso: alta nueva, cuenta existente, primera vinculación con otra sesión que se cierra, segunda vinculación sin cambios;
  - email con mayúsculas, email sin verificar, cancelación, Google caído y vuelta sin cookie o con un `state` alterado;
  - un registro a medias caducado o con el nombre de usuario ocupado, y el email registrado entretanto;
  - el login con email en una cuenta sin contraseña.
- **Vitest**: `/register/google` (nombre sugerido, email bloqueado, errores y conservación de lo escrito), los avisos de cada `google=…` y el mensaje ampliado.
- **Playwright y axe**: registro con Google, entrada con Google en una cuenta existente, aviso de contraseña anulada y cancelación, en todos los motores y tamaños. axe en `/register/google` y en las pantallas con los avisos.

## Risks / Trade-offs

- [Identificar solo por email depende de que Google verifique el email] → se exige `email_verified === true`. Es la garantía que da Google para las cuentas de Gmail y las de Workspace.
- [Que el reenvío de `proxy.ts` no transmita bien las cabeceras `Set-Cookie` o `Location` de la vuelta] → cubierto por las pruebas de Playwright del flujo completo a través de la interfaz.
- [Mientras la app de Google esté en modo de pruebas, solo pueden entrar los usuarios de prueba] → suficiente para el desarrollo y la demo. Publicarla con estos permisos básicos normalmente no requiere revisión.
- [Que aparezca el aviso de «crear otra contraseña por email» antes de que exista E1-c] → el aviso es correcto, pero el enlace llegará con E1-c. Conviene implementar E1-c poco después.
- [Las URL de Google configurables podrían apuntar a un servidor malicioso] → solo se aceptan fuera de producción, y `env.ts` falla al arrancar si se definen con `NODE_ENV=production`.

## Migration Plan

- Migración de Prisma (`add-google-sign-in`): `passwordHash` pasa a ser opcional, se añade `googleLinkedAt` y se crea `PendingGoogleSignup`. No pierde datos: las cuentas existentes conservan su contraseña y quedan con `googleLinkedAt` nulo.
- Antes de usarlo en local: crear el cliente OAuth en Google Cloud con la dirección de vuelta del puerto 3000 y rellenar las variables en `.env`. Se documenta en `AGENTS.md`.
- Vuelta atrás: revertir la migración solo es posible si no hay cuentas sin contraseña. En local basta con `prisma migrate reset`.
