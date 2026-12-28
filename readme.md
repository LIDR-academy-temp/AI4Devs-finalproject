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
Oriol Grau Muñoz
### **0.2. Nombre del proyecto:**
ScubaLog
### **0.3. Descripción breve del proyecto:**
Aplicación web para que los buceadores registren sus inmersiones con su ubicación en el mapa, descubran dónde bucean otros y compartan sus inmersiones públicas por WhatsApp y Facebook.
### **0.4. URL del proyecto:**

> Puede ser pública o privada, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/).

### 0.5. URL o archivo comprimido del repositorio

https://github.com/Oriol-Grau/AI4Devs-finalproject


---

## 1. Descripción general del producto

### **1.1. Objetivo:**

Como buceador necesito una aplicación para registrar mis inmersiones y poder revisarlas cuando quiera.

ScubaLog resuelve esto dando un espacio donde poder registrar sus inmersiones, compartirlas por redes sociales o ver inmersiones de otros usuarios para próximas inmersiones o viajes. Además, muestra estas inmersiones en un mapa para ver posibles destinos.

- **Para quién:** Buceadores
- **Qué introduce el usuario:** Registra inmersiones con su localización, centro de buceo (opcional), duración, profundidad máxima y tipo de gas usado. Opcionalmente, puede añadir un enlace a un vídeo de la inmersión en YouTube o Vimeo.

- **Qué le devuelve el sistema:** Un listado de las inmersiones del usuario y un mapa (MapLibre, con datos de OpenStreetMap) con las inmersiones realizadas.

### **1.2. Características y funcionalidades principales:**

Funcionalidades definidas para el MVP. **Todavía no están implementadas:** el proyecto está en fase de documentación de producto.

| Área | Qué permite |
|---|---|
| **Cuenta y acceso** | Registrarse e iniciar sesión con email y contraseña o con Google, elegir un nombre de usuario único y un nombre visible, recuperar la contraseña y darse de baja borrando los datos. |
| **Registro de inmersiones** | Crear, editar y eliminar inmersiones. Son obligatorios el título, la ubicación, la fecha, la duración, la profundidad máxima, el tipo de gas (Aire, Nitrox o Trimix) y la visibilidad. Son opcionales la hora, el centro de buceo, el compañero, las notas, hasta 5 imágenes (JPEG, PNG o HEIC, de hasta 5 MB cada una) y un enlace de vídeo de YouTube o Vimeo. |
| **Ubicación** | Buscar un lugar por su nombre y ajustar el punto en el mapa. El país se asigna solo. |
| **Mis inmersiones** | Listado, mapa y ficha detallada de cada inmersión. |
| **Descubrir** | Feed con las inmersiones públicas de otros, con filtros por país y por título, búsqueda de usuarios y mapa público. |
| **Interacción social** | Dar «me gusta» y guardar como favoritas las inmersiones de otros. Las favoritas son privadas. |
| **Compartir** | Compartir las inmersiones públicas propias por WhatsApp y Facebook. Sin sesión solo se ve una vista previa con el título, la primera imagen y el país. |
| **Administración** | Ocultar, volver a mostrar o eliminar inmersiones públicas, y consultar, bloquear o desbloquear usuarios. |
| **Idiomas** | Interfaz en español e inglés. El contenido que escriben los usuarios no se traduce. |
| **Medición** | Totales semanales de registros, inmersiones creadas, pulsaciones en «compartir» y registros que llegan desde una vista previa. |

**Reglas y calidad:**

- Una inmersión es **pública por defecto**. Si es **privada**, solo la ve su autor; tampoco el administrador.
- La interfaz es **mobile first** y responsive, para las dos últimas versiones de Chrome, Safari, Firefox y Edge.
- Cumple el nivel **WCAG 2.1 AA** de accesibilidad.

**Fuera del MVP**, entre otras cosas: importar logs de ordenadores de buceo, subir archivos de vídeo, comentarios, seguir a otros usuarios, notificaciones, compartir en Instagram y aplicaciones móviles nativas.

El detalle está en el [PRD](docs/prd/scubalog-mvp.md), el [alcance](docs/prd/alcance-mvp.md) y las [historias de usuario](docs/prd/historias-usuario.md).

### **1.3. Diseño y experiencia de usuario:**

> Proporciona imágenes y/o videotutorial mostrando la experiencia del usuario desde que aterriza en la aplicación, pasando por todas las funcionalidades principales.

### **1.4. Instrucciones de instalación:**
> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**
> Usa el formato que consideres más adecuado para representar los componentes principales de la aplicación y las tecnologías utilizadas. Explica si sigue algún patrón predefinido, justifica por qué se ha elegido esta arquitectura, y destaca los beneficios principales que aportan al proyecto y justifican su uso, así como sacrificios o déficits que implica.

> **Estado:** la base técnica (interfaz, servidor y base de datos sin modelo de negocio) está implementada. Lo demás de esta sección describe la arquitectura **diseñada** en los cambios de OpenSpec de [`openspec/changes/`](openspec/changes/), que todavía no está implementada.

```mermaid
flowchart LR
  subgraph Cliente["Navegador (móvil o escritorio)"]
    UI["Interfaz React<br/>Tailwind · shadcn/ui · next-intl"]
  end

  subgraph Front["frontend/ · Next.js 16"]
    SSR["Pantallas (App Router)<br/>pintadas en el servidor"]
    PX["proxy.ts<br/>reenvía /api/*"]
  end

  subgraph Back["backend/ · NestJS 12 (API REST)"]
    GUARD["SessionGuard · AdminGuard<br/>comprobación de Origin"]
    MOD["Módulos: auth, dives, photos,<br/>discovery, social, sharing,<br/>admin, metrics"]
    VIS["visibility.ts<br/>y DiveAccessPolicy"]
    STO["PhotoStorage<br/>(sharp + heic-convert)"]
    MAIL["Mailer<br/>(Nodemailer)"]
  end

  DB[("PostgreSQL 18 + PostGIS 3.5<br/>vía Prisma 7")]
  DISK[("Disco local<br/>UPLOADS_DIR")]

  subgraph Ext["Servicios externos"]
    MAPS["OpenFreeMap (mapas)<br/>Photon (búsqueda de lugares)"]
    GOAUTH["Google OAuth"]
    SMTP["SMTP de Gmail"]
    VIDEO["YouTube · Vimeo"]
    SOCIAL["WhatsApp · Facebook"]
  end

  UI -->|"HTML y navegación"| SSR
  UI -->|"fetch /api/* (cookie de sesión)"| PX
  SSR -->|"peticiones del servidor"| PX
  PX --> GUARD --> MOD
  MOD --> VIS
  MOD --> STO --> DISK
  MOD --> MAIL --> SMTP
  MOD -->|"Prisma"| DB
  MOD -->|"Passport + PKCE"| GOAUTH
  UI -->|"mapa y búsqueda de lugares"| MAPS
  UI -->|"reproductor al pulsar"| VIDEO
  UI -->|"wa.me · sharer.php"| SOCIAL
  SOCIAL -.->|"leen las etiquetas Open Graph"| SSR
```

