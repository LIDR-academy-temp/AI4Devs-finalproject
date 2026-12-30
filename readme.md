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

Los buceadores no tienen un lugar sencillo y centralizado donde **guardar el historial de sus inmersiones**, **revisarlas cuando quieran** y **verlas en un mapa**. Tampoco tienen una forma fácil de **compartirlas** ni de **descubrir dónde han buceado otros** cuando preparan sus próximas inmersiones o viajes.

ScubaLog resuelve esto dando un espacio donde poder registrar sus inmersiones, compartirlas por redes sociales o ver inmersiones de otros usuarios para próximas inmersiones o viajes. Además, muestra estas inmersiones en un mapa para ver posibles destinos.

**Usuarios:**

| Rol | Qué puede hacer |
|---|---|
| **Buceador** (usuario registrado) | Registra sus inmersiones y decide en cada una si es pública o privada. Explora las inmersiones públicas de otros y comparte las suyas públicas. En la fase 2, también les da "me gusta" y las guarda como favoritas. |
| **Administrador** (fase 2) | Oculta, vuelve a mostrar o elimina inmersiones **públicas**; no puede ver las privadas de otros. Consulta usuarios y los bloquea o desbloquea. El rol lo asigna el equipo fuera de la aplicación. Además puede usar la aplicación como cualquier buceador. |
| **Visitante** (no registrado) | Se registra o inicia sesión. Solo puede ver la **vista previa pública** (título, primera imagen y país) de una inmersión que le han compartido. |

**Buceador objetivo del MVP:** quien quiere registrar sus inmersiones a partir de ahora. Sin importar logs, un historial largo tendría que introducirse a mano.

- **Qué introduce el usuario:** Registra inmersiones con su localización, centro de buceo (opcional), duración, profundidad máxima y tipo de gas usado. Opcionalmente, puede añadir fotos y, en la fase 2, un enlace a un vídeo de la inmersión en YouTube o Vimeo.

- **Qué le devuelve el sistema:** Un listado de las inmersiones del usuario y un mapa (MapLibre, con datos de OpenStreetMap) con las inmersiones realizadas.

**Propuesta de valor:**

- **Para el buceador:** su diario de inmersiones siempre a mano en el móvil, con fotos y ubicación en el mapa, y con control sobre qué es público y qué es privado.
- **Para descubrir destinos:** un feed y un mapa con inmersiones reales de otros buceadores, filtrables por país, que sirven como inspiración para el próximo viaje.
- **Para compartir:** la inmersión se envía por WhatsApp o Facebook con título, foto y país. Para ver la ficha completa hay que registrarse, lo que puede atraer nuevos usuarios.

### **1.2. Características y funcionalidades principales:**

El producto se construye en **dos fases** (§4.3 del PRD): un **MVP** con el ciclo principal (registrar, descubrir y compartir) y una **fase 2** con lo que se ha aplazado para ganar tiempo. **Todavía no están implementadas:** el proyecto tiene hecha la base técnica y especificadas las dos fases.

**MVP**

| Área | Qué permite |
|---|---|
| **Cuenta y acceso** | Registrarse e iniciar sesión con email y contraseña, y elegir un nombre de usuario único y un nombre visible. Quien quiera borrar su cuenta lo pide por correo y el equipo la borra con todos sus datos mediante un comando del servidor. |
| **Registro de inmersiones** | Crear, editar y eliminar inmersiones. Son obligatorios el título, la ubicación, el país, la fecha, la duración, la profundidad máxima, el tipo de gas (Aire, Nitrox o Trimix) y la visibilidad. Son opcionales la hora, el centro de buceo, el compañero, las notas y hasta 5 imágenes (JPEG o PNG, de hasta 5 MB cada una). |
| **Ubicación** | Buscar un lugar por su nombre y ajustar el punto en el mapa. El país se propone a partir del lugar y el buceador lo puede elegir o corregir. |
| **Mis inmersiones** | Listado, mapa y ficha detallada de cada inmersión. |
| **Descubrir** | Feed con las inmersiones públicas de otros, con filtro por país, mapa público y ficha de las inmersiones de otros. |
| **Compartir** | Compartir las inmersiones públicas propias por WhatsApp y Facebook. Sin sesión solo se ve una vista previa con el título, la primera imagen y el país. |
| **Idiomas** | Interfaz en español e inglés. El contenido que escriben los usuarios no se traduce. |

**Fase 2**

| Área | Qué añade |
|---|---|
| **Cuenta y acceso** | Entrar con Google, recuperar la contraseña, cambiar el nombre visible y darse de baja desde la aplicación. |
| **Registro de inmersiones** | Fotos HEIC, un enlace de vídeo de YouTube o Vimeo, y el país calculado con precisión a partir del punto, también mar adentro. |
| **Descubrir** | Filtro por título y búsqueda de usuarios, con la lista de las inmersiones públicas de cada uno. |
| **Interacción social** | Dar «me gusta» y guardar como favoritas las inmersiones de otros. Las favoritas son privadas. |
| **Administración** | Ocultar, volver a mostrar o eliminar inmersiones públicas, y consultar, bloquear o desbloquear usuarios. |
| **Idiomas** | Idioma guardado en la cuenta. |
| **Medición** | Totales semanales de registros, inmersiones creadas, pulsaciones en «compartir» y registros que llegan desde una vista previa. |

**Reglas y calidad:**

- Una inmersión es **pública por defecto**. Si es **privada**, solo la ve su autor; tampoco el administrador.
- Siempre hay una forma de borrar una cuenta y todos sus datos.
- La interfaz es **mobile first** y responsive, para las dos últimas versiones de Chrome, Safari, Firefox y Edge.
- Cumple el nivel **WCAG 2.1 AA** de accesibilidad.

**Fuera de alcance** (ni en el MVP ni en la fase 2), entre otras cosas: importar logs de ordenadores de buceo, subir archivos de vídeo, comentarios, seguir a otros usuarios, notificaciones, compartir en Instagram y aplicaciones móviles nativas.

El detalle está en el [PRD](docs/prd/scubalog-mvp.md), el [alcance](docs/prd/alcance-mvp.md) y las [historias de usuario](docs/prd/historias-usuario.md).

### **1.3. Diseño y experiencia de usuario:**

