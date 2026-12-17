## Índice

0. [Ficha del proyecto](#0-ficha-del-proyecto)
1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

Raúl Mena

### **0.2. Nombre del proyecto:**

AgendaYa

### **0.3. Descripción breve del proyecto:**

AgendaYa es un sistema de reserva de citas para negocios que atienden por turnos (peluquerías, consultorios, talleres, spas, etc.), similar a Calendly pero enfocado en el caso de uso "negocio con servicios y horario propio". El dueño del negocio configura sus servicios y su disponibilidad horaria; el cliente reserva una cita en uno de los horarios libres sin necesidad de crear cuenta; y 24 horas antes de la cita el sistema envía automáticamente un mensaje de WhatsApp de confirmación/recordatorio.

### **0.4. URL del proyecto:**

**https://agendaya-delta.vercel.app** — desplegado en Vercel (Next.js) + Neon (Postgres gestionado), desde la rama `final-project-rm`. Base de datos sembrada con el negocio demo (ver credenciales en § 1.4). El job de recordatorios de WhatsApp corre vía Vercel Cron (una vez al día en el plan Hobby — ver § 2.4), pero necesita credenciales propias de Twilio Sandbox para enviar de verdad (no configuradas en este despliegue de evidencia, ver § 1.4 "Probar el recordatorio de WhatsApp").

### 0.5. URL o archivo comprimido del repositorio

https://github.com/raul-mena/AI4Devs-finalproject

---

## 1. Descripción general del producto

### **1.1. Objetivo:**

Negocios pequeños y medianos que trabajan por cita (peluquerías, barberías, consultorios, talleres, spas, estudios, etc.) suelen gestionar su agenda a mano, por WhatsApp o por llamadas, lo que genera doble reserva de horarios, olvidos de clientes y tiempo perdido confirmando citas una por una.

AgendaYa resuelve esto dando al dueño del negocio una agenda online donde define sus servicios y su disponibilidad, y da al cliente final un enlace público donde puede ver los huecos libres y reservar en segundos, sin llamadas ni cuenta de usuario. El sistema se encarga de enviar automáticamente un recordatorio de confirmación por WhatsApp 24 horas antes de cada cita, reduciendo las ausencias ("no-shows") y la carga operativa del negocio.

- **Para quién:** dueños/administradores de negocios de servicios por cita (lado "negocio") y las personas que reservan esos servicios (lado "cliente", sin necesidad de registro).
- **Qué introduce el usuario:** el negocio introduce sus servicios (nombre, duración, precio) y sus horarios disponibles; el cliente introduce sus datos de contacto (nombre y teléfono) y elige servicio + horario.
- **Qué le devuelve el sistema:** al negocio, una agenda con las citas confirmadas y filtradas por día; al cliente, la confirmación inmediata de su cita y, 24h antes, un mensaje de WhatsApp recordándola.

### **1.2. Características y funcionalidades principales:**

**Funcionalidades must-have (alcance de este proyecto):**

1. **Gestión de disponibilidad horaria** *(implementado — `/disponibilidad`)*: el dueño del negocio define los días y rangos horarios en que atiende (p. ej. lunes a viernes 9:00–18:00), para que el sistema calcule automáticamente los huecos reservables según la duración de cada servicio.
2. **Catálogo de servicios del negocio** *(implementado — `/servicios`)*: el dueño crea y desactiva los servicios que ofrece (nombre, duración en minutos, precio), que el cliente elige al reservar.
3. **Reserva pública de citas** *(implementado — `/[businessSlug]`)*: el cliente, sin necesidad de cuenta, consulta los horarios libres de un negocio para un servicio y una fecha, y reserva un turno indicando nombre y teléfono.
4. **Recordatorio automático por WhatsApp 24h antes** *(implementado — `jobs/send-reminders.ts` / `POST /api/jobs/send-reminders`)*: un job detecta las citas no canceladas, sin recordatorio enviado, cuya hora de inicio está a ≤24h de distancia, y envía un mensaje de WhatsApp (Twilio WhatsApp Sandbox) usando la plantilla configurable en `/configuracion`; registra `reminderSentAt` para no duplicarlo, y si el envío falla no bloquea el resto del batch (reintenta en la siguiente corrida). Verificado end-to-end salvo el envío real, que requiere credenciales de Twilio Sandbox propias (ver `.env.example`).
5. **Panel de agenda del negocio** *(implementado — `/agenda`, requiere login)*: el dueño visualiza sus citas con estado (pendiente, confirmada, cancelada) para organizar su atención.

**Funcionalidades should-have (opcionales, no forman parte del alcance operativo exigido):**

- Cancelación/reprogramación de la cita por el propio cliente desde un enlace enviado por WhatsApp.
- Reporte simple de ocupación/no-shows por negocio.

### **1.3. Diseño y experiencia de usuario:**

Identidad visual implementada en la Entrega 2: paleta violeta (`#5B3DF5`) + coral (`#FF4D6D`) + sol (`#FFC53D`) sobre blanco, tipografía Bricolage Grotesque (titulares) + Plus Jakarta Sans (resto), y un sistema de componentes compartido (`app/globals.css`: botones, inputs, badges, tablas) aplicado a las 8 pantallas de la app. La reserva pública usa un indicador de pasos (Servicio → Fecha → Hora → Datos) porque es un flujo realmente secuencial; el panel del negocio usa pastillas de navegación y badges de estado. Responsive verificado en mobile y desktop (tablas con scroll horizontal en vez de romperse, nav con scroll en vez de envolver). Favicon (`app/icon.svg`) e imagen de vista previa para compartir en redes (`app/opengraph-image.tsx`, generada con `next/og`) con la misma identidad; se eliminaron los assets de ejemplo de `create-next-app` que no se usaban en ninguna página.

> Pendiente para la Entrega Final: capturas de pantalla y/o un video de 2-3 minutos mostrando el flujo completo (alta de disponibilidad y servicios por el negocio → reserva pública por el cliente → recordatorio de WhatsApp recibido → panel de agenda).

### **1.4. Instrucciones de instalación:**

> Verificadas end-to-end (unit + integración + E2E, ver § 2.6): todas las funcionalidades must-have salvo el envío real de WhatsApp, que requiere credenciales propias de Twilio Sandbox (gratis, ver abajo) — sin ellas, todo lo demás funciona igual.

```bash
# 1. Clonar el repositorio
git clone https://github.com/raul-mena/AI4Devs-finalproject.git
cd AI4Devs-finalproject

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# AUTH_SECRET y CRON_SECRET: genera cada uno con
#   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# WHATSAPP_API_SID/WHATSAPP_API_TOKEN: opcionales para probar el flujo de reserva;
# solo hacen falta para que jobs/send-reminders.ts envíe un WhatsApp real (ver
# "Probar el recordatorio de WhatsApp" más abajo).

# 4. Levantar base de datos local (Postgres) con Docker
docker-compose up -d

# 5. Migraciones y datos de prueba (seed)
npx prisma migrate dev
npx prisma db seed

# 6. Arrancar la app en modo desarrollo
npm run dev
# abrir http://localhost:3000
```

**Pasos de verificación:**

```bash
npm run validate          # lint + typecheck + unit tests (sin DB)
npm run test:integration  # contra agendaya_test (requiere docker-compose up -d)
npm run test:e2e          # Playwright, flujo completo (requiere npm run dev corriendo)
npm run build             # build de producción — varios bugs reales solo aparecieron aquí
```

O a mano en el navegador: abre `http://localhost:3000/barberia-demo`, reserva una cita; luego entra a `http://localhost:3000/login` con `demo@agendaya.test` / `Demo1234!` y verifica que esa cita aparece en `/agenda`.

**Probar el recordatorio de WhatsApp** (opcional, necesita cuenta gratuita de Twilio):
1. Crea una cuenta de prueba en [twilio.com](https://www.twilio.com) y activa el **WhatsApp Sandbox** (Messaging → Try it out → Send a WhatsApp message).
2. Desde tu propio WhatsApp, manda `join <palabra-sandbox>` al número que te indique Twilio — solo así tu número recibe mensajes del sandbox.
3. Copia el Account SID y el Auth Token de prueba al `.env`.
4. Crea una cita con tu propio teléfono para dentro de las próximas 24h, y corre `npm run job:send-reminders` — deberías recibir el mensaje de confirmación por WhatsApp.

**Datos de prueba (seed):** la seed crea un negocio demo ("Barbería AgendaYa Demo", email `demo@agendaya.test` / password `Demo1234!`), 2 servicios y disponibilidad para la semana en curso, para poder probar la reserva pública sin pasos manuales previos. Esas mismas credenciales sirven para entrar al panel del negocio en `/login`.

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

Arquitectura: **monolito modular** sobre Next.js (App Router), que sirve tanto el frontend (React/SSR) como la API (Route Handlers) desde el mismo proceso, con una base de datos relacional (PostgreSQL vía Prisma) y un job programado que dispara los recordatorios de WhatsApp a través de una API externa.

Se eligió un monolito modular (en lugar de microservicios) porque el alcance del MVP (3-5 funcionalidades) no justifica la complejidad operativa de separar servicios: un solo despliegue, un solo repositorio y un único modelo de datos son suficientes y permiten iterar más rápido durante el curso. El sacrificio principal es que el envío de WhatsApp y el cálculo de disponibilidad comparten el mismo runtime que el resto de la app; para el volumen de un MVP esto no es un problema, y si el negocio escalara, el módulo de notificaciones podría extraerse a un worker independiente sin tocar el resto.

```mermaid
flowchart LR
    subgraph Cliente["Navegador"]
        UI_Cliente["Página pública de reserva\n(Next.js / React)"]
        UI_Negocio["Panel del negocio\n(Next.js / React)"]
    end

    subgraph Servidor["Servidor Next.js (Vercel)"]
        API["API Routes\n(/api/*)"]
        Auth["Auth del negocio\n(NextAuth)"]
        Scheduler["Job programado\n(Vercel Cron, diario en Hobby)"]
    end

    DB[("PostgreSQL\n(Prisma ORM)")]
    WA["API WhatsApp\n(Twilio WhatsApp Sandbox)"]

    UI_Cliente -->|HTTPS/JSON| API
    UI_Negocio -->|HTTPS/JSON| API
    UI_Negocio --> Auth
    Auth --> DB
    API --> DB
    Scheduler -->|consulta citas en 24h| DB
    Scheduler -->|envía recordatorio| WA
    WA -->|mensaje de confirmación| Cliente
```

### **2.2. Descripción de componentes principales:**

- **Frontend (Next.js / React + TypeScript + Tailwind CSS):** dos superficies, la pública de reserva (sin login) y el panel del negocio (con login), renderizadas por el mismo proyecto Next.js.
- **API (Next.js Route Handlers):** expone los endpoints de disponibilidad, servicios, citas y autenticación; valida entradas con Zod y habla con la base de datos a través de Prisma.
- **Autenticación (Auth.js v5, antes NextAuth.js):** sesión del dueño del negocio vía Credentials provider (email + password con hash bcrypt, JWT de sesión); la reserva pública no requiere autenticación. Rutas del panel protegidas por `proxy.ts` (antes `middleware.ts`, renombrado por el propio Next.js 16).
- **Base de datos (PostgreSQL + Prisma ORM):** persistencia de negocios, servicios, disponibilidad y citas.
- **Job programado (Vercel Cron en producción, `npm run job:send-reminders` en local):** busca citas cuya hora de inicio cae dentro de la ventana de 24h y aún no tienen recordatorio enviado, y dispara el envío de WhatsApp. En producción corre una vez al día (límite del plan Hobby de Vercel, que no permite crons más frecuentes); con un plan de pago se puede subir a cada hora cambiando solo `vercel.json`, sin tocar código — la lógica de la ventana de 24h ya tolera cualquier frecuencia de corrida.
- **Integración WhatsApp (Twilio WhatsApp Business API, modo sandbox/test):** servicio externo usado solo para enviar la plantilla de confirmación/recordatorio; se usan credenciales de prueba (Account SID/Auth Token de sandbox), nunca credenciales de producción, documentadas vacías en `.env.example`.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

Estructura prevista (Next.js App Router), orientada por capas dentro de cada módulo de dominio:

```
/app
  /(public)/[businessSlug]         # página pública de reserva por negocio
  /(dashboard)/layout.tsx           # nav + sesión, envuelve todo el panel (requiere login)
  /(dashboard)/agenda               # panel de agenda del negocio
  /(dashboard)/servicios             # CRUD de servicios
  /(dashboard)/disponibilidad        # CRUD de horarios disponibles
  /(dashboard)/configuracion         # mensaje de confirmación de WhatsApp (plantilla)
  /login                            # login del negocio (Credentials provider)
  /api
    /auth/[...nextauth]             # rutas de Auth.js (login/logout/sesión)
    /businesses/[id]                # PATCH — configuración del negocio (mensaje de confirmación)
    /businesses/[id]/availability    # alta/consulta/borrado de disponibilidad (requiere sesión)
    /businesses/[id]/services       # alta/consulta/edición de servicios (requiere sesión)
    /businesses/[id]/slots          # cálculo de huecos reservables (público)
    /appointments                    # creación/consulta de citas (público)
    /jobs/send-reminders             # dispara el job de recordatorios (protegido por CRON_SECRET)
/lib
  /services                          # lógica de negocio pura (cálculo de slots, reglas de reserva)
  /security                          # rate limiting, verificación de ownership (businessId de sesión)
  /notifications/whatsapp.ts         # integración real con Twilio WhatsApp Sandbox
  /jobs/sendReminders.ts             # orquesta el envío de recordatorios (importable desde CLI o API route)
  auth.ts                            # configuración de Auth.js (Credentials + JWT)
  db.ts                              # cliente Prisma
/prisma
  schema.prisma                      # modelo de datos
  seed.ts                            # datos de prueba
proxy.ts                            # protege /agenda, /servicios, /disponibilidad, /configuracion
vercel.json                         # cron de Vercel que llama a /api/jobs/send-reminders (diario en Hobby)
/jobs
  send-reminders.ts                  # entrypoint CLI del job (npm run job:send-reminders)
/tests
  /unit                              # Vitest, sin DB — npm run test
  /integration                       # Vitest contra agendaya_test — npm run test:integration
  /e2e                               # Playwright contra la app real — npm run test:e2e
```

La separación entre `/app` (rutas y presentación), `/lib/services` (reglas de negocio testeables sin HTTP ni DB real) y `/prisma` (modelo de datos) sigue el patrón habitual de Next.js full-stack, y permite testear la lógica de cálculo de disponibilidad de forma unitaria sin levantar servidor.

### **2.4. Infraestructura y despliegue**

Desplegado para la Entrega Final (ver URL en § 0.4):

```mermaid
flowchart LR
    Dev["git push a final-project-rm"] --> CI["Vercel: build + deploy"]
    CI --> App["Next.js en Vercel (frontend + API)"]
    App --> DB["PostgreSQL gestionado (Neon)"]
    App --> Cron["Vercel Cron Jobs\n(diario en Hobby)"]
    Cron --> WA["Twilio WhatsApp API"]
```

- **Hosting app:** Vercel (proyecto `agendaya`, vinculado al repo vía GitHub; el primer deploy manual quedó como producción — `vercel deploy --prod` para redeploys explícitos).
- **Base de datos:** Neon (Postgres gestionado), provisionado como integración de Vercel Marketplace; `DATABASE_URL` queda seteada automáticamente en los 3 entornos (Production/Preview/Development).
- **Tareas programadas:** Vercel Cron Jobs invocando `/api/jobs/send-reminders` — diario en el plan Hobby (límite de la cuenta gratuita); con un plan de pago se sube a cada hora cambiando solo `schedule` en `vercel.json`.
- **Variables de entorno en Vercel:** `DATABASE_URL` (de Neon), `AUTH_SECRET` y `CRON_SECRET` (generadas al desplegar); `WHATSAPP_API_SID`/`WHATSAPP_API_TOKEN`/`WHATSAPP_FROM_NUMBER` no configuradas en este despliegue de evidencia (opcionales, ver § 1.4).
- **Entorno local:** `docker-compose` con un contenedor de PostgreSQL para desarrollo, descrito en el apartado de instalación.

### **2.5. Seguridad**

- **Contraseñas:** hash con bcrypt; nunca se almacena ni se loguea la contraseña en texto plano.
- **Sesión del negocio:** cookies de sesión firmadas vía NextAuth, `httpOnly` y `secure` en producción.
- **Validación de entrada:** todos los endpoints validan el body/query con Zod antes de tocar la base de datos (evita inyección y datos corruptos); `clientPhone` usa un patrón tipo E.164 (`^\+?[1-9]\d{6,14}$`), no solo longitud, porque ese dato alimentará el job de recordatorios de WhatsApp.
- **Acceso a datos del panel:** cada endpoint del panel del negocio (`/api/businesses/{id}/services`, `/availability`, el PATCH de configuración) pasa por `lib/security/authz.ts` (`requireOwnBusiness`), que exige sesión válida y compara `session.user.businessId` contra el `businessId` de la URL — 401 sin sesión, 403 si no coincide. Nunca se confía en el `businessId` recibido del cliente.
- **Minimización de datos leídos:** toda consulta Prisma a `Business` desde `app/**` usa `select` explícito (nunca `include`/objeto completo), para que `passwordHash` nunca viaje hacia un Server Component o una respuesta JSON, aunque hoy no se renderice.
- **Rate limiting en los endpoints públicos:** `/api/appointments` (5 req/min por IP) y `/api/businesses/{id}/slots` (30 req/min por IP), implementado en `lib/security/rateLimit.ts`. Es en memoria y por proceso — suficiente para el MVP de un único servidor; en un despliegue multi-instancia habría que moverlo a un almacén compartido (Redis/Upstash). Limitación conocida, no bloqueante para esta entrega.
- **Cabeceras HTTP básicas:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, aplicadas globalmente en `next.config.ts`.
- **Validación obligatoria antes de commitear:** hook `pre-commit` (husky) que corre `npm run validate` (lint + typecheck + tests) y bloquea el commit si algo falla.
- **Login:** rate limit por IP+email (5 intentos/5 min) y comparación contra un hash "dummy" cuando el email no existe, para que el tiempo de respuesta no delate cuentas válidas (mitiga fuerza bruta y ataques de timing).
- **`POST /api/appointments`:** revalida el horario recibido contra la disponibilidad real del negocio (no solo contra citas existentes) antes de crear la cita, y usa aislamiento `Serializable` en la transacción final para que dos reservas concurrentes del mismo hueco no puedan crearse ambas.
- **`X-Forwarded-For`:** se confía solo en el último hop (el que agrega el proxy, no el que puede fijar el propio cliente) al identificar la IP para rate limiting — limitación conocida: sin un proxy real delante (p. ej. local), ese dato lo pone el propio cliente, por eso el login también limita solo por email, sin depender de la IP.
- **Mensajes de WhatsApp como vector de abuso:** `clientPhone` nunca se verifica al reservar (es un requisito del producto: reserva sin cuenta, en segundos), así que `clientName` se restringe a solo letras/espacios/apóstrofes/guiones (no URLs ni texto arbitrario) antes de reenviarlo dentro del mensaje de recordatorio, y el job de recordatorios limita a 5 envíos/día por número de teléfono destino — mitigan el riesgo de usar el sistema como relay de phishing hacia números de terceros. Verificación del teléfono por OTP quedó fuera de alcance a propósito (rompería la promesa de reserva sin fricción).
- **Secretos:** credenciales de WhatsApp (Twilio) y cadena de conexión a la base de datos solo en variables de entorno (`.env`, no versionado); `.env.example` documenta las claves sin valores reales.
- **Datos de prueba:** las únicas credenciales versionadas son las del seed de desarrollo, explícitamente de prueba y sin acceso a producción.

### **2.6. Tests**

Suite completa (unitarios + integración + E2E) implementada para la Entrega Final:

- **Unitarios (`tests/unit/`, Vitest — `npm run test`):** 14 tests. `slots.test.ts` (7) cubre `lib/services/slots.ts` (cálculo de huecos, casos límite de cierre/solape/pasado). `reminders.test.ts` (7) cubre `lib/services/reminders.ts` (sustitución de placeholders del mensaje de WhatsApp, y `isDueForReminder` — ventana de 24h, citas canceladas, recordatorio ya enviado, cita ya iniciada). No dependen de base de datos; corren en `npm run validate` y en el hook `pre-commit` (husky).
- **Integración (`tests/integration/`, Vitest con config separada — `npm run test:integration`):** 4 tests que invocan los Route Handlers reales (`POST /api/appointments`, `GET /api/businesses/{id}/slots`) contra una base de datos de pruebas dedicada (`agendaya_test`, mismo Postgres de `docker-compose`, nunca la de desarrollo). Verifican: creación exitosa en un hueco realmente disponible, rechazo (409) de un horario fuera de la disponibilidad configurada, bloqueo de una segunda reserva en el mismo hueco (double booking), y que un hueco reservado deja de aparecer en `GET /slots`. Requieren Postgres arriba (`docker-compose up -d`); no corren en el hook de commit (necesitarían la DB siempre levantada), se corren a mano o en CI.
- **E2E (`tests/e2e/booking.spec.ts`, Playwright — `npm run test:e2e`):** flujo principal completo contra la app real corriendo (`npm run dev`): el cliente reserva una cita desde `/barberia-demo` (elige día hábil, horario, nombre y teléfono) hasta ver la confirmación, y luego el dueño del negocio inicia sesión real en `/login` y verifica que esa misma cita aparece en `/agenda`. No necesita mockear WhatsApp: el envío de recordatorios es un job desacoplado (`jobs/send-reminders.ts`), no algo que dispare la reserva en sí.
- **Manual (navegador + `npm run build`):** antes de cada commit se corrió `npm run dev` y se probó el flujo tocado a mano, y se corrió `npm run build` (producción) para detectar errores que `npm run dev`/los tests no cubren. Esto encontró y corrigió un bug real: con `cacheComponents`/`partialPrefetching` activados en `next.config.ts`, `next build` fallaba al prerenderizar `/agenda` (acceso a Prisma sin `Suspense`/`"use cache"`); se desactivaron esos flags experimentales (no aportan nada a un MVP sin necesidad de PPR) y se marcó `/agenda` con `export const dynamic = "force-dynamic"` para que nunca sirva una foto fija de las citas tomada en build time.

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

```mermaid
erDiagram
    BUSINESS {
        string id PK
        string name
        string email UK
        string passwordHash
        string timezone
        string confirmationMessageTemplate
        datetime createdAt
    }

    SERVICE {
        string id PK
        string businessId FK
        string name
        int durationMinutes
        decimal price
        boolean active
        datetime createdAt
    }

    AVAILABILITY {
        string id PK
        string businessId FK
        int dayOfWeek "0-6, lunes-domingo"
        time startTime
        time endTime
    }

    APPOINTMENT {
        string id PK
        string businessId FK
        string serviceId FK
        string clientName
        string clientPhone
        datetime startAt
        datetime endAt
        string status "pending|confirmed|cancelled"
        datetime reminderSentAt "nullable"
        datetime createdAt
    }

    BUSINESS ||--o{ SERVICE : "ofrece"
    BUSINESS ||--o{ AVAILABILITY : "configura"
    BUSINESS ||--o{ APPOINTMENT : "recibe"
    SERVICE ||--o{ APPOINTMENT : "se reserva en"
```

### **3.2. Descripción de entidades principales:**

- **Business** (negocio/dueño): entidad raíz del sistema. `id` (PK, uuid), `name` (nombre del negocio, not null), `email` (UK, not null, usado para login), `passwordHash` (not null), `timezone` (not null, usada para calcular huecos y la ventana de 24h), `confirmationMessageTemplate` (not null, con default; plantilla del recordatorio de WhatsApp, placeholders `{{clientName}}`/`{{service}}`/`{{date}}`/`{{time}}`/`{{business}}`, editable desde el panel), `createdAt`.
- **Service** (servicio ofrecido por el negocio): `id` (PK), `businessId` (FK → Business.id, not null), `name` (not null), `durationMinutes` (int, not null, > 0), `price` (decimal, not null, >= 0), `active` (boolean, default true), `createdAt`. Relación N:1 con Business.
- **Availability** (horario disponible recurrente): `id` (PK), `businessId` (FK → Business.id, not null), `dayOfWeek` (int 0-6, not null), `startTime`/`endTime` (time, not null, `endTime` > `startTime`). Relación N:1 con Business. Define las ventanas semanales dentro de las cuales se calculan los huecos reservables según la duración de cada `Service`.
- **Appointment** (cita reservada): `id` (PK), `businessId` (FK → Business.id, not null), `serviceId` (FK → Service.id, not null), `clientName`/`clientPhone` (not null, datos del cliente final, sin cuenta propia), `startAt`/`endAt` (datetime, not null, calculados a partir del slot elegido y la duración del servicio), `status` (enum `pending|confirmed|cancelled`, default `pending`), `reminderSentAt` (datetime, nullable; se rellena cuando el job de WhatsApp envía el recordatorio, para evitar reenvíos), `createdAt`. Restricción lógica: no puede solaparse con otra `Appointment` del mismo `businessId` (validada en la capa de servicio al crear la cita).

---

## 4. Especificación de la API

> **Fuente de verdad (spec-driven):** [`openapi.yaml`](openapi.yaml), en la raíz del repo. Este apartado es un resumen narrativo que debe mantenerse coherente con ese archivo; ante cualquier discrepancia, manda el `.yaml`. Incluye los 2 endpoints implementados en la Entrega 2 (slots, appointments) y el de disponibilidad como `x-status: planned` (contrato fijado, aún sin implementar — requiere NextAuth).

Especificación de los 3 endpoints principales (formato resumido tipo OpenAPI):

```yaml
openapi: 3.0.0
info:
  title: AgendaYa API
  version: "1.0"
paths:
  /api/businesses/{businessId}/availability:
    post:
      summary: Crear un bloque de disponibilidad horaria para el negocio (requiere sesión del negocio)
      security:
        - sessionAuth: []
      parameters:
        - name: businessId
          in: path
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [dayOfWeek, startTime, endTime]
              properties:
                dayOfWeek: { type: integer, minimum: 0, maximum: 6 }
                startTime: { type: string, example: "09:00" }
                endTime: { type: string, example: "18:00" }
      responses:
        "201":
          description: Bloque de disponibilidad creado
          content:
            application/json:
              example:
                id: "avail_123"
                businessId: "biz_456"
                dayOfWeek: 1
                startTime: "09:00"
                endTime: "18:00"

  /api/businesses/{businessId}/slots:
    get:
      summary: Obtener los huecos reservables de un negocio para un servicio y fecha dados (público, sin autenticación)
      parameters:
        - name: businessId
          in: path
          required: true
          schema: { type: string }
        - name: serviceId
          in: query
          required: true
          schema: { type: string }
        - name: date
          in: query
          required: true
          schema: { type: string, format: date, example: "2026-11-20" }
      responses:
        "200":
          description: Lista de horarios libres ese día para ese servicio
          content:
            application/json:
              example:
                date: "2026-11-20"
                serviceId: "svc_789"
                slots: ["09:00", "09:30", "10:00", "11:30"]

  /api/appointments:
    post:
      summary: Crear una reserva de cita (público, sin autenticación)
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [businessId, serviceId, startAt, clientName, clientPhone]
              properties:
                businessId: { type: string }
                serviceId: { type: string }
                startAt: { type: string, format: date-time, example: "2026-11-20T09:30:00-05:00" }
                clientName: { type: string, example: "Ana Pérez" }
                clientPhone: { type: string, example: "+51987654321" }
      responses:
        "201":
          description: Cita creada en estado "pending"
          content:
            application/json:
              example:
                id: "appt_321"
                status: "pending"
                startAt: "2026-11-20T09:30:00-05:00"
                endAt: "2026-11-20T10:00:00-05:00"
        "409":
          description: El horario solicitado ya no está disponible (conflicto con otra cita)
```

---

## 5. Historias de Usuario

**Historia de Usuario 1**

Como **dueño de un negocio por cita**, quiero **configurar mis horarios disponibles por día de la semana y la duración de mis servicios**, para que **los clientes solo puedan reservar en los huecos que realmente puedo atender, sin solaparse con otras citas**.

*Criterios de aceptación:*
- Puedo crear, editar y eliminar bloques de disponibilidad (día de la semana, hora de inicio, hora de fin).
- El sistema rechaza un bloque con `endTime <= startTime`.
- Los huecos reservables que se ofrecen al cliente se calculan combinando mi disponibilidad con la duración del servicio elegido y las citas ya existentes.

**Historia de Usuario 2**

Como **cliente de un negocio**, quiero **ver los horarios libres de un servicio en una fecha y reservar uno sin crear una cuenta**, para **asegurar mi cita en segundos, igual que con Calendly**.

*Criterios de aceptación:*
- Puedo consultar los huecos libres de un negocio para un servicio y una fecha concretos.
- Al reservar, indico solo mi nombre y teléfono (sin registro ni contraseña).
- Si otra persona reserva ese mismo hueco antes que yo, el sistema me informa que ya no está disponible (409) en vez de crear una doble cita.

**Historia de Usuario 3**

Como **cliente que reservó una cita**, quiero **recibir un mensaje de WhatsApp de confirmación 24 horas antes**, para **recordar mi cita y poder reaccionar (confirmar o reorganizarme) a tiempo**.

*Criterios de aceptación:*
- El sistema revisa periódicamente las citas en estado `pending`/`confirmed` cuya hora de inicio está a ~24 horas.
- Para cada una, envía una sola vez un mensaje de WhatsApp con negocio, servicio, fecha y hora, y registra `reminderSentAt` para no reenviarlo.
- Si el envío falla (p. ej. error de la API de WhatsApp), la cita queda marcada para reintento sin bloquear el resto del proceso.

**Historia de Usuario 4**

Como **dueño de un negocio por cita**, quiero **iniciar sesión y administrar mis servicios, mis horarios disponibles y el texto del mensaje de confirmación desde un panel**, para **no depender de que alguien edite la base de datos por mí cada vez que cambio de horario o agrego un servicio**.

*Criterios de aceptación:*
- Puedo iniciar sesión con mi email y contraseña; sin sesión, cualquier URL del panel (`/agenda`, `/servicios`, `/disponibilidad`, `/configuracion`) me redirige a `/login`.
- Puedo crear servicios y desactivarlos (sin perder el historial de citas ya hechas con ellos), y crear/eliminar bloques de disponibilidad.
- Puedo editar el mensaje de confirmación que se enviará por WhatsApp cuando el recordatorio automático esté activo.
- No puedo ver ni modificar servicios, disponibilidad o citas de otro negocio aunque adivine su `businessId`.

---

## 6. Tickets de Trabajo

**Ticket 1 (Backend) — Endpoint de cálculo de huecos disponibles**

- **Descripción:** implementar `GET /api/businesses/{businessId}/slots?serviceId=&date=`, que devuelva los horarios libres de ese día combinando `Availability` (del día de la semana correspondiente) con la duración del `Service` y las `Appointment` ya existentes ese día para ese negocio.
- **Alcance:** lógica pura en `/lib/services/slots.ts` (testeable sin HTTP) + Route Handler que la invoca y valida los parámetros con Zod.
- **Criterios de aceptación:** devuelve 400 si falta `serviceId`/`date`; devuelve `slots: []` si no hay disponibilidad ese día; un slot ya ocupado por una cita existente no aparece en la lista; tests unitarios cubren solapamiento parcial y el último slot que justo no cabe antes del cierre.
- **Estimación:** 5 puntos.

**Ticket 2 (Frontend) — Página pública de reserva**

- **Descripción:** construir `/[businessSlug]`, página sin autenticación donde el cliente elige un servicio, ve el calendario/huecos disponibles del día seleccionado (consumiendo el endpoint de slots) y confirma la reserva con nombre y teléfono.
- **Alcance:** componente de selección de fecha, lista de huecos, formulario de datos del cliente, llamada a `POST /api/appointments`, y pantalla de confirmación o de error (409) si el hueco ya no está libre.
- **Criterios de aceptación:** el formulario no permite enviar sin nombre/teléfono válidos; al reservar con éxito se muestra confirmación con fecha/hora/servicio; si el hueco ya fue tomado, se refresca la lista de huecos y se muestra un aviso claro sin perder los datos ya escritos.
- **Estimación:** 8 puntos.

**Ticket 3 (Base de datos) — Esquema Prisma inicial y migraciones**

- **Descripción:** definir en `prisma/schema.prisma` los modelos `Business`, `Service`, `Availability` y `Appointment` descritos en el modelo de datos (sección 3), con sus claves foráneas, índices y restricciones (`email` único en `Business`, índice compuesto `(businessId, startAt)` en `Appointment` para acelerar la consulta de slots/solapes).
- **Alcance:** migración inicial (`prisma migrate dev`) + script de seed (`prisma/seed.ts`) con un negocio demo, 2 servicios y disponibilidad de la semana en curso.
- **Criterios de aceptación:** `npx prisma migrate dev` crea el esquema sin errores; `npx prisma db seed` deja datos consultables desde la página pública de reserva; existe un índice que permite consultar las citas de un negocio por rango de fechas de forma eficiente.
- **Estimación:** 5 puntos.

**Ticket 4 (Transversal) — Endurecimiento de seguridad y harness de validación**

- **Descripción:** antes de dar por cerrada la Entrega 2, formalizar el contrato de API en un `openapi.yaml` independiente (spec-driven), y cerrar huecos de seguridad detectados en el flujo end-to-end: validación débil de `clientPhone`, lectura de `Business` sin `select` explícito (riesgo de arrastrar `passwordHash`), ausencia de rate limiting en los endpoints públicos y ausencia de una validación obligatoria antes de cada commit.
- **Alcance:** `openapi.yaml`; `lib/security/rateLimit.ts` (rate limit en memoria por IP) aplicado en `/api/appointments` y `/api/businesses/{id}/slots`; regex E.164 en `clientPhone`; `select` explícito en las consultas a `Business` de `app/(public)/[businessSlug]/page.tsx` y `app/(dashboard)/agenda/page.tsx`; cabeceras de seguridad básicas en `next.config.ts`; hook `pre-commit` (husky) que corre `npm run validate`.
- **Criterios de aceptación:** `npm run validate` sigue pasando en limpio; una 6ª petición en el mismo minuto a `/api/appointments` desde la misma IP responde 429; un teléfono sin formato internacional es rechazado con 400; un commit con lint/typecheck/tests en rojo es bloqueado por el hook; `openapi.yaml` coincide exactamente con los esquemas Zod implementados.
- **Estimación:** 3 puntos.

**Ticket 5 (Full-stack) — Panel del negocio: auth, servicios, disponibilidad y mensaje de confirmación**

- **Descripción:** construir el panel que le faltaba al MVP para ser usable por un dueño de negocio real (no solo por quien edita la base de datos a mano): login con Auth.js v5 (Credentials + JWT), CRUD de servicios, CRUD de disponibilidad, y edición de la plantilla del mensaje de confirmación de WhatsApp.
- **Alcance:** `lib/auth.ts` (Auth.js, Credentials provider contra `Business` + bcrypt), `proxy.ts` (protege `/agenda`, `/servicios`, `/disponibilidad`, `/configuracion`, redirige a `/login` sin sesión), `lib/security/authz.ts` (`requireOwnBusiness`, multi-tenancy en cada endpoint), `app/api/businesses/{id}/services[/​{id}]`, `app/api/businesses/{id}/availability[/​{id}]`, `app/api/businesses/{id}` (PATCH), páginas `/login`, `/servicios`, `/disponibilidad`, `/configuracion` y el layout compartido del panel; campo `Business.confirmationMessageTemplate` + migración.
- **Criterios de aceptación:** sin sesión, `/servicios` redirige a `/login` y las API devuelven 401; con sesión de un negocio, pedir el `businessId` de otro negocio devuelve 403; crear/desactivar un servicio y crear/eliminar un bloque de disponibilidad se reflejan de inmediato en `/barberia-demo` (huecos) sin reiniciar el servidor; "desactivar" un servicio nunca borra sus citas históricas; guardar el mensaje de confirmación persiste en `Business.confirmationMessageTemplate`.
- **Estimación:** 8 puntos.

---

## 7. Pull Requests

> No aplica: según las bases del proyecto, las entregas de este curso son rama + Typeform, sin Pull Requests (no hay PRs que abrir ni revisar entre entregas). Se documentarán 3 PRs principales en la Entrega Final si el proceso de esa entrega lo requiere.

**Pull Request 1**

**Pull Request 2**

**Pull Request 3**