**Patrón.** Es una aplicación web de **dos capas desacopladas**, cada una en su paquete de un monorepo pnpm:

- **Next.js solo como interfaz.** Pinta las pantallas en el servidor y no contiene lógica de negocio. Todas las llamadas a `/api/*` pasan por `proxy.ts`, que las reenvía al backend. Así el navegador solo habla con un origen, y las cookies `HttpOnly` y la comprobación de `Origin` funcionan sin CORS.
- **NestJS como API REST** organizada en módulos por dominio, al estilo de una arquitectura por capas (controlador → servicio → Prisma). Todas las reglas de negocio y de permisos viven aquí.
- Las reglas que más se repiten están en **un único punto**:
  - la definición de qué inmersiones puede ver cada persona (`visibility.ts`), que usan el feed, el mapa, las favoritas, las fotos y los enlaces compartidos;
  - el acceso a los ficheros de imagen (`PhotoStorage`), para poder cambiar de almacenamiento sin tocar el resto.

**Por qué esta arquitectura.**

| Beneficio | Detalle |
|---|---|
| Seguridad por construcción | El backend es la única fuente de verdad de los permisos. Una inmersión privada no puede filtrarse por la interfaz, porque la interfaz nunca recibe lo que no puede ver. |
| Un solo lenguaje | TypeScript en las dos capas: las validaciones se duplican con la misma tabla de casos y los tipos se comparten mentalmente. |
| Pantallas rápidas y compartibles | Al pintar en el servidor, el feed muestra los primeros resultados sin esperar a JavaScript (RNF-4), y WhatsApp y Facebook leen las etiquetas Open Graph de la vista previa. |
| Piezas maduras y documentadas | Next.js, NestJS, Prisma y PostGIS tienen mucha documentación, lo que facilita el desarrollo asistido por IA. |

**Sacrificios.**

- **Dos servidores** que desplegar y mantener, en lugar de uno solo con Next.js para todo.
- **Un salto más** en cada petición (navegador → Next.js → NestJS). Con los volúmenes del MVP no se nota.
- **Fotos en el disco local** del backend: obligan a tener disco persistente y a una sola instancia. La capa `PhotoStorage` permite pasar a un almacenamiento de objetos más adelante.
- **Monolito modular**, no microservicios: más simple, pero todo escala junto.

### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| **Interfaz web** | Next.js 16 (App Router), React 19, TypeScript 6, Tailwind CSS, shadcn/ui | Pantallas *mobile first* y accesibles (WCAG 2.1 AA). Grupos de rutas: `(auth)` sin sesión, `(app)` con sesión, `(shared)` para la ficha que sin sesión es la vista previa, y `/admin` solo para administradores. |
| **Idiomas** | next-intl, `Intl` | Textos en `messages/es.json` y `en.json`. Idioma elegido por la cuenta, la cookie `NEXT_LOCALE` o el navegador. Una regla de ESLint propia impide escribir textos sin traducir. |
| **`proxy.ts`** | Next.js | Reenvía `/api/*` al backend (`BACKEND_URL`) y redirige al acceso las rutas protegidas sin cookie. |
| **API REST** | NestJS 12 (CommonJS) | Módulos `auth` (email, Google, sesiones, recuperación, baja), `dives` (inmersiones, país, vídeo), `photos`, `discovery` (feed, mapa, usuarios), `social` («me gusta» y favoritas), `sharing`, `admin` y `metrics`. |
| **Sesiones** | Tabla `Session`, cookie `scubalog_session` | Sesión opaca guardada como resumen SHA-256, que caduca tras 2 h de inactividad. El `SessionGuard` global la valida en cada petición y comprueba el rol y el bloqueo. |
| **Google** | Passport, `state` y PKCE | Registro e inicio de sesión con Google. La cuenta se identifica por el email verificado. |
| **Contraseñas** | argon2id | De 8 a 64 caracteres, con espera de 15 minutos tras 5 fallos por email. |
| **Datos** | PostgreSQL 18, Prisma 7.10 | Modelo relacional con restricciones `CHECK` y claves únicas como segunda barrera tras la validación. |
| **País automático** | PostGIS 3.5, Natural Earth | `ST_Covers` sobre los polígonos de países ajustados a ISO 3166-1 y, en el mar, el país más cercano. El nombre se traduce con `Intl.DisplayNames`. |
| **Búsqueda** | `unaccent`, `pg_trgm` | Filtros por título y búsqueda de usuarios sin mayúsculas ni acentos, con índices de trigramas. |
| **Imágenes** | sharp, heic-convert, Multer | Convierte JPEG, PNG y HEIC en dos versiones JPEG sin metadatos (2048 y 640 px) y genera la imagen de 1200 × 630 de la vista previa. Se sirven siempre a través de la API, que comprueba los permisos. |
| **Mapas** | MapLibre GL JS (`maplibre-gl`, `react-map-gl`), OpenFreeMap, Photon, `supercluster` | Marcar el punto, buscar lugares, mapas propios y público con puntos agrupados. Datos de OpenStreetMap, sin clave ni cuenta de pago. |
| **Vídeo** | YouTube (`youtube-nocookie`) y Vimeo (`dnt`) | Reproductor incrustado que no se carga hasta que se pulsa. |
| **Correo** | Nodemailer, SMTP de Gmail | Correo de recuperación de contraseña. En desarrollo y pruebas se escribe en el log. |
| **Compartir** | `wa.me`, `sharer.php`, Open Graph | Compartir sin SDK ni permisos, con vista previa de título, primera foto y país. |
| **Medición** | Tabla `WeeklyMetric`, script `metrics:weekly` | Totales semanales anónimos, sin analítica de terceros. |

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