> Proporciona imágenes y/o videotutorial mostrando la experiencia del usuario desde que aterriza en la aplicación, pasando por todas las funcionalidades principales.

### **1.4. Instrucciones de instalación:**
> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**
> Usa el formato que consideres más adecuado para representar los componentes principales de la aplicación y las tecnologías utilizadas. Explica si sigue algún patrón predefinido, justifica por qué se ha elegido esta arquitectura, y destaca los beneficios principales que aportan al proyecto y justifican su uso, así como sacrificios o déficits que implica.

> **Estado:** la base técnica (interfaz, servidor y base de datos sin modelo de negocio) está implementada. Lo demás de esta sección describe la arquitectura **diseñada** en los cambios de OpenSpec de [`openspec/changes/`](openspec/changes/), que todavía no está implementada. El diagrama muestra el **MVP**. Las piezas de la **fase 2** se indican al final de §2.2.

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
    GUARD["SessionGuard<br/>comprobación de Origin"]
    MOD["Módulos: auth, dives,<br/>photos, discovery, sharing"]
    VIS["visibility.ts<br/>y DiveAccessPolicy"]
    STO["PhotoStorage<br/>(sharp)"]
    CLI["account:delete<br/>(borrado a petición)"]
  end

  DB[("PostgreSQL 18<br/>vía Prisma 7")]
  DISK[("Disco local<br/>UPLOADS_DIR")]

  subgraph Ext["Servicios externos"]
    MAPS["OpenFreeMap (mapas)<br/>Photon (lugares y país)"]
    SOCIAL["WhatsApp · Facebook"]
  end

  UI -->|"HTML y navegación"| SSR
  UI -->|"fetch /api/* (cookie de sesión)"| PX
  SSR -->|"BACKEND_URL + cookie reenviada"| GUARD
  PX --> GUARD --> MOD
  MOD --> VIS
  MOD --> STO --> DISK
  MOD -->|"Prisma"| DB
  CLI --> DB
  CLI -->|"borra los ficheros"| STO
  UI -->|"mapa, búsqueda de lugares y país"| MAPS
  UI -->|"wa.me · sharer.php"| SOCIAL
  SOCIAL -.->|"leen las etiquetas Open Graph"| SSR
