# Design

## Context

- **E1**:
  - `POST /api/auth/register` crea la cuenta. Un segundo envío con el mismo email da `EMAIL_TAKEN` por la restricción única;
  - el flujo de Google crea la cuenta directamente o al completar el registro a medias (`PendingGoogleSignup`), y en una cuenta existente solo inicia sesión;
  - la cookie firmada `scubalog_oauth` (con `COOKIE_SECRET`) acompaña al flujo de Google;
  - el interceptor de `Origin` en las peticiones que no son `GET`.
- **E2-a**: `POST /api/dives` con `Idempotency-Key`. Un reintento con la misma clave devuelve 200 sin crear nada.
- **E6**:
  - `POST /api/dives/:id/share` comprueba `canShare` y es el punto previsto para contar;
  - la vista previa tiene los botones «Crear cuenta» e «Iniciar sesión» con `next=/dives/{id}`;
  - `DiveUnavailable` tiene sus propios botones.
- **E7**: la regla de visibilidad con las ocultas y los bloqueados. El script `admin:set-role` sirve de modelo para las herramientas del equipo.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- **Anónimo por construcción**: guardar solo contadores agregados, de forma que no haya nada personal que borrar con una baja (RF-60, RGPD).
- Contar **después** de que la acción se haya confirmado y sin poder hacerla fallar.
- Que «una vez» lo garantice la propia acción (restricciones únicas e idempotencia), no el contador.

**Non-Goals:**
- Guardar un registro de eventos sueltos, embudos por persona o atribuir un registro a una inmersión.
- Exactitud absoluta ante una caída del servidor justo después de confirmar: se acepta perder algún evento (ver los riesgos).

## Decisions

### 1. Modelo: contadores semanales
```prisma
enum Metric {
  SIGNUP_EMAIL
  SIGNUP_GOOGLE
  DIVE_CREATED_PUBLIC
  DIVE_CREATED_PRIVATE
  SHARE_WHATSAPP
  SHARE_FACEBOOK
  PREVIEW_SIGNUP_STARTED
  PREVIEW_SIGNUP_COMPLETED
}

model WeeklyMetric {
  weekStart DateTime @db.Date   // lunes de la semana, en UTC
  metric    Metric
  count     Int      @default(0)
  @@id([weekStart, metric])
}
```
- **Sin claves foráneas** ni identificadores de usuarios o inmersiones. Las bajas y las eliminaciones no tocan esta tabla, así que los totales se mantienen solos (HU-76 CA-9 y CA-11, HU-73 CA-7 y CA-9).
- **Alternativa descartada:** una tabla de eventos sueltos con su fecha. Permitiría más análisis, pero cada fila podría relacionarse con una persona por la hora, y el PRD no lo necesita.

### 2. `MetricsService`
- `increment(metric)` hace un único `INSERT … ON CONFLICT ("weekStart", metric) DO UPDATE SET count = count + 1`, con `weekStart = date_trunc('week', now() AT TIME ZONE 'UTC')::date`. En PostgreSQL, `date_trunc('week')` empieza en lunes (HU-76 CA-5). La hora la pone la base de datos, no el cliente.
- **No estorba** (HU-72 CA-9, HU-73 CA-10, HU-74 CA-8, HU-75 CA-10):
  - se llama **después de confirmar** la transacción de la acción, nunca dentro, así que un fallo del contador no puede deshacerla;
  - no se espera su resultado: se lanza sin `await` en la respuesta, con un `catch` que solo escribe un aviso en el log;
  - una prueba fuerza el fallo y comprueba que la respuesta es la misma.
- Es el **único** sitio que escribe `WeeklyMetric`. Una prueba estática lo comprueba.