> Representa la estructura del proyecto y explica brevemente el propósito de las carpetas principales, así como si obedece a algún patrón o arquitectura específica.

El repositorio es un **monorepo con workspaces de pnpm**: `frontend` y `backend` son dos paquetes independientes que comparten la configuración base de TypeScript, ESLint y Prettier. El trabajo sigue un **desarrollo guiado por especificaciones** con OpenSpec: cada funcionalidad se especifica en un cambio (propuesta, especificaciones, diseño y tareas) antes de escribir código.

```
.
├── docs/
│   ├── prd/                  PRD del MVP, alcance e historias de usuario
│   └── backlog/              Una carpeta por épica (E1…E9) con sus historias y criterios
├── openspec/
│   ├── specs/                Especificaciones vigentes (lo ya implementado y archivado)
│   └── changes/              Cambios propuestos, uno por funcionalidad, y archivo de los terminados
├── frontend/                 Paquete de la interfaz (Next.js)
│   ├── src/app/              Pantallas y layouts del App Router
│   ├── src/components/ui/    Componentes de shadcn/ui
│   ├── src/i18n/             Elección de idioma y carga de textos
│   ├── src/lib/              Utilidades compartidas por las pantallas
│   ├── messages/             Textos en español (es.json) e inglés (en.json)
│   ├── eslint-rules/         Regla propia que prohíbe textos sin traducir
│   └── e2e/                  Pruebas en navegador con Playwright y axe
├── backend/                  Paquete del servidor (NestJS)
│   ├── src/                  Módulos de NestJS (config, health, prisma y los de negocio)
│   ├── prisma/               Esquema y migraciones de la base de datos
│   └── test/                 Pruebas de extremo a extremo de la API contra la base de datos
├── docker-compose.yml        Base de datos local
├── .env.example              Variables de entorno de ejemplo, sin secretos
├── AGENTS.md / CLAUDE.md     Instrucciones para los asistentes de IA
├── readme.md / prompts.md    Entregables del curso
└── package.json              Comandos comunes (dev, build, test, verify…)
```

- El **backend** sigue la estructura modular de NestJS: cada dominio es un módulo con su controlador, su servicio y sus pruebas al lado (`*.spec.ts`).
- El **frontend** sigue las convenciones del App Router: una carpeta por ruta, grupos de rutas entre paréntesis y componentes del servidor por defecto.

### **2.4. Infraestructura y despliegue**

> Detalla la infraestructura del proyecto, incluyendo un diagrama en el formato que creas conveniente, y explica el proceso de despliegue que se sigue

**El despliegue y el alojamiento están por decidir.** Lo único definido es la infraestructura local de desarrollo y los requisitos que tendrá la de producción.

```mermaid
flowchart LR
  DEV["Equipo de desarrollo<br/>Windows 11"]
  subgraph WSL["WSL (Ubuntu)"]
    PG[("Docker Compose<br/>postgis/postgis:18-3.5<br/>127.0.0.1:5432")]
  end
  FE["pnpm dev · frontend<br/>localhost:3000"]
  BE["pnpm dev · backend<br/>localhost:3001/api"]
  UP[("backend/uploads<br/>(no versionado)")]
  DEV --> FE --> BE --> PG
  BE --> UP
```

- **Local**: la base de datos corre en Docker Compose dentro de WSL, con un volumen persistente y una comprobación de salud. Interfaz y servidor se arrancan juntos con `pnpm dev`. Las pruebas en navegador usan los puertos 3100 (interfaz) y 3101 (servidor).
- **Requisitos para producción**, ya recogidos en los diseños:
  - **disco persistente** para las imágenes, porque se guardan en el disco del backend;
  - **HTTPS** en todas las pantallas (RNF-8) y cookies `Secure`;
  - la aplicación **accesible desde internet**, para que WhatsApp y Facebook lean las vistas previas;
  - variables obligatorias en producción, entre otras `APP_ORIGIN`, `COOKIE_SECRET`, las credenciales de Google, la configuración SMTP de Gmail (`MAIL_TRANSPORT=smtp`) y `SUPPORT_EMAIL`. Los secretos nunca se guardan en el repositorio;
  - tras desplegar, cargar los países con `geo:load`, aplicar las migraciones y asignar el primer administrador con `admin:set-role`.
- **Comprobación antes de integrar**: `pnpm verify` ejecuta el formato, los tipos, el lint, la construcción y todas las pruebas.

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

Prácticas **diseñadas** en los cambios de OpenSpec (todavía no implementadas, salvo la gestión de secretos):