```

**Patrón.** Es una aplicación web de **dos capas desacopladas**, cada una en su paquete de un monorepo pnpm:

- **Next.js solo como interfaz.** Pinta las pantallas en el servidor y no contiene lógica de negocio. Las llamadas del navegador a `/api/*` pasan por `proxy.ts`, que las reenvía al backend. Así el navegador solo habla con un origen, y las cookies `HttpOnly` y la comprobación de `Origin` funcionan sin CORS. Las pantallas que se generan en el servidor no pasan por `proxy.ts`: llaman directamente a `BACKEND_URL` y reenvían la cookie de la petición.
- **NestJS como API REST** organizada en módulos por dominio, al estilo de una arquitectura por capas (controlador → servicio → Prisma). Todas las reglas de negocio y de permisos viven aquí.
- Las reglas que más se repiten están en **un único punto**:
  - la definición de qué inmersiones puede ver cada persona (`visibility.ts`), que usan el feed, el mapa, las fotos y los enlaces compartidos (y, en la fase 2, las favoritas y la búsqueda de usuarios);
  - el acceso a los ficheros de imagen (`PhotoStorage`), para poder cambiar de almacenamiento sin tocar el resto;
  - el borrado de una cuenta (`AccountDeletionService`), al que cada módulo añade lo suyo. Lo usa el comando `account:delete` en el MVP y la baja desde la aplicación en la fase 2.

**Por qué esta arquitectura.**

| Beneficio | Detalle |
|---|---|
| Seguridad por construcción | El backend es la única fuente de verdad de los permisos. Una inmersión privada no puede filtrarse por la interfaz, porque la interfaz nunca recibe lo que no puede ver. |
| Un solo lenguaje | TypeScript en las dos capas: las validaciones se duplican con la misma tabla de casos y los tipos se comparten mentalmente. |
| Pantallas rápidas y compartibles | Al pintar en el servidor, el feed muestra los primeros resultados sin esperar a JavaScript (RNF-4), y WhatsApp y Facebook leen las etiquetas Open Graph de la vista previa. |
| Piezas maduras y documentadas | Next.js, NestJS, Prisma y MapLibre tienen mucha documentación, lo que facilita el desarrollo asistido por IA. |

**Sacrificios.**

- **Dos servidores** que desplegar y mantener, en lugar de uno solo con Next.js para todo.
- **Un salto más** en cada petición (navegador → Next.js → NestJS). Con los volúmenes del MVP no se nota.
- **Fotos en el disco local** del backend: obligan a tener disco persistente y a una sola instancia. La capa `PhotoStorage` permite pasar a un almacenamiento de objetos más adelante.
- **Monolito modular**, no microservicios: más simple, pero todo escala junto.

### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| **Interfaz web** | Next.js 16 (App Router), React 19, TypeScript 6, Tailwind CSS, shadcn/ui | Pantallas *mobile first* y accesibles (WCAG 2.1 AA). Grupos de rutas: `(auth)` sin sesión, `(app)` con sesión y `(shared)` para la ficha que sin sesión es la vista previa. En la fase 2, `/admin` solo para administradores. |
| **Idiomas** | next-intl, `Intl` | Textos en `messages/es.json` y `en.json`. Idioma elegido por la cookie `NEXT_LOCALE` o el navegador (y, en la fase 2, por la cuenta). Una regla de ESLint propia impide escribir textos sin traducir. |
| **`proxy.ts`** | Next.js | Reenvía al backend (`BACKEND_URL`) las peticiones `/api/*` del navegador y redirige al acceso las rutas protegidas sin cookie. Las pantallas generadas en el servidor llaman a `BACKEND_URL` directamente. |
| **API REST** | NestJS 12 (CommonJS) | Módulos `auth` (email, sesiones y borrado de cuentas), `dives` (inmersiones y lista de países), `photos`, `discovery` (feed y mapa) y `sharing`. |
| **Sesiones** | Tabla `Session`, cookie `scubalog_session` | Sesión opaca guardada como resumen SHA-256, que caduca tras 2 h de inactividad. El `SessionGuard` global la valida en cada petición. |
| **Contraseñas** | argon2id | De 8 a 64 caracteres, con espera de 15 minutos tras 5 fallos por email. |
| **Datos** | PostgreSQL 18, Prisma 7.10 | Modelo relacional con restricciones `CHECK` y claves únicas como segunda barrera tras la validación. |
| **País** | Photon, lista ISO 3166-1 | Photon propone el país del lugar buscado o del punto marcado, y el buceador lo puede elegir o corregir. El servidor solo comprueba que el código es válido. El nombre se traduce con `Intl.DisplayNames`. |
| **Imágenes** | sharp, Multer | Convierte JPEG y PNG en dos versiones JPEG sin metadatos (2048 y 640 px) y genera la imagen de 1200 × 630 de la vista previa. Se sirven siempre a través de la API, que comprueba los permisos. |
| **Mapas** | MapLibre GL JS (`maplibre-gl`, `react-map-gl`), OpenFreeMap, Photon, `supercluster` | Marcar el punto, buscar lugares, mapas propios y público con puntos agrupados. Datos de OpenStreetMap, sin clave ni cuenta de pago. |
| **Compartir** | `wa.me`, `sharer.php`, Open Graph | Compartir sin SDK ni permisos, con vista previa de título, primera foto y país. |
| **Borrado de cuentas** | `AccountDeletionService`, comando `account:delete` | Borra en una transacción la cuenta, sus sesiones, sus inmersiones y sus fotos, y después los ficheros del disco. El equipo lo ejecuta cuando un usuario lo pide a `SUPPORT_EMAIL`. |

**Piezas de la fase 2:**

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| **Google** | Passport, `state` y PKCE | Registro e inicio de sesión con Google. La cuenta se identifica por el email verificado. |
| **Correo** | Nodemailer, SMTP de Gmail | Correo de recuperación de contraseña. En desarrollo y pruebas se escribe en el log. |
| **País calculado** | PostGIS 3.5, Natural Earth | `ST_Covers` sobre los polígonos de países ajustados a ISO 3166-1 y, en el mar, el país más cercano. |
| **Fotos HEIC** | heic-convert | Convierte las fotos HEIC del iPhone a JPEG antes de procesarlas. |
| **Vídeo** | YouTube (`youtube-nocookie`) y Vimeo (`dnt`) | Reproductor incrustado que no se carga hasta que se pulsa. |
| **Búsqueda** | `unaccent`, `pg_trgm` | Filtro por título y búsqueda de usuarios sin mayúsculas ni acentos, con índices de trigramas. |
| **Módulos nuevos** | NestJS | `social` («me gusta» y favoritas), `admin` (con `AdminGuard`), `metrics` y la parte de `auth` de Google, recuperación y baja. |
| **Medición** | Tabla `WeeklyMetric`, script `metrics:weekly` | Totales semanales anónimos, sin analítica de terceros. |

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

> Representa la estructura del proyecto y explica brevemente el propósito de las carpetas principales, así como si obedece a algún patrón o arquitectura específica.

El repositorio es un **monorepo con workspaces de pnpm**: `frontend` y `backend` son dos paquetes independientes que comparten la configuración base de TypeScript, ESLint y Prettier. El trabajo sigue un **desarrollo guiado por especificaciones** con OpenSpec: cada funcionalidad se especifica en un cambio (propuesta, especificaciones, diseño y tareas) antes de escribir código.

```
.
├── docs/
│   ├── prd/                  PRD (MVP y fase 2), alcance e historias de usuario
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
    PG[("Docker Compose<br/>postgres:18<br/>127.0.0.1:5432")]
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
  - variables obligatorias en producción, entre otras `APP_ORIGIN` y `SUPPORT_EMAIL`, la dirección a la que se pide el borrado de una cuenta. Los secretos nunca se guardan en el repositorio;
  - tras desplegar, aplicar las migraciones;
  - un acceso al servidor para ejecutar `account:delete` cuando un usuario pida borrar su cuenta;
  - en la **fase 2** se añaden PostGIS (imagen `postgis/postgis:18-3.5`) con la carga de países `geo:load`, `COOKIE_SECRET` y las credenciales de Google, la configuración SMTP de Gmail (`MAIL_TRANSPORT=smtp`) y la asignación del primer administrador con `admin:set-role`.
- **Comprobación antes de integrar**: `pnpm verify` ejecuta el formato, los tipos, el lint, la construcción y todas las pruebas.

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

Prácticas **diseñadas** en los cambios de OpenSpec (todavía no implementadas, salvo la gestión de secretos). Las marcadas con *(fase 2)* llegan después del MVP:

| Práctica | Cómo se aplica |
|---|---|
| **Contraseñas** | Hash argon2id. De 8 a 64 caracteres. Nadie, tampoco el administrador, puede verlas, y las respuestas de la API nunca incluyen el hash. |
| **Sesiones** | Token opaco aleatorio. En la base de datos solo se guarda su resumen SHA-256. Cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción, que caduca tras 2 h de inactividad. En la fase 2, recuperar la contraseña o vincular Google cierra las demás sesiones. |
| **Fuerza bruta** | Espera de 15 minutos tras 5 intentos fallidos por email. El mensaje de error es el mismo exista o no la cuenta, para no revelar qué emails están registrados. |
| **CSRF** | Toda petición que no es `GET` debe llevar un `Origin` igual a `APP_ORIGIN`, además de `SameSite=Lax`. |
| **Google OAuth** *(fase 2)* | `state` y PKCE en una cookie firmada con `COOKIE_SECRET`. La cuenta se identifica solo por el email verificado por Google. |
| **Redirecciones** | El destino tras entrar (`next`) solo se acepta si es una ruta de la propia aplicación: se rechazan `//evil.com`, `/\evil.com` y direcciones absolutas. |
| **Permisos en el servidor** | Una única definición de visibilidad, `visibility.ts`, y una prueba estática que falla si una consulta de descubrimiento no la usa. Una inmersión privada da **exactamente el mismo 404** que una que no existe, también para el administrador. |
| **Administración** *(fase 2)* | Las rutas de `/api/admin` responden 404, como si no existieran, a quien no es administrador. El rol solo se asigna con un script del servidor. |
| **Imágenes** | Nunca desde una carpeta pública: la API comprueba los permisos en cada petición. Se eliminan los metadatos EXIF y XMP (ubicación y aparato). Sin sesión, solo se entrega la primera foto de una inmersión disponible. |
| **Borrado de datos** | El comando `account:delete` pide escribir el nombre de usuario para confirmar y borra todo o nada en una transacción, incluida la fila de intentos fallidos con el email (RGPD). |
| **Bloqueo** *(fase 2)* | El `SessionGuard` comprueba el bloqueo en cada petición, así que un usuario bloqueado pierde el acceso en todos sus dispositivos en su siguiente acción. |
| **Reautenticación** *(fase 2)* | Darse de baja exige haberse identificado de nuevo, con contraseña o con Google, en los últimos 5 minutos. |
| **Privacidad** | No hay analítica de terceros. En la fase 2, las métricas solo guardarán totales semanales, sin datos personales, y los vídeos usarán los modos sin seguimiento de YouTube y Vimeo y no se cargarán hasta que se pulsen. |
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
- el **borrado de una cuenta** con `account:delete`, que no deja filas ni ficheros del usuario;
- los **flujos de éxito** `C-…` del PRD de principio a fin con Playwright.

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

> Recomendamos usar mermaid para el modelo de datos, y utilizar todos los parámetros que permite la sintaxis para dar el máximo detalle, por ejemplo las claves primarias y foráneas.

Modelo **diseñado** para el **MVP** (cambios `add-email-auth`, `add-dive-records` y `add-dive-photos`). Todavía no está implementado: la base técnica no tiene tablas de negocio. Lo que añade la fase 2 está al final de §3.2.

```mermaid
erDiagram
  User ||--o{ Session : "tiene"
  User ||--o{ Dive : "es autor de"
  Dive ||--o{ DivePhoto : "tiene (máx. 5)"

  User {
    uuid id PK
    string email UK "normalizado, en minúsculas"
    string passwordHash "argon2id"
    string username "tal como se escribió"
    string usernameKey UK "username en minúsculas"
    string displayName
    datetime privacyAcceptedAt
    datetime createdAt
    datetime updatedAt
  }

  Session {
    uuid id PK
    string tokenHash UK "SHA-256 del token"
    uuid userId FK
    datetime createdAt
    datetime lastActivityAt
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
    char2 countryCode "ISO 3166-1, propuesto o elegido"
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
```

`LoginThrottle` no tiene relaciones a propósito: guarda los intentos por email, exista o no la cuenta.

### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

Todos los campos son obligatorios (`NOT NULL`) salvo los marcados como opcionales. Las claves `uuid` se generan con `uuid()`.

**`User`**: una cuenta de ScubaLog (`add-email-auth`).

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `email` | `text` | UNIQUE | Sin espacios y en minúsculas. |
| `passwordHash` | `text` | | argon2id. |
| `username` | `text` | | Como lo escribió el usuario. No se puede cambiar (RF-61). |
| `usernameKey` | `text` | UNIQUE | `username` en minúsculas, para la unicidad sin distinguir mayúsculas. |
| `displayName` | `text` | | Nombre visible. |
| `privacyAcceptedAt` | `timestamp` | | Aceptación del tratamiento de datos (RGPD). |
| `createdAt`, `updatedAt` | `timestamp` | | |

Relaciones: 1:N con `Session` y `Dive`, con `ON DELETE CASCADE`. El comando `account:delete` borra el usuario en una transacción, con sus sesiones, sus inmersiones y sus fotos, y su fila de `LoginThrottle`, que contiene su email (RF-65).

**`Session`**: una sesión iniciada.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `tokenHash` | `text` | UNIQUE | SHA-256 del token de la cookie. El token nunca se guarda. |
| `userId` | `uuid` | FK → `User.id`, CASCADE, índice | |
| `createdAt` | `timestamp` | | |
| `lastActivityAt` | `timestamp` | | Caduca a las 2 h sin actividad. Se renueva como mucho cada minuto. |

**`LoginThrottle`**: intentos fallidos de inicio de sesión. Columnas `email` (PK), `failedAttempts`, `lockedUntil` (opcional) y `updatedAt`.

**`Dive`**: una inmersión (`add-dive-records`).

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `uuid` | PK | Sus direcciones no se pueden adivinar. |
| `authorId` | `uuid` | FK → `User.id`, CASCADE | |
| `title` | `varchar(100)` | | |
| `latitude`, `longitude` | `float` | `CHECK` de rango | Punto marcado en el mapa. |
| `countryCode` | `char(2)` | Código ISO 3166-1 alfa-2 válido | Lo propone Photon a partir del lugar o del punto, y el buceador lo puede elegir o corregir (RF-64). El servidor solo comprueba que el código existe. |
| `date` | `date` | No posterior a hoy en el dispositivo | Fecha civil, sin zona horaria. |
| `time` | `time(0)` | Opcional | |
| `durationMin` | `int` | `CHECK` 1 a 1.440 | Minutos. |
| `maxDepthM` | `decimal(4,1)` | `CHECK` más de 0 a 350 | Metros, con un decimal. |
| `gas` | `enum GasType` | | `AIR`, `NITROX` o `TRIMIX`. |
| `oxygenPct`, `heliumPct` | `int` | Opcionales, `CHECK` | Nitrox: oxígeno de 22 a 100. Trimix: oxígeno y helio, que sumen 100 como máximo. Aire: ninguno. |
| `diveCenter`, `buddy` | `varchar(100)` | Opcionales | |
| `notes` | `varchar(2000)` | Opcional | Conserva los saltos de línea. |
| `visibility` | `enum Visibility` | Por defecto `PUBLIC` | `PUBLIC` o `PRIVATE`, la decide el autor. |
| `idempotencyKey` | `uuid` | UNIQUE (`authorId`, `idempotencyKey`) | Evita duplicados al pulsar guardar varias veces. |
| `createdAt`, `updatedAt` | `timestamp` | | |

Índices: el orden del listado propio (`authorId, date DESC, time DESC NULLS LAST, createdAt DESC, id DESC`) e índices parciales del feed para las públicas (`add-dive-discovery`).

**`DivePhoto`**: una foto de una inmersión (`add-dive-photos`). Columnas `id` (PK), `diveId` (FK, CASCADE), `position` (UNIQUE con `diveId`: el orden en que se añadieron, y la menor es la de la vista previa), `storageKey` (UNIQUE: prefijo aleatorio de los ficheros `display.jpg` y `thumb.jpg` en el disco), `width`, `height`, `idempotencyKey` (UNIQUE con `diveId`) y `createdAt`. Como máximo 5 por inmersión.

**Lo que añade la fase 2:**

| Cambio | Tablas y columnas |
|---|---|
| `add-google-sign-in` | `User.passwordHash` pasa a opcional (cuentas solo con Google). `User.googleLinkedAt`. Tabla `PendingGoogleSignup` (`id`, `tokenHash` UNIQUE, `email`, `suggestedDisplayName`, `expiresAt` a los 30 minutos, `createdAt`), sin relaciones: es un registro a medias. |
| `add-account-management` | Tabla `PasswordResetToken` (`id`, `userId` FK UNIQUE con CASCADE, `tokenHash` UNIQUE, `expiresAt` a la hora, `createdAt`). `Session.reauthenticatedAt`, porque la baja exige haberse identificado en los últimos 5 minutos. |
| `add-precise-country` | Extensión PostGIS y tabla `country_area` (`id`, `iso_code`, `geom` `geography(MultiPolygon, 4326)` con índice GiST), con los polígonos de Natural Earth 1:10m ajustados a ISO 3166-1. Se carga con `geo:load`. |
| `add-dive-video` | `Dive.videoProvider` (`YOUTUBE` o `VIMEO`), `Dive.videoId` y `Dive.videoHash` (vídeos no listados de Vimeo), opcionales y con un `CHECK` de los dos o ninguno. |
| `add-discovery-search` | Extensiones `unaccent` y `pg_trgm`, la función `f_normalize` e índices GIN de trigramas sobre el título y los nombres. |
| `add-social-interactions` | Tablas `DiveLike` y `DiveFavorite`, con clave primaria (`userId`, `diveId`) y las dos FK con CASCADE. Pasar una inmersión a privada u ocultarla no borra filas. |
| `add-administration` | `User.role` (`USER` o `ADMIN`, solo con `admin:set-role`), `User.blockedAt` y `Dive.hiddenAt`, independiente de `visibility`. |
| `add-language-preference` | `User.locale` (`es` o `en`, por defecto `en`). |
| `add-usage-metrics` | Tabla `WeeklyMetric` con clave (`weekStart`, `metric`) y `count`. Sin relaciones ni datos personales, así que borrar una cuenta no la modifica. |

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

Tres rutas del ciclo principal: **registrar** una inmersión, **descubrir** las de otros y **ver sin sesión** una que te han compartido. Son las **diseñadas** para el MVP en los cambios `add-dive-records`, `add-dive-discovery` y `add-dive-sharing`. Todavía no están implementadas. Las dos primeras requieren sesión; la tercera es pública.

```yaml
openapi: 3.1.0
info:
  title: ScubaLog API
  version: 0.1.0
  description: >
    API REST del backend de ScubaLog. Todas las rutas requieren la cookie de
    sesión salvo las de /public, que sirven la vista previa de una inmersión
    compartida a quien no tiene sesión. Las que no son GET exigen además una
    cabecera Origin igual a la de la aplicación.
servers:
  - url: http://localhost:3000/api
    description: Local, a través del proxy de la interfaz
security:
  - session: []   # por defecto; las rutas de /public lo anulan con security: []

paths:
  /dives:
    post:
      summary: Crear una inmersión
      description: >
        Crea una inmersión del usuario de la sesión. El país lo envía la
        interfaz, propuesto por Photon o elegido por el buceador, y el
        servidor solo comprueba que es un código ISO 3166-1 válido. Repetir
        la petición con la misma Idempotency-Key devuelve la inmersión ya
        creada sin duplicarla.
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
              countryCode: ES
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
          description: >
            Datos no válidos (VALIDATION, con un código por campo), o falta la
            cabecera Idempotency-Key o no es un UUID (INVALID_IDEMPOTENCY_KEY).
            En los dos casos no se crea nada.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
              examples:
                validation:
                  value:
                    code: VALIDATION
                    fields: { title: REQUIRED, countryCode: INVALID_COUNTRY }
                idempotencyKey:
                  value: { code: INVALID_IDEMPOTENCY_KEY }
        '401': { $ref: '#/components/responses/Unauthorized' }

  /feed:
    get:
      summary: Feed de inmersiones públicas de otros
      description: >
        Inmersiones públicas de otros usuarios, de la fecha de inmersión más
        reciente a la más antigua. Paginado por cursor de 20 en 20. En la
        fase 2 se excluyen también las ocultas y las de autores bloqueados,
        y se añade el filtro por título (q).
      parameters:
        - name: country
          in: query
          description: Código ISO 3166-1 del país
          schema: { type: string, pattern: '^[A-Z]{2}$' }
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

  /public/dives/{id}:
    get:
      summary: Vista previa pública de una inmersión compartida
      description: >
        Ruta pública, sin sesión: la usan la página de la vista previa y las
        etiquetas Open Graph que leen WhatsApp y Facebook. Devuelve
        exactamente cuatro campos y nada más. Una inmersión privada,
        eliminada, de una cuenta borrada o que no existe da la misma
        respuesta 404, para no confirmar nada.
      security: []
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        '200':
          description: La inmersión está disponible
          content:
            application/json:
              schema: { $ref: '#/components/schemas/PublicDivePreview' }
              example:
                title: Blue Hole
                countryCode: EG
                firstPhotoId: 9b1e5c3d-2a4f-4e8b-8c7d-6f0a1b2c3d4e
                ogVersion: 1a2b3c4d
        '404':
          description: >
            No disponible (DIVE_UNAVAILABLE). Misma respuesta para una
            privada, una eliminada, la de una cuenta borrada y una que no
            existe.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
              example: { code: DIVE_UNAVAILABLE }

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
      required: [title, latitude, longitude, countryCode, date, durationMin, maxDepthM, gas, visibility, clientUtcOffsetMinutes]
      properties:
        title: { type: string, minLength: 1, maxLength: 100 }
        latitude: { type: number, minimum: -90, maximum: 90 }
        longitude: { type: number, minimum: -180, maximum: 180 }
        countryCode: { type: string, pattern: '^[A-Z]{2}$', description: 'ISO 3166-1 alfa-2, de la lista de GET /countries' }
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
        clientUtcOffsetMinutes: { type: integer, minimum: -720, maximum: 840 }

    Dive:
      type: object
      description: >
        Lo que se guarda de una inmersión. No incluye clientUtcOffsetMinutes,
        que solo sirve para validar la fecha, ni la clave de idempotencia.
      required: [id, title, latitude, longitude, countryCode, date, time, durationMin, maxDepthM, gas, oxygenPct, heliumPct, diveCenter, buddy, notes, visibility, createdAt, updatedAt]
      properties:
        id: { type: string, format: uuid }
        title: { type: string }
        latitude: { type: number }
        longitude: { type: number }
        countryCode: { type: string, pattern: '^[A-Z]{2}$' }
        date: { type: string, format: date }
        time: { type: [string, 'null'], pattern: '^\d{2}:\d{2}$' }
        durationMin: { type: integer }
        maxDepthM: { type: string, description: 'Metros, con un decimal' }
        gas: { type: string, enum: [AIR, NITROX, TRIMIX] }
        oxygenPct: { type: [integer, 'null'] }
        heliumPct: { type: [integer, 'null'] }
        diveCenter: { type: [string, 'null'] }
        buddy: { type: [string, 'null'] }
        notes: { type: [string, 'null'] }
        visibility: { type: string, enum: [PUBLIC, PRIVATE] }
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

    PublicDivePreview:
      type: object
      description: Exactamente estos cuatro campos; ningún otro dato de la inmersión
      additionalProperties: false
      required: [title, countryCode, firstPhotoId, ogVersion]
      properties:
        title: { type: string }
        countryCode: { type: string, pattern: '^[A-Z]{2}$' }
        firstPhotoId:
          type: [string, 'null']
          format: uuid
          description: Primera foto, que se sirve sin sesión; null si no tiene fotos
        ogVersion:
          type: string
          description: >
            Resumen corto del título, la primera foto y el país. Va en el
            enlace compartido para que WhatsApp y Facebook relean la vista
            previa si cambia alguno.

    Error:
      type: object
      required: [code]
      properties:
        code: { type: string, description: 'Código del error; la interfaz lo traduce' }
        fields:
          type: object
          additionalProperties: { type: string }
          description: 'Código de error por campo, en VALIDATION'
```

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Se han elegido tres historias que recorren el ciclo principal del producto: **registrar** una inmersión, **descubrir** las de otros y **compartir** una para atraer a nuevos buceadores. El backlog completo, con una carpeta por épica, está en [`docs/backlog/`](docs/backlog/README.md).

**Historia de Usuario 1**

**HU-13 — Crear una inmersión**

> Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial.

- **Épica:** E2 — Registro de inmersiones · **Requisitos:** RF-10, RF-64
- **Valor:** es la base del producto: sin inmersiones registradas no hay historial, ni mapa, ni nada que descubrir o compartir.
- **Dependencias:** sesión iniciada (E1) y, para completar el formulario, la ubicación (HU-16 y HU-17), el país (HU-80), el tipo de gas (HU-19) y la visibilidad (HU-25).

Criterios de aceptación principales (6 de 9):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Creación correcta | un buceador con sesión | rellena título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad, y guarda | se crea una inmersión suya con esos datos | RF-10, RF-64 |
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
- **Dependencias:** inmersiones públicas ya registradas (E2), el filtro por país del feed (HU-39) y la ficha de una inmersión de otro (HU-45). El filtro por título (HU-40) llega en la fase 2.

Criterios de aceptación principales (6 de 12):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Públicas de otros | inmersiones públicas de otros usuarios | el buceador abre el mapa público | ve un punto por cada una | RF-35 |
| CA-2 · Mismas exclusiones que el feed | inmersiones propias, ocultas o de usuarios bloqueados | se abre el mapa público | no aparecen (ocultas y bloqueados, en la fase 2) | RF-35, RF-29 |
| CA-4 · Abrir la ficha | un punto del mapa | el buceador lo pulsa | se abre la ficha de esa inmersión | RF-35 |
| CA-5 · Filtros | un buceador en el mapa público | filtra por país (o por título, en la fase 2) | solo ve los puntos que cumplen, con las mismas reglas que en el feed | RF-35 |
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

Los tres tickets salen del cambio de OpenSpec [`add-dive-records`](openspec/changes/add-dive-records/) del MVP y cubren, capa a capa, la funcionalidad central: **crear una inmersión con su país**. Se desarrollan en este orden, porque cada uno se apoya en el anterior. Cada ticket corresponde a una o varias tareas de `tasks.md`, y su detalle técnico está en `design.md` y en `specs/`.

**Ticket 1**

**SCL-DB-01 · Modelo `Dive` y migración `add-dive-records`**

| Campo | Valor |
|---|---|
| **Tipo** | Base de datos |
| **Prioridad** | Alta. Bloquea los tickets 2 y 3 |
| **Épica e historias** | E2 — Registro de inmersiones · HU-13, HU-14, HU-15, HU-19, HU-20, HU-80 |
| **Requisitos** | RF-10, RF-11, RF-12, RF-15, RF-64 |
| **Cambio y tareas** | `add-dive-records`, tarea 2.1 (design §3) |
| **Depende de** | `add-email-auth` implementado (tabla `User`) |

**Descripción.** Como equipo, necesitamos guardar las inmersiones en PostgreSQL con restricciones en la propia base de datos, para que ningún dato no válido llegue a guardarse aunque falle o se salte la validación del servidor.

**Alcance.**
- Añadir a `backend/prisma/schema.prisma` el modelo `Dive` y los enumerados `GasType` (`AIR`, `NITROX`, `TRIMIX`) y `Visibility` (`PUBLIC`, `PRIVATE`), con los campos de §3.2.
- Relación `Dive.authorId` → `User.id` con `onDelete: Cascade`, y `dives Dive[]` en `User`.
- Unicidad `@@unique([authorId, idempotencyKey])` para la idempotencia, e índice `@@index([authorId, date])`.
- Restricciones `CHECK` en la migración. Prisma no las modela, así que se crea la migración con `prisma migrate dev --create-only --name add-dive-records` y se añaden a mano al SQL:

  ```sql
  ALTER TABLE "Dive"
    ADD CONSTRAINT dive_latitude_range   CHECK (latitude  BETWEEN -90  AND 90),
    ADD CONSTRAINT dive_longitude_range  CHECK (longitude BETWEEN -180 AND 180),
    ADD CONSTRAINT dive_duration_range   CHECK ("durationMin" BETWEEN 1 AND 1440),
    ADD CONSTRAINT dive_depth_range      CHECK ("maxDepthM" > 0 AND "maxDepthM" <= 350),
    ADD CONSTRAINT dive_gas_mix CHECK (
      (gas = 'AIR'    AND "oxygenPct" IS NULL AND "heliumPct" IS NULL) OR
      (gas = 'NITROX' AND "heliumPct" IS NULL AND ("oxygenPct" IS NULL OR "oxygenPct" BETWEEN 22 AND 100)) OR
      (gas = 'TRIMIX' AND ("oxygenPct" IS NULL OR "oxygenPct" BETWEEN 1 AND 100)
                      AND ("heliumPct" IS NULL OR "heliumPct" BETWEEN 1 AND 100)
                      AND coalesce("oxygenPct", 0) + coalesce("heliumPct", 0) <= 100)
    );
  ```
- Regenerar el cliente con `pnpm --filter backend generate`.

**Fuera de alcance.** La validación de la lista de países (el servidor comprueba el código contra `iso-3166-1.ts` en el ticket 2) y los índices del feed (`add-dive-discovery`). Las columnas de vídeo, ocultación y PostGIS son de la fase 2.

**Criterios de aceptación.**
- La migración se aplica sobre una base de datos vacía y sobre una con usuarios, sin tocar sus datos.
- Un `INSERT` directo con una profundidad de 351, una duración de 0, una latitud de 91, porcentajes con `AIR` o una mezcla Trimix que sume más de 100 falla con la restricción correspondiente.
- Dos inmersiones del mismo autor con la misma `idempotencyKey` violan la unicidad (`P2002` en Prisma). Con autores distintos, se aceptan.
- Al borrar un `User`, se borran sus inmersiones.
- `visibility` vale `PUBLIC` si no se indica.

**Pruebas.** Prueba e2e en `backend/test/` contra la base de datos local: la base de datos rechaza la profundidad de 351 sin pasar por la validación del servidor, y el borrado en cascada desde `User` funciona. Los casos límite que sí son válidos (350,0 m, 1.440 min, Nitrox al 22 %, Trimix que suma 100) se insertan sin error.

**Hecho cuando.** La migración está versionada en `backend/prisma/migrations/`, el cliente se genera sin errores, `pnpm verify` pasa con la base de datos arrancada y la tarea 2.1 queda marcada en `tasks.md`.

**Ticket 2**

**SCL-BE-01 · `POST /api/dives`: crear una inmersión con validación, país e idempotencia**

| Campo | Valor |
|---|---|
| **Tipo** | Backend |
| **Prioridad** | Alta. Bloquea el formulario |
| **Épica e historias** | E2 — Registro de inmersiones · HU-13, HU-14, HU-15, HU-19, HU-20, HU-80 |
| **Requisitos** | RF-10, RF-11, RF-12, RF-15, RF-64, RNF-7 |
| **Cambio y tareas** | `add-dive-records`, tareas 1.1, 2.2 y 2.3 (design §2, §4 y §5) |
| **Depende de** | Ticket 1 y `add-email-auth` (`SessionGuard` y comprobación de `Origin`) |

**Descripción.** Como buceador con sesión, quiero guardar una inmersión con sus datos para tenerla en mi historial, y que pulsar guardar varias veces o un error de red no me cree inmersiones repetidas.

**Alcance.**
- **Lista de países**: `backend/src/dives/iso-3166-1.ts` con los 249 códigos alfa-2 de ISO 3166-1, incluidos `AQ`, `BQ` y `PF`, y `GET /api/countries` → `200 { countries: string[] }`, con sesión.
- **Validación** en `backend/src/dives/validation/` con funciones propias y puras, sin librerías, que devuelven **todos** los errores a la vez con un código por campo:
  - obligatorios: `title`, `latitude`, `longitude`, `countryCode`, `date`, `durationMin`, `maxDepthM`, `gas`, `visibility` y `clientUtcOffsetMinutes`;
  - los textos se recortan antes de validar: un título solo con espacios es `REQUIRED`, y los opcionales vacíos se guardan como `null`;
  - `countryCode` que no está en la lista → `INVALID_COUNTRY`;
  - `maxDepthM` llega como cadena decimal (`"18.5"`); con más de un decimal → `TOO_MANY_DECIMALS`;
  - fecha y hora no posteriores a «ahora» en el desfase del dispositivo (`clientUtcOffsetMinutes`, de −720 a +840) → `FUTURE_DATE` o `FUTURE_TIME`;
  - reglas del gas: `NITROX_MIN`, `MIX_SUM` y `NOT_ALLOWED_FOR_GAS`.
- **Ruta** `POST /api/dives` en `DivesController`, con la cabecera obligatoria `Idempotency-Key` (UUID):
  - `201 { dive }` al crearla, con el usuario de la sesión como autor (nunca uno que venga en el cuerpo);
  - si la clave ya se usó para ese autor, Prisma devuelve `P2002` y se responde `200 { dive }` con la inmersión ya creada;
  - `400 VALIDATION` con `fields` (ejemplo: `{ "title": "REQUIRED", "countryCode": "INVALID_COUNTRY" }`);
  - `400 INVALID_IDEMPOTENCY_KEY` si falta la cabecera o no es un UUID, comprobado antes de validar el cuerpo y sin crear nada. El servidor no genera una clave por su cuenta, porque un reintento sin clave crearía un duplicado;
  - `401` sin sesión, y el rechazo de la comprobación de `Origin` de E1 para las peticiones que no vienen de la aplicación.
- La respuesta nunca incluye datos de otros usuarios. El contrato está en §4 (`DiveInput` y `Dive`).

**Fuera de alcance.** `GET`, `PUT` y `DELETE` de `/api/dives/:id` (tarea 2.4) y el borrado con la cuenta (tarea 2.5), en otros tickets. El servidor **no** consulta Photon: recibe el país ya elegido.

**Criterios de aceptación.**
- Una petición válida solo con lo obligatorio crea la inmersión y devuelve 201 con su `id` y `countryCode`.
- La misma `Idempotency-Key` dos veces crea **una sola** inmersión y la segunda respuesta es 200 con la misma.
- Sin país → `countryCode: REQUIRED`; con `"XX"` → `INVALID_COUNTRY`; con `"AQ"` se acepta.
- Una petición con varios errores los devuelve todos en `fields`, no solo el primero.
- Una fecha de mañana en el desfase del dispositivo se rechaza, y la de hoy en UTC+14 se acepta.
- Sin `Idempotency-Key`, o con `abc` en lugar de un UUID, la respuesta es 400 `INVALID_IDEMPOTENCY_KEY` y no se crea nada.
- Sin sesión, 401, y no se crea nada.

**Pruebas.**
- **Jest (unidad)**: cada regla de validación con sus límites (título de 100 y 101 caracteres, 0 y 1.440 minutos, 350,0 y 350,1 m, los desfases −720 y +840, los tres gases), y la lista de 249 códigos únicos.
- **Jest (e2e)** contra la base de datos: creación correcta, solo lo obligatorio, idempotencia, país vacío, no válido y `AQ`, errores por campo, `INVALID_IDEMPOTENCY_KEY` sin cabecera y con un valor que no es un UUID, 401 y `GET /api/countries` con y sin sesión.

**Hecho cuando.** Las pruebas pasan, `pnpm verify` termina sin errores, los códigos de error nuevos están documentados en `design.md` y las tareas 1.1, 2.2 y 2.3 quedan marcadas.

**Ticket 3**

**SCL-FE-01 · Selector de países y país propuesto en el formulario de inmersión**

| Campo | Valor |
|---|---|
| **Tipo** | Frontend |
| **Prioridad** | Alta. Sin país no se puede guardar una inmersión |
| **Épica e historias** | E2 — Registro de inmersiones · HU-80 (CA-1 a CA-8) |
| **Requisitos** | RF-64, RF-10, RNF-10, RNF-12 |
| **Cambio y tareas** | `add-dive-records`, tarea 4.5 (design §1, §2 y §6) |
| **Depende de** | Ticket 2 (`GET /api/countries`), `LocationPicker` y el `Geocoder` de Photon (tareas 4.2 y 4.4) |

**Descripción.** Como buceador, quiero que se me proponga el país del lugar que busco o marco, y poder elegirlo o corregirlo, para que la inmersión quede en el país correcto aunque el mapa no lo sepa (por ejemplo, mar adentro).

**Alcance.**
- **Componente `CountrySelect`** en `frontend/src/components/`, un `combobox` accesible (shadcn/ui sobre Base UI) en el que se puede escribir para filtrar:
  - opciones de `GET /api/countries`, con el nombre de `new Intl.DisplayNames(locale, { type: 'region' })` y ordenadas con `Intl.Collator(locale)`: `AQ` se muestra como «Antártida» o «Antarctica»;
  - etiqueta y mensajes desde `messages/es.json` y `messages/en.json`; la propiedad de texto nueva se añade a `eslint-rules/no-untranslated-text.mjs`;
  - E4 lo reutilizará para el filtro del feed, así que no depende del formulario.
- **Propuesta del país** en `DiveForm`, justo debajo del mapa:
  - **al elegir un resultado de la búsqueda**, se propone su `countrycode`, que Photon devuelve en el mismo resultado, sin otra petición;
  - **al marcar o mover el punto**, tras 300 ms sin cambios, se llama a `Geocoder.reverse(lat, lon)` cancelando la petición anterior con `AbortController`, y se propone el `countrycode` del primer resultado;
  - **sin propuesta** (mar adentro, sin resultado o 5 s sin respuesta), el campo queda como estaba; si estaba vacío, aparece «Elige el país de la inmersión»;
  - **si Photon falla**, se avisa de que no se ha podido proponer el país, sin bloquear el formulario ni perder lo escrito;
  - **corregir**: lo que elige el buceador se respeta; si después mueve el punto a un sitio sin propuesta, se conserva su elección;
  - cada propuesta se anuncia en una región `aria-live="polite"` («País: España») sin mover el foco.
- El país se envía como `countryCode` en el cuerpo de `POST /api/dives`. El error `INVALID_COUNTRY` o `REQUIRED` del servidor se muestra en el campo, como los demás errores.

**Fuera de alcance.** El mapa y la búsqueda de lugares (tareas 4.2 a 4.4) y el país calculado con PostGIS (fase 2, `add-precise-country`).

**Criterios de aceptación** (HU-80):
- Marcar un punto en Cadaqués propone España antes de guardar (CA-1); elegir «Islas Medas» en la búsqueda propone el país del resultado (CA-2).
- Un punto mar adentro no propone nada y pide elegir el país (CA-3).
- Elegir otro país lo cambia y es el que se guarda (CA-4); intentar guardar sin país lo indica junto al resto de campos que faltan (CA-5).
- Con Photon caído, se avisa y se puede elegir de la lista (CA-6).
- La lista tiene los países y territorios de ISO 3166-1, la Antártida incluida, con su nombre y en orden alfabético en español y en inglés (CA-7).
- Mover el punto propone el país del nuevo punto o mantiene el que había (CA-8).
- Se usa entero con el teclado y con un lector de pantalla, y cumple WCAG 2.1 AA a 360, 768 y 1280 px.

**Pruebas.**
- **Vitest**, con `fetch` y el `Geocoder` simulados: la propuesta al buscar y al marcar, la espera de 300 ms y la cancelación, el campo sin propuesta, el aviso si falla y si se agotan los 5 s, la corrección que se conserva al mover el punto, el anuncio en `aria-live`, «Antártida» para `AQ` y el orden de la lista en los dos idiomas.
- **Playwright y axe**, con el proveedor de mapa y el `Geocoder` falsos: crear una inmersión con el país propuesto y otra corrigiéndolo, en los seis proyectos de navegador, sin incumplimientos de axe en el formulario con y sin error de país.
- **A mano**, con OpenFreeMap y Photon reales: «Islas Medas», un punto en Cadaqués y un punto mar adentro, en el móvil y en el escritorio.

**Hecho cuando.** Las pruebas pasan, las traducciones están completas en los dos idiomas (sin textos sin traducir), `pnpm verify` termina sin errores y la tarea 4.5 queda marcada.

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