### 3. Dónde se cuenta
| Evento | Punto | Por qué cuenta una sola vez |
|---|---|---|
| `SIGNUP_EMAIL` | `POST /api/auth/register`, tras crear la cuenta | El segundo envío da `EMAIL_TAKEN` y no cuenta (HU-72 CA-8) |
| `SIGNUP_GOOGLE` | `GoogleSignupService.createAccount`, que crea la cuenta directamente o al completar el registro a medias | Vincular o entrar en una cuenta existente no pasa por aquí (HU-72 CA-4 a CA-6) |
| `DIVE_CREATED_PUBLIC` / `_PRIVATE` | `POST /api/dives`, solo con 201 | El reintento con la misma `Idempotency-Key` da 200 y no cuenta (HU-73 CA-6). La visibilidad es la de la creación (CA-3) |
| `SHARE_WHATSAPP` / `_FACEBOOK` | `POST /api/dives/:id/share`, tras pasar `canShare` | Cada pulsación permitida es una petición. 409 y 404 no cuentan (HU-74 CA-4 y CA-5) |
| `PREVIEW_SIGNUP_STARTED` | `POST /api/public/preview-signup` (§4) | Cookie de visita |
| `PREVIEW_SIGNUP_COMPLETED` | Junto a `SIGNUP_EMAIL` o `SIGNUP_GOOGLE`, si llega la cookie de visita válida | Se borra la cookie al contarlo |

- No se mira el rol: las acciones de un administrador cuentan igual (HU-76 CA-12).
- Abrir un enlace, iniciar sesión, editar, cambiar la visibilidad, ocultar y eliminar no llaman a `increment` (HU-72 CA-5, HU-73 CA-4, HU-74 CA-6).

### 4. Registros desde una vista previa
- **«Crear cuenta» en la vista previa** (`SharedDivePreview`, de E6) pasa a ser un formulario `POST /api/public/preview-signup` con `diveId`. Funciona sin JavaScript y el navegador envía el `Origin`, que exige el interceptor de E1.
- **El servidor**:
  1. comprueba que la inmersión existe y `isPubliclyAvailable`. Si no, no cuenta (cubre la carrera con «no disponible», HU-75 CA-8);
  2. si no hay sesión y no llega una cookie de visita válida, cuenta `PREVIEW_SIGNUP_STARTED` y escribe la cookie `scubalog_preview_signup`: firmada con `COOKIE_SECRET`, `HttpOnly`, `SameSite=Lax`, **sin `Max-Age`** (dura la visita, es decir, la sesión del navegador) y con la fecha de emisión dentro, para caducar a las 24 h aunque el navegador restaure la sesión. Solo contiene la fecha y una marca aleatoria, nada de la persona ni de la inmersión;
  3. con una cookie válida ya presente, no vuelve a contar (HU-75 CA-4);
  4. siempre responde 303 a `/register?next=/dives/{id}`.
- **«Iniciar sesión»** sigue siendo un enlace normal y no cuenta (CA-3). Los botones de `DiveUnavailable` tampoco (CA-8). Con sesión no se ve la vista previa (CA-7).
- **Completado**: al crear una cuenta con email o con Google, si la petición trae una cookie `scubalog_preview_signup` válida, se cuenta además `PREVIEW_SIGNUP_COMPLETED` y se borra la cookie (HU-75 CA-9).
  - En el flujo de Google, la vuelta llega al mismo origen (`/api/auth/google/callback`) con la cookie `SameSite=Lax`, porque es una navegación de nivel superior. El registro a medias de Google también la recibe.
  - Si resulta que ya tenía cuenta, no se crea ninguna y no cuenta. La cookie se borra al iniciar sesión, para que un registro posterior en la misma visita no se atribuya a la vista previa (HU-75 CA-11).
  - En otra visita, la cookie ya no está, así que no cuenta (CA-12).

### 5. Consulta de los totales
- **Script** `pnpm --filter backend metrics:weekly [--format table|csv]`:
  - lo ejecuta el equipo con acceso a la base de datos;
  - no hay ninguna ruta en la API ni ninguna pantalla, ni siquiera para un administrador (HU-76 CA-3 y CA-4). Una prueba recorre las rutas registradas en NestJS y comprueba que ninguna lee `WeeklyMetric`.
- **Consulta**: `generate_series` desde el lunes de la primera semana con datos hasta el lunes de la semana actual en UTC, con un `LEFT JOIN` a `WeeklyMetric`, y las métricas en columnas con `COALESCE(…, 0)` (CA-6 y CA-8).
- **Columnas**:

| Columna | Contenido |
|---|---|
| `week` | Fecha del lunes, ISO |
| `status` | `complete` o `in-progress` (CA-7) |
| `signups_email`, `signups_google` | Registros por método |
| `dives_public`, `dives_private` | Inmersiones creadas |
| `dives_public_pct` | Porcentaje de públicas, con un decimal, o vacío si no hay inmersiones (HU-73 CA-8) |
| `shares_whatsapp`, `shares_facebook` | Pulsaciones de compartir |
| `preview_signups_started`, `preview_signups_completed` | Registros desde una vista previa |

- Sin datos, muestra «Sin actividad todavía».

### 6. Sin analítica de terceros
- No se añade ninguna librería ni ningún script de analítica. Todo se cuenta en el backend propio.
- Una prueba de Playwright registra las peticiones del navegador durante un recorrido (registro, nueva inmersión y compartir sin seguir la ventana) y falla si alguna va a un dominio fuera de una lista permitida: el propio origen, los dominios de `NEXT_PUBLIC_MAP_STYLE_URL` (OpenFreeMap, que sirve también las fuentes y los iconos del mapa) y de `NEXT_PUBLIC_GEOCODER_URL` (Photon), y el servidor OAuth falso (HU-76 CA-10).

### 7. Pruebas
- **Jest (unidad)**:
  - `MetricsService` con un reloj de base de datos simulado (domingo 23:30 UTC frente a lunes 00:30 UTC);
  - que un fallo de Prisma no se propaga;
  - la firma, la verificación y la caducidad de 24 h de la cookie de visita;
  - la consulta del informe con semanas vacías, el porcentaje y la semana en curso;
  - la prueba estática de un único escritor de `WeeklyMetric`.
- **Jest (e2e)**:
  - **registros**: registro con email, doble envío (un solo recuento), registro con Google directo y con registro a medias, registro a medias abandonado, vincular Google a una cuenta de email, iniciar sesión, y volver a registrarse tras una baja;
  - **inmersiones**: creación pública y privada, reintento con la misma clave, edición, cambio de visibilidad, ocultación y eliminación sin cambios;
  - **compartir**: dos pulsaciones por WhatsApp y una por Facebook, y 409 sin recuento;
  - **vista previa**:
    - iniciado una vez con dos envíos;
    - sin recuento con sesión o con una inmersión no disponible;
    - completado con email y con Google;
    - Google con cuenta existente (iniciado sí, completado no);
    - cookie caducada (sin completado);
  - **contar no estorba**: con `MetricsService` forzado a fallar, el registro, la creación y compartir responden igual;
  - **las bajas no restan**: los totales antes y después de una baja con eliminaciones son iguales;
  - **sin datos personales**: las columnas de `WeeklyMetric` son exactamente `weekStart`, `metric` y `count`;
  - **sin rutas**: ninguna ruta lee `WeeklyMetric`.
- **Vitest**: «Crear cuenta» de la vista previa es un formulario `POST` con `diveId`, e «Iniciar sesión» sigue siendo un enlace.
- **Playwright**:
  - el registro desde una vista previa, sin JavaScript y con él, llega a la ficha;
  - la prueba de dominios externos del §6;
  - en todos los motores. axe en la vista previa con el formulario.
- **A mano**: ejecutar `metrics:weekly` en formato tabla y CSV tras un recorrido completo y comprobar las cifras.

## Risks / Trade-offs

- [Contar fuera de la transacción puede perder un evento si el servidor cae justo después de confirmar] → son métricas descriptivas, sin objetivo (PRD §9.2). Se prefiere no poner nunca en riesgo la acción.
- [Cualquiera puede enviar `POST /api/public/preview-signup` desde fuera para inflar los iniciados] → exige un `Origin` válido y la cookie limita el recuento a uno por visita. Un script decidido podría inflarlo, lo cual es aceptable para métricas de referencia de un proyecto académico.
- [Un contador por semana y evento recibe muchas escrituras en la misma fila] → con los volúmenes del MVP no hay contención apreciable.
- [Una visita del navegador no es una unidad exacta] → la cookie sin `Max-Age` sigue a la sesión del navegador, y las 24 h acotan los navegadores que la restauran.

## Migration Plan

- Migración `add-usage-metrics`: crea `Metric` y `WeeklyMetric`. No toca datos.
- Los recuentos empiezan al desplegar el cambio. Las semanas anteriores no aparecen en el informe porque no tienen datos.
- Vuelta atrás: revertir la migración elimina los totales. Las acciones no dependen de ellos.