| Práctica | Cómo se aplica |
|---|---|
| **Contraseñas** | Hash argon2id. De 8 a 64 caracteres. Nadie, tampoco el administrador, puede verlas, y las respuestas de la API nunca incluyen el hash. |
| **Sesiones** | Token opaco aleatorio. En la base de datos solo se guarda su resumen SHA-256. Cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción, que caduca tras 2 h de inactividad. Recuperar la contraseña o vincular Google cierra las demás sesiones. |
| **Fuerza bruta** | Espera de 15 minutos tras 5 intentos fallidos por email. El mensaje de error es el mismo exista o no la cuenta, para no revelar qué emails están registrados. |
| **CSRF** | Toda petición que no es `GET` debe llevar un `Origin` igual a `APP_ORIGIN`, además de `SameSite=Lax`. |
| **Google OAuth** | `state` y PKCE en una cookie firmada con `COOKIE_SECRET`. La cuenta se identifica solo por el email verificado por Google. |
| **Redirecciones** | El destino tras entrar (`next`) solo se acepta si es una ruta de la propia aplicación: se rechazan `//evil.com`, `/\evil.com` y direcciones absolutas. |
| **Permisos en el servidor** | Una única definición de visibilidad, `visibility.ts`, y una prueba estática que falla si una consulta de descubrimiento no la usa. Una inmersión privada da **exactamente el mismo 404** que una que no existe, también para el administrador. |
| **Administración** | Las rutas de `/api/admin` responden 404, como si no existieran, a quien no es administrador. El rol solo se asigna con un script del servidor. |
| **Imágenes** | Nunca desde una carpeta pública: la API comprueba los permisos en cada petición. Se eliminan los metadatos EXIF y XMP (ubicación y aparato). Sin sesión, solo se entrega la primera foto de una inmersión disponible. |
| **Bloqueo** | El `SessionGuard` comprueba el bloqueo en cada petición, así que un usuario bloqueado pierde el acceso en todos sus dispositivos en su siguiente acción. |
| **Reautenticación** | Darse de baja exige haberse identificado de nuevo, con contraseña o con Google, en los últimos 5 minutos. |
| **Privacidad** | Las métricas solo guardan totales semanales, sin datos personales. No hay analítica de terceros. Los vídeos usan los modos sin seguimiento de YouTube y Vimeo y no se cargan hasta que se pulsan. |
| **Secretos** | Nunca en el repositorio: `.env` no se versiona y `.env.example` solo lleva valores de ejemplo. Las variables se validan al arrancar y algunas son obligatorias en producción. |

### **2.6. Tests**

> Describe brevemente algunos de los tests realizados

| Herramienta | Qué prueba | Ejemplos |
|---|---|---|
| **Jest** (backend, unidad) | Servicios y validaciones aislados | `env.spec.ts`: la validación de las variables de entorno. `health.spec.ts`: la comprobación de estado. |
| **Jest** (backend, e2e) | La API contra la base de datos real | `health.e2e-spec.ts`: `GET /api/health` con la base de datos arrancada. |
| **Vitest** (frontend) | Componentes y funciones de la interfaz | `translations.test.ts`: los dos idiomas tienen exactamente las mismas claves y ninguna vacía. `untranslated-text-lint.test.ts`: la regla de ESLint detecta textos sin traducir. `browser-locale.test.ts`: la elección del idioma. |
| **Playwright** | Recorridos en Chromium, Firefox y WebKit, con tamaño de móvil y de escritorio (6 proyectos) | `language.spec.ts`, `layout.spec.ts` (sin desplazamiento horizontal a 360, 768 y 1280 px) y `not-found.spec.ts`. |
| **axe** | Accesibilidad WCAG 2.1 AA detectable automáticamente | `accessibility.spec.ts`: cada pantalla en los dos idiomas. |

Cada cambio de OpenSpec define en su `tasks.md` cómo se verifica cada tarea. Entre las pruebas previstas destacan:

- una **matriz de visibilidad** con tres usuarios que comprueba, ruta por ruta, que nadie ve lo que no debe;
- la comprobación de que una inmersión privada y una inexistente dan **respuestas idénticas byte a byte**;
- que las fotos servidas **no contienen metadatos**;
- una **prueba de rendimiento** del feed con 1.500 inmersiones en un móvil medio simulado con 4G (menos de 3 s);
- los **flujos de éxito** `C-…` del PRD de principio a fin con Playwright.

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

> Recomendamos usar mermaid para el modelo de datos, y utilizar todos los parámetros que permite la sintaxis para dar el máximo detalle, por ejemplo las claves primarias y foráneas.

Modelo **diseñado** para el MVP completo (E1 a E9). Todavía no está implementado: la base técnica no tiene tablas de negocio.

```mermaid
erDiagram
  User ||--o{ Session : "tiene"
  User ||--o| PasswordResetToken : "pide"
  User ||--o{ Dive : "es autor de"
  User ||--o{ DiveLike : "da"
  User ||--o{ DiveFavorite : "guarda"
  Dive ||--o{ DivePhoto : "tiene (máx. 5)"
  Dive ||--o{ DiveLike : "recibe"
  Dive ||--o{ DiveFavorite : "está en"

  User {
    uuid id PK
    string email UK "normalizado, en minúsculas"
    string passwordHash "argon2id; nulo si solo usa Google"
    datetime googleLinkedAt "nulo si nunca entró con Google"
    string username "tal como se escribió"
    string usernameKey UK "username en minúsculas"
    string displayName
    datetime privacyAcceptedAt
    enum role "USER | ADMIN, por defecto USER"
    datetime blockedAt "nulo si no está bloqueado"
    enum locale "es | en"
    datetime createdAt
    datetime updatedAt
  }

  Session {
    uuid id PK
    string tokenHash UK "SHA-256 del token"
    uuid userId FK
    datetime createdAt
    datetime lastActivityAt
    datetime reauthenticatedAt "para la baja"
  }

  PasswordResetToken {
    uuid id PK
    uuid userId FK, UK "uno por usuario"
    string tokenHash UK
    datetime expiresAt "1 hora"
    datetime createdAt
  }

  PendingGoogleSignup {
    uuid id PK
    string tokenHash UK
    string email
    string suggestedDisplayName
    datetime expiresAt "30 minutos"
    datetime createdAt
  }

  LoginThrottle {
    string email PK
    int failedAttempts
    datetime lockedUntil
    datetime updatedAt
  }

  Dive {
    uuid id PK
    uuid authorId FK
    varchar100 title
    float latitude "-90 a 90"
    float longitude "-180 a 180"
    char2 countryCode "ISO 3166-1"
    date date
    time time "opcional"
    int durationMin "1 a 1440"
    decimal maxDepthM "(4,1), más de 0 a 350"
    enum gas "AIR | NITROX | TRIMIX"
    int oxygenPct "opcional"
    int heliumPct "opcional"
    varchar100 diveCenter "opcional"
    varchar100 buddy "opcional"
    varchar2000 notes "opcional"
    enum visibility "PUBLIC | PRIVATE"
    enum videoProvider "YOUTUBE | VIMEO, opcional"
    varchar32 videoId "opcional"
    varchar32 videoHash "opcional"
    datetime hiddenAt "nulo si no está oculta"
    uuid idempotencyKey "UK junto a authorId"
    datetime createdAt
    datetime updatedAt
  }

  DivePhoto {
    uuid id PK
    uuid diveId FK
    int position "UK junto a diveId"
    string storageKey UK
    int width
    int height
    uuid idempotencyKey "UK junto a diveId"
    datetime createdAt
  }

  DiveLike {
    uuid userId PK, FK
    uuid diveId PK, FK
    datetime createdAt
  }

  DiveFavorite {
    uuid userId PK, FK
    uuid diveId PK, FK
    datetime savedAt
  }

  country_area {
    int id PK
    char2 iso_code "ISO 3166-1"
    geography geom "MultiPolygon, SRID 4326"
  }

  WeeklyMetric {
    date weekStart PK "lunes, en UTC"
    enum metric PK
    int count
  }
```

`PendingGoogleSignup`, `LoginThrottle`, `country_area` y `WeeklyMetric` no tienen relaciones a propósito: las tres primeras guardan datos anteriores a tener cuenta o de referencia, y la última es anónima.

### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

Todos los campos son obligatorios (`NOT NULL`) salvo los marcados como opcionales. Las claves `uuid` se generan con `uuid()`.

**`User`**: una cuenta de ScubaLog (cambios `add-email-auth`, `add-google-sign-in`, `add-administration` y `add-language-preference`).

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `email` | `text` | UNIQUE | Sin espacios y en minúsculas. Identifica la cuenta también con Google. |
| `passwordHash` | `text` | Opcional | argon2id. Nulo si la cuenta solo entra con Google. |
| `googleLinkedAt` | `timestamp` | Opcional | Primera vez que entró con Google. |
| `username` | `text` | | Como lo escribió el usuario. No se puede cambiar (RF-61). |
| `usernameKey` | `text` | UNIQUE | `username` en minúsculas, para la unicidad sin distinguir mayúsculas. |
| `displayName` | `text` | | Nombre visible, editable. |
| `privacyAcceptedAt` | `timestamp` | | Aceptación del tratamiento de datos (RGPD). |
| `role` | `enum Role` | Por defecto `USER` | `USER` o `ADMIN`. Solo se cambia con el script `admin:set-role`. |
| `blockedAt` | `timestamp` | Opcional | Fecha del bloqueo. Nulo si no está bloqueado. |
| `locale` | `enum Locale` | Por defecto `en` | Idioma de la cuenta: `es` o `en`. |
| `createdAt`, `updatedAt` | `timestamp` | | |

Relaciones: 1:N con `Session`, `Dive`, `DiveLike` y `DiveFavorite`, y 1:0..1 con `PasswordResetToken`. Todas con `ON DELETE CASCADE`, así que darse de baja borra todos los datos del usuario (RF-9).

**`Session`**: una sesión iniciada.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `tokenHash` | `text` | UNIQUE | SHA-256 del token de la cookie. El token nunca se guarda. |
| `userId` | `uuid` | FK → `User.id`, CASCADE, índice | |
| `createdAt` | `timestamp` | | |
| `lastActivityAt` | `timestamp` | | Caduca a las 2 h sin actividad. Se renueva como mucho cada minuto. |
| `reauthenticatedAt` | `timestamp` | Opcional | Última identificación de nuevo. La baja exige menos de 5 minutos. |

**`PasswordResetToken`**: el enlace de recuperación de contraseña. Columnas `id` (PK), `userId` (FK UNIQUE, CASCADE: solo vale el último), `tokenHash` (UNIQUE), `expiresAt` (1 hora) y `createdAt`. Se borra al usarse.

**`PendingGoogleSignup`**: un registro con Google a medias, mientras la persona elige sus nombres. Columnas `id` (PK), `tokenHash` (UNIQUE), `email`, `suggestedDisplayName`, `expiresAt` (30 minutos) y `createdAt`.

**`LoginThrottle`**: intentos fallidos de inicio de sesión. Columnas `email` (PK), `failedAttempts`, `lockedUntil` (opcional) y `updatedAt`.

**`Dive`**: una inmersión (cambios `add-dive-records`, `add-dive-video` y `add-administration`).

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | Sus direcciones no se pueden adivinar. |
| `authorId` | `uuid` | FK → `User.id`, CASCADE | |
| `title` | `varchar(100)` | | |
| `latitude`, `longitude` | `float` | `CHECK` de rango | Punto marcado en el mapa. |
| `countryCode` | `char(2)` | | ISO 3166-1, calculado con PostGIS al guardar. |
| `date` | `date` | No posterior a hoy en el dispositivo | Fecha civil, sin zona horaria. |
| `time` | `time(0)` | Opcional | |
| `durationMin` | `int` | `CHECK` 1 a 1.440 | Minutos. |
| `maxDepthM` | `decimal(4,1)` | `CHECK` más de 0 a 350 | Metros, con un decimal. |
| `gas` | `enum GasType` | | `AIR`, `NITROX` o `TRIMIX`. |
| `oxygenPct`, `heliumPct` | `int` | Opcionales, `CHECK` | Nitrox: oxígeno de 22 a 100. Trimix: oxígeno y helio, que sumen 100 como máximo. Aire: ninguno. |
| `diveCenter`, `buddy` | `varchar(100)` | Opcionales | |
| `notes` | `varchar(2000)` | Opcional | Conserva los saltos de línea. |
| `visibility` | `enum Visibility` | Por defecto `PUBLIC` | `PUBLIC` o `PRIVATE`, la decide el autor. |
| `videoProvider`, `videoId`, `videoHash` | `enum`, `varchar(32)`, `varchar(32)` | Opcionales. `CHECK`: proveedor e id, los dos o ninguno | Vídeo de YouTube o Vimeo. `videoHash` es el código de los vídeos no listados de Vimeo. |
| `hiddenAt` | `timestamp` | Opcional | Fecha en que un administrador la ocultó. Independiente de `visibility`. |
| `idempotencyKey` | `uuid` | UNIQUE (`authorId`, `idempotencyKey`) | Evita duplicados al pulsar guardar varias veces. |
| `createdAt`, `updatedAt` | `timestamp` | | |

Índices: el orden del listado propio (`authorId, date DESC, time DESC NULLS LAST, createdAt DESC, id DESC`), índices parciales del feed para las públicas no ocultas, el de ocultas y un índice GIN de trigramas sobre el título sin acentos.

**`DivePhoto`**: una foto de una inmersión (`add-dive-photos`). Columnas `id` (PK), `diveId` (FK, CASCADE), `position` (UNIQUE con `diveId`: el orden en que se añadieron, y la menor es la de la vista previa), `storageKey` (UNIQUE: prefijo aleatorio de los ficheros `display.jpg` y `thumb.jpg` en el disco), `width`, `height`, `idempotencyKey` (UNIQUE con `diveId`) y `createdAt`. Como máximo 5 por inmersión.

**`DiveLike`** y **`DiveFavorite`**: un «me gusta» y una favorita (`add-social-interactions`). La clave primaria compuesta (`userId`, `diveId`) garantiza uno por persona e inmersión. Las dos claves son FK con CASCADE. `DiveLike` tiene un índice por `diveId` para contar, y `DiveFavorite` otro por (`userId`, `savedAt DESC`) para el listado. Pasar una inmersión a privada u ocultarla no borra filas: vuelven a contar al recuperarse.

**`country_area`**: polígonos de países y territorios de Natural Earth 1:10m ajustados a ISO 3166-1. Columnas `id` (PK), `iso_code` (`char(2)`) y `geom` (`geography(MultiPolygon, 4326)` con índice GiST). Se carga con el script `geo:load`.

**`WeeklyMetric`**: totales semanales de la medición (`add-usage-metrics`). Clave primaria (`weekStart`, `metric`). `metric` es un enumerado con `SIGNUP_EMAIL`, `SIGNUP_GOOGLE`, `DIVE_CREATED_PUBLIC`, `DIVE_CREATED_PRIVATE`, `SHARE_WHATSAPP`, `SHARE_FACEBOOK`, `PREVIEW_SIGNUP_STARTED` y `PREVIEW_SIGNUP_COMPLETED`. Sin relaciones ni datos personales, así que las bajas no la modifican.

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

Tres rutas del ciclo principal: **registrar** una inmersión, **descubrir** las de otros y **compartir** una. Son las **diseñadas** en los cambios `add-dive-records`, `add-dive-discovery` y `add-dive-sharing`. Todavía no están implementadas.

```yaml
openapi: 3.1.0
info:
  title: ScubaLog API
  version: 0.1.0
  description: >
    API REST del backend de ScubaLog. Todas las rutas requieren la cookie de
    sesión, y las que no son GET exigen además una cabecera Origin igual a la
    de la aplicación.
servers:
  - url: http://localhost:3000/api
    description: Local, a través del proxy de la interfaz
security:
  - session: []

paths:
  /dives:
    post:
      summary: Crear una inmersión
      description: >
        Crea una inmersión del usuario de la sesión. El país se calcula con
        PostGIS a partir del punto. Repetir la petición con la misma
        Idempotency-Key devuelve la inmersión ya creada sin duplicarla.
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/DiveInput' }
            example:
              title: Islas Medas
              latitude: 42.0466
              longitude: 3.2259
              date: '2026-05-03'
              time: '10:30'
              durationMin: 48
              maxDepthM: '18.5'
              gas: NITROX
              oxygenPct: 32
              diveCenter: Centre d'Immersió Medes
              buddy: Marta
              notes: "Mucha visibilidad.\nMeros en la Vaca."
              visibility: PUBLIC
              videoUrl: https://youtu.be/dQw4w9WgXcQ
              clientUtcOffsetMinutes: 120
      responses:
        '201':
          description: Creada
          content:
            application/json:
              schema:
                type: object
                properties:
                  dive: { $ref: '#/components/schemas/Dive' }
        '200':
          description: Ya se había creado con esa Idempotency-Key
          content:
            application/json:
              schema:
                type: object
                properties:
                  dive: { $ref: '#/components/schemas/Dive' }
        '400':
          description: Datos no válidos (VALIDATION, con un código por campo)
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
              example:
                code: VALIDATION
                fields: { title: REQUIRED, maxDepthM: TOO_MANY_DECIMALS }
        '401': { $ref: '#/components/responses/Unauthorized' }
        '503':
          description: No se ha podido calcular el país (COUNTRY_UNAVAILABLE)
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }

  /feed:
    get:
      summary: Feed de inmersiones públicas de otros
      description: >
        Inmersiones públicas de otros usuarios, no ocultas y de autores no
        bloqueados, de la fecha de inmersión más reciente a la más antigua.
        Paginado por cursor de 20 en 20.
      parameters:
        - name: country
          in: query
          description: Código ISO 3166-1 del país
          schema: { type: string, pattern: '^[A-Z]{2}$' }
        - name: q
          in: query
          description: >
            Texto contenido en el título, sin distinguir mayúsculas ni acentos.
            Los espacios de los extremos se ignoran.
          schema: { type: string, maxLength: 100 }
        - name: cursor
          in: query
          description: Valor opaco devuelto en nextCursor
          schema: { type: string }
      responses:
        '200':
          description: Una página del feed
          content:
            application/json:
              schema:
                type: object
                required: [items, nextCursor]
                properties:
                  items:
                    type: array
                    items: { $ref: '#/components/schemas/FeedItem' }
                  nextCursor:
                    type: [string, 'null']
              example:
                items:
                  - id: 3f0c2a9e-7d1b-4c55-9a3e-2b8f1d6e4a10
                    title: Blue Hole
                    date: '2026-04-12'
                    time: null
                    countryCode: EG
                    maxDepthM: '30.0'
                    durationMin: 42
                    firstPhotoId: 9b1e5c3d-2a4f-4e8b-8c7d-6f0a1b2c3d4e
                    author: { username: marcbucea, displayName: Marc García }
                nextCursor: eyJkIjoiMjAyNi0wNC0xMiIsImkiOiIzZjBjIn0
        '400':
          description: Cursor manipulado o parámetros no válidos
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '401': { $ref: '#/components/responses/Unauthorized' }

  /dives/{id}/share:
    post:
      summary: Preparar el enlace para compartir una inmersión propia
      description: >
        Comprueba en ese momento que la inmersión es del usuario, pública y no
        está oculta, y devuelve el enlace compartido y el texto del mensaje.
        La interfaz abre con ellos wa.me o sharer.php de Facebook. Cada
        petición correcta cuenta una pulsación de compartir en la medición.
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [network, locale]
              properties:
                network: { type: string, enum: [whatsapp, facebook] }
                locale:
                  type: string
                  enum: [es, en]
                  description: Idioma del autor, para el país de la vista previa
            example: { network: whatsapp, locale: es }
      responses:
        '200':
          description: Enlace listo para compartir
          content:
            application/json:
              schema:
                type: object
                required: [url, text]
                properties:
                  url: { type: string, format: uri }
                  text: { type: string, description: 'Título y enlace' }
              example:
                url: https://scubalog.example/dives/3f0c2a9e-7d1b-4c55-9a3e-2b8f1d6e4a10?share=es&v=1a2b3c4d
                text: Blue Hole https://scubalog.example/dives/3f0c2a9e-7d1b-4c55-9a3e-2b8f1d6e4a10?share=es&v=1a2b3c4d
        '401': { $ref: '#/components/responses/Unauthorized' }
        '404':
          description: >
            No existe, no es visible o es de otro usuario. Misma respuesta en
            todos los casos (DIVE_UNAVAILABLE).
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '409':
          description: Es propia, pero no se puede compartir (NOT_SHAREABLE)
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
              example: { code: NOT_SHAREABLE, reason: HIDDEN }

components:
  securitySchemes:
    session:
      type: apiKey
      in: cookie
      name: scubalog_session

  responses:
    Unauthorized:
      description: Sin sesión o con la sesión caducada
      content:
        application/json:
          schema: { $ref: '#/components/schemas/Error' }

  schemas:
    DiveInput:
      type: object
      required: [title, latitude, longitude, date, durationMin, maxDepthM, gas, visibility, clientUtcOffsetMinutes]
      properties:
        title: { type: string, minLength: 1, maxLength: 100 }
        latitude: { type: number, minimum: -90, maximum: 90 }
        longitude: { type: number, minimum: -180, maximum: 180 }
        date: { type: string, format: date, description: 'No posterior a hoy en el dispositivo' }
        time: { type: [string, 'null'], pattern: '^\d{2}:\d{2}$' }
        durationMin: { type: integer, minimum: 1, maximum: 1440 }
        maxDepthM: { type: string, pattern: '^\d{1,3}(\.\d)?$', description: 'Metros, más de 0 a 350' }
        gas: { type: string, enum: [AIR, NITROX, TRIMIX] }
        oxygenPct: { type: [integer, 'null'], minimum: 1, maximum: 100 }
        heliumPct: { type: [integer, 'null'], minimum: 1, maximum: 100 }
        diveCenter: { type: [string, 'null'], maxLength: 100 }
        buddy: { type: [string, 'null'], maxLength: 100 }
        notes: { type: [string, 'null'], maxLength: 2000 }
        visibility: { type: string, enum: [PUBLIC, PRIVATE], default: PUBLIC }
        videoUrl: { type: [string, 'null'], description: 'Enlace de YouTube o Vimeo' }
        clientUtcOffsetMinutes: { type: integer, minimum: -720, maximum: 840 }

    Dive:
      allOf:
        - $ref: '#/components/schemas/DiveInput'
        - type: object
          properties:
            id: { type: string, format: uuid }
            countryCode: { type: string, pattern: '^[A-Z]{2}$' }
            videoProvider: { type: [string, 'null'], enum: [YOUTUBE, VIMEO, null] }
            videoId: { type: [string, 'null'] }
            createdAt: { type: string, format: date-time }
            updatedAt: { type: string, format: date-time }

    FeedItem:
      type: object
      properties:
        id: { type: string, format: uuid }
        title: { type: string }
        date: { type: string, format: date }
        time: { type: [string, 'null'] }
        countryCode: { type: string }
        maxDepthM: { type: string }
        durationMin: { type: integer }
        firstPhotoId: { type: [string, 'null'], format: uuid }
        author:
          type: object
          properties:
            username: { type: string }
            displayName: { type: string }

    Error:
      type: object
      required: [code]
      properties:
        code: { type: string, description: 'Código del error; la interfaz lo traduce' }
        fields:
          type: object
          additionalProperties: { type: string }
          description: 'Código de error por campo, en VALIDATION'
        reason: { type: string, description: 'Motivo, en NOT_SHAREABLE' }
```

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Se han elegido tres historias que recorren el ciclo principal del producto: **registrar** una inmersión, **descubrir** las de otros y **compartir** una para atraer a nuevos buceadores. El backlog completo, con una carpeta por épica, está en [`docs/backlog/`](docs/backlog/README.md).

**Historia de Usuario 1**

**HU-13 — Crear una inmersión**

> Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial.

- **Épica:** E2 — Registro de inmersiones · **Requisitos:** RF-10
- **Valor:** es la base del producto: sin inmersiones registradas no hay historial, ni mapa, ni nada que descubrir o compartir.
- **Dependencias:** sesión iniciada (E1) y, para completar el formulario, la ubicación (HU-16 y HU-17), el tipo de gas (HU-19) y la visibilidad (HU-25).

Criterios de aceptación principales (6 de 9):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Creación correcta | un buceador con sesión | rellena título, ubicación, fecha, duración, profundidad máxima, tipo de gas y visibilidad, y guarda | se crea una inmersión suya con esos datos | RF-10 |
| CA-2 · Solo lo obligatorio | un buceador que no rellena ningún dato opcional | guarda con los obligatorios completos | la inmersión se crea | RF-10, RF-12 |
| CA-3 · Registro rápido | un buceador real con un móvil, sin ayuda | registra una inmersión solo con los campos obligatorios | lo consigue en menos de 2 minutos | RNF-3 |
| CA-6 · Guardar dos veces | un buceador en el formulario completo | pulsa guardar varias veces seguidas | se crea una sola inmersión | Revisión de criterios |
| CA-7 · Fallo al guardar | un buceador que se ha quedado sin conexión | intenta guardar | se le avisa de que no se ha guardado y lo escrito sigue en pantalla para reintentarlo | Revisión de criterios |
| CA-8 · Salir a medias | un buceador con datos escritos sin guardar | intenta salir del formulario | se le pide confirmación; si sale, no se guarda ninguna inmersión ni borrador | Revisión de criterios |

[Ver la historia completa](docs/backlog/E2-registro-de-inmersiones/HU-13-crear-inmersion.md)

**Historia de Usuario 2**

**HU-44 — Mapa de inmersiones de otros**

> Como **buceador**, quiero explorar en un mapa las inmersiones públicas de otros para descubrir destinos.

- **Épica:** E4 — Descubrir inmersiones · **Requisitos:** RF-35
- **Valor:** permite encontrar destinos para próximas inmersiones o viajes viendo dónde han buceado otros.
- **Dependencias:** inmersiones públicas ya registradas (E2), los filtros del feed (HU-39 y HU-40) y la ficha de una inmersión de otro (HU-45).

Criterios de aceptación principales (6 de 12):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Públicas de otros | inmersiones públicas de otros usuarios | el buceador abre el mapa público | ve un punto por cada una | RF-35 |
| CA-2 · Mismas exclusiones que el feed | inmersiones propias, ocultas o de usuarios bloqueados | se abre el mapa público | no aparecen | RF-35, RF-29 |
| CA-4 · Abrir la ficha | un punto del mapa | el buceador lo pulsa | se abre la ficha de esa inmersión | RF-35 |
| CA-5 · Filtros | un buceador en el mapa público | filtra por país o por título | solo ve los puntos que cumplen, con las mismas reglas que en el feed | RF-35 |
| CA-7 · Puntos juntos | varias inmersiones en el mismo sitio o muy cerca | se ve el mapa | se agrupan indicando cuántas son y se puede llegar a cada una, distinguiéndolas por título y autor | Revisión de criterios |
| CA-11 · Sin ratón | un buceador que usa el teclado o un lector de pantalla | quiere llegar a una inmersión | puede hacerlo desde el mapa o, de forma equivalente, desde el feed | RNF-10 |

[Ver la historia completa](docs/backlog/E4-descubrir-inmersiones/HU-44-mapa-publico.md)

**Historia de Usuario 3**

**HU-57 — Vista previa para el visitante**

> Como **visitante**, quiero ver una vista previa de la inmersión que me han compartido para decidir si me registro.

- **Épica:** E6 — Compartir · **Requisitos:** RF-46
- **Valor:** es la puerta de entrada para quien no conoce la aplicación: enseña lo justo para invitar a registrarse sin exponer el resto del contenido.
- **Dependencias:** compartir una inmersión (HU-53 y HU-54), llegar a la ficha tras identificarse (HU-58) y el aviso de inmersión no disponible (HU-59).

Criterios de aceptación principales (6 de 11):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Ver la vista previa | una persona sin sesión con el enlace de una inmersión disponible | lo abre | ve el título, la primera imagen y el país | RF-46 |
| CA-2 · Invitación | un visitante en la vista previa | la mira | se le invita a registrarse o iniciar sesión para ver la ficha completa | RF-46 |
| CA-3 · Nada más | un visitante en la vista previa | la recorre | no ve otros datos, otras fotos, el vídeo, el punto ni el autor | RF-46 |
| CA-4 · Resto protegido | un visitante en la vista previa | intenta llegar a otro contenido | se le pide iniciar sesión o registrarse | RF-7 |
| CA-5 · Sin imagen | una inmersión sin fotos | el visitante abre el enlace | ve el título, el país y una imagen genérica | RF-46 |
| CA-11 · Fallo de carga | una vista previa que no se puede cargar | el visitante abre el enlace | ve un aviso y puede reintentarlo; no se le dice que la inmersión no está disponible | Revisión de criterios |

[Ver la historia completa](docs/backlog/E6-compartir/HU-57-vista-previa-visitante.md)

---

## 6. Tickets de Trabajo

> Documenta 3 de los tickets de trabajo principales del desarrollo, uno de backend, uno de frontend, y uno de bases de datos. Da todo el detalle requerido para desarrollar la tarea de inicio a fin teniendo en cuenta las buenas prácticas al respecto. 

**Ticket 1**

**Ticket 2**

**Ticket 3**

---

## 7. Pull Requests

> Documenta 3 de las Pull Requests realizadas durante la ejecución del proyecto

**Pull Request 1**: [Entrega 1: PRD, backlog, base técnica y especificaciones del MVP (#31)](https://github.com/LIDR-academy-temp/AI4Devs-finalproject/pull/31)

Primera entrega, de la rama `feature/entrega-1-ogm` a `main`, con 17 commits. Recoge todo lo anterior a implementar funcionalidades:

- **Producto**: el PRD del MVP con sus épicas E1 a E9 y sus requisitos, el alcance, las 79 historias de usuario del MVP y el backlog, con 788 criterios de aceptación.
- **Base técnica** (cambio `add-technical-foundation`, archivado): el workspace de pnpm con `frontend/` (Next.js) y `backend/` (NestJS y Prisma), PostgreSQL en Docker Compose, la interfaz en español e inglés y las pruebas con Jest, Vitest, Playwright y axe, todo comprobado con `pnpm verify`.
- **Especificaciones**: los 13 cambios de OpenSpec que especifican todas las épicas del MVP, con 253 tareas. Están aprobados, pero sin implementar.
- **Asistente y entregables**: `AGENTS.md`, la skill `/commit`, este readme y `prompts.md`.

Todavía no incluye funcionalidad de negocio: se implementará en las siguientes pull requests, un cambio de OpenSpec tras otro.

**Pull Request 2**

**Pull Request 3**

