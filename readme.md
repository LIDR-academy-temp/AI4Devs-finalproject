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

> **Cómo está organizado este fork.** El producto vive en el repositorio [`rene2bcore/RepoGitHubMind`](https://github.com/rene2bcore/RepoGitHubMind), que es la fuente de verdad, y entra en este fork bajo [`producto/`](producto/) con `git subtree` en cada entrega ([ADR-0012](producto/docs/adr/0012-dos-repositorios-y-subtree.md)). Este `readme.md` resume y enlaza; el detalle está en [`producto/docs/`](producto/docs/). Los estándares de proceso (specs, trazabilidad, ADR, CI con verificación de documentación y catálogo de mutaciones, revisor adversarial) vienen del Harness-LDIR y están descritos en [`producto/CLAUDE.md`](producto/CLAUDE.md).
>
> **Estado a 2026-09-14, Entrega 1:** documentación técnica completa. Todavía no hay código; empieza en la Entrega 2 con la historia H1.

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

RENE LOPEZ LOPEZ

### **0.2. Nombre del proyecto:**

RepoGitHubMind

### **0.3. Descripción breve del proyecto:**

Biblioteca personal y buscable de repositorios públicos de GitHub. Se pega una URL, el sistema obtiene la metadata de GitHub, la IA lo resume y clasifica en una taxonomía controlada, y se reencuentra después con una búsqueda híbrida en lenguaje natural aunque no se recuerden sus palabras exactas. Multiusuario, con bibliotecas privadas sobre repositorios globales compartidos. Open source de 2BCORE bajo Apache-2.0.

### **0.4. URL del proyecto:**

Pendiente de la Entrega final: URL de demo por Cloudflare Tunnel, o video de 2-3 minutos si no se publica ([`PA-4`](producto/docs/prd.md#10-puntos-abiertos)).

> Puede ser pública o privada, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/).

### 0.5. URL o archivo comprimido del repositorio

https://github.com/rene2bcore/RepoGitHubMind (público). Copia bajo [`producto/`](producto/) en este fork.

> Puedes tenerlo alojado en público o en privado, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/). También puedes compartir por correo un archivo zip con el contenido


---

## 1. Descripción general del producto

> Describe en detalle los siguientes aspectos del producto:

### **1.1. Objetivo:**

Frecuentemente encontramos repositorios interesantes de GitHub navegando por WhatsApp, X, Reddit, Hacker News, blogs, videos y conversaciones con asistentes. Las URLs acaban guardadas de manera informal en chats y notas, y después resulta difícil recordar qué repositorio era, para qué servía, si ya se revisó o instaló, qué licencia tenía, si sigue activo, y qué alternativas existen. El caso de referencia: un chat personal con cientos de URLs de GitHub sin ninguna forma de buscarlas por lo que hacen.

RepoGitHubMind convierte esa lista de enlaces en una **biblioteca inteligente y buscable de software open source**. Valor: no volver a evaluar lo ya descartado, elegir la herramienta adecuada entre lo que ya se conoce, y no apostar por un repositorio abandonado. Para quien desarrolla software o dirige equipos técnicos y colecciona repositorios como parte de su trabajo.

Detalle: [`producto/docs/prd.md`](producto/docs/prd.md). Especificación completa del producto, con MVP-R1 y R2 a R5: [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md).

### **1.2. Características y funcionalidades principales:**

Vertical demostrable de MVP-R1 ([`producto/docs/prd.md`](producto/docs/prd.md) §4):

| # | Funcionalidad | Prioridad |
|---|---|---|
| H1 | **Cuentas y sesión**: registro con email y contraseña, entrar, salir, sesión que sobrevive a recargar. Sin sesión no hay datos | must-have |
| H2 | **Guardar un repositorio por URL**: cualquier variante de `github.com/owner/repo` se normaliza; metadata, README, licencia, topics, lenguajes y releases de GitHub; un repositorio existe una sola vez en la base global aunque lo guarden muchas cuentas; guardar responde antes de que termine la IA | must-have |
| H3 | **Mi biblioteca**: tarjetas compactas (`⭐ · licencia · lenguaje`), estado en nueve valores fijos, favorito, rating y notas **privados**; orden y filtros en la URL. Nada personal es visible desde otra cuenta | must-have |
| H4 | **Análisis de IA cacheado**: resumen de 200 caracteres, propósito, casos de uso, categorías de una taxonomía controlada, tags, madurez y riesgo de abandono como valoración; un análisis por repositorio para todos los usuarios; proveedor reemplazable por configuración; la IA nunca impide guardar | must-have |
| H5 | **Búsqueda híbrida**: texto completo de PostgreSQL más similitud de coseno con pgvector, fusionadas con Reciprocal Rank Fusion; filtros por categoría, lenguaje, licencia, estrellas y estado; cada resultado dice por qué aparece; la búsqueda global nunca incluye datos personales | must-have |
| S1 | Importación masiva desde texto pegado o `.txt` con preview | should-have |
| S2 | Repositorios similares en mi biblioteca y en el corpus global | should-have |

Lo que MVP-R1 incluye y esta vertical deja para después (refresh y Update All con cola, PWA offline, Explore, colecciones), en [`producto/docs/roadmap.md`](producto/docs/roadmap.md).

### **1.3. Diseño y experiencia de usuario:**

> Proporciona imágenes y/o videotutorial mostrando la experiencia del usuario desde que aterriza en la aplicación, pasando por todas las funcionalidades principales.

Pendiente de la Entrega 2 y la final: capturas en `producto/docs/evidencia/` y el video de la demo. El flujo que se demostrará, tal como lo recorrerá Playwright desde la pantalla de registro:

1. Una persona crea una cuenta con email y contraseña y entra directa a su biblioteca vacía, que explica qué es y ofrece pegar la primera URL.
2. Pega `https://github.com/pgvector/pgvector`. En segundos ve el repositorio con estrellas, licencia, lenguaje y última actividad.
3. Poco después aparecen el resumen, el propósito, las categorías y los tags que la IA ha generado.
4. Lo marca como «Revisado» desde la propia tarjeta y le escribe una nota. Otro usuario que guarde el mismo repositorio no ve ni el estado ni la nota.
5. Días después busca «vectores en postgres» y lo encuentra, aunque esas palabras no aparezcan en el nombre.

Diseño mobile first, con navegación inferior en móvil y lateral en escritorio, dark, light y system, y un buscador protagonista en la pantalla de inicio con el placeholder «¿Qué tipo de herramienta necesitas?». Las pantallas se especifican como requisitos «La interfaz SHALL» en [`producto/docs/specs/`](producto/docs/specs/).

### **1.4. Instrucciones de instalación:**
> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

Requisitos: Node.js 24, pnpm 10, Docker, Git. Los comandos de abajo son los decididos y los que CI ya usa; el código que los hace funcionar llega en la Entrega 2 ([H-01](producto/docs/hallazgos.md)).

```bash
git clone https://github.com/rene2bcore/RepoGitHubMind.git
cd RepoGitHubMind
pnpm install --frozen-lockfile                          # instala el monorepo y activa los hooks de git
cp .env.example .env                                    # rellena AUTH_SECRET (openssl rand -base64 32) y AI_API_KEY
docker compose -f docker/docker-compose.yml up -d postgres   # PostgreSQL 16 con pgvector, dos bases: desarrollo y pruebas
pnpm db:migrate                                         # migraciones de Drizzle
pnpm db:seed                                            # taxonomía, usuario de desarrollo y repositorios de ejemplo
pnpm dev                                                # web en http://localhost:3000 y worker
```

Con GNU Make (macOS, Linux, WSL): `make setup` y `make start`. Pruebas: `pnpm test` (Vitest) y `pnpm test:e2e` (Playwright, contra la base de pruebas). Variables de entorno, todas documentadas y sin valores reales, en [`producto/.env.example`](producto/.env.example) y en [`producto/README.md`](producto/README.md). Demo por Cloudflare Tunnel: [`producto/docs/deployment-local.md`](producto/docs/deployment-local.md).

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**
> Usa el formato que consideres más adecuado para representar los componentes principales de la aplicación y las tecnologías utilizadas. Explica si sigue algún patrón predefinido, justifica por qué se ha elegido esta arquitectura, y destaca los beneficios principales que aportan al proyecto y justifican su uso, así como sacrificios o déficits que implica.

```mermaid
C4Container
    title Contenedores de RepoGitHubMind

    Person(usuario, "Persona que colecciona repositorios", "")
    System_Ext(githubapi, "GitHub REST API", "Metadata README licencia topics lenguajes releases")
    System_Ext(ia, "Proveedor de IA", "Reemplazable por configuracion")

    System_Boundary(rgm, "RepoGitHubMind") {
        Container(web, "Web", "Next.js App Router en apps/web puerto 3000", "Pantallas mobile first Auth.js Route Handlers bajo /api/v1 y Server Actions")
        Container(worker, "Worker", "Proceso Node en apps/worker", "Cola en PostgreSQL: fetch de GitHub analisis de IA embeddings")
        ContainerDb(db, "PostgreSQL 16 + pgvector", "Docker", "Relacional texto completo vectores y cola")
    }

    Rel(usuario, web, "Usa", "HTTPS")
    Rel(web, db, "Drizzle", "SQL")
    Rel(worker, db, "Toma trabajos y escribe resultados", "SQL")
    Rel(worker, githubapi, "HTTPS")
    Rel(worker, ia, "HTTPS")
```

**Patrón: monolito modular** ([ADR-0006](producto/docs/adr/0006-monolito-modular.md)) con un worker aparte y **PostgreSQL + pgvector como única infraestructura de datos** ([ADR-0007](producto/docs/adr/0007-postgresql-y-pgvector.md)). Dentro de la aplicación, `UI → servicios de aplicación → dominio → infraestructura`, sin lógica de negocio en componentes React.

**Por qué**: el prompt maestro fija «Time to Market > sobrearquitectura», coste de un VPS, y prohíbe microservicios, Redis, Elasticsearch y vector DB externa en MVP. Una sola cosa que desplegar, respaldar y pagar. **Beneficios**: un `docker compose`, un `pg_dump` diario que lo cubre todo, módulos que pueden convertirse en servicios el día que una métrica real lo pida. **Sacrificios**: web y worker comparten esquema y se despliegan juntos; la búsqueda vectorial en PostgreSQL rinde peor que una vector DB dedicada por encima de cientos de miles de repositorios, que no es el volumen del MVP; y el worker, al ser un proceso aparte, obliga a que guardar responda con la metadata y el resumen llegue después, lo cual es a la vez una limitación y el comportamiento deseado.

Contexto y componentes: [`producto/docs/architecture.md`](producto/docs/architecture.md).

### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

| Componente | Tecnología | Qué hace |
|---|---|---|
| Web (`apps/web`) | Next.js App Router, React, TypeScript strict, Tailwind, shadcn/ui, Lucide | Pantallas mobile first; Auth.js con credenciales y adaptador Drizzle; Route Handlers bajo `/api/v1` que validan con Zod antes de resolver ids; un manejador de errores único que nunca devuelve traza ni SQL |
| Worker (`apps/worker`) | Node, cola en PostgreSQL (`pg-boss` o tabla propia) | Trabajos idempotentes `IMPORT_REPOSITORY`, `ANALYZE_REPOSITORY`, `GENERATE_EMBEDDING`, `REFRESH_REPOSITORY`, `BULK_IMPORT`, con reintentos y backoff |
| `packages/db` | Drizzle ORM, drizzle-kit | Esquema, migraciones, seeds; elige la base según el entorno ([ADR-0003](producto/docs/adr/0003-aislamiento-de-la-base-de-datos-en-pruebas.md)) |
| `packages/github` | GitHub REST API | `GitHubProvider`: metadata, README, topics, lenguajes, licencia, releases; respeta el rate limit; el token nunca sale del servidor |
| `packages/ai` | `AIProvider`, `AIProviderRegistry` | Análisis estructurado validado con Zod y embeddings, con OpenRouter, OpenAI, Anthropic o Google por variables `AI_*`; caché por repositorio; registro de coste ([ADR-0009](producto/docs/adr/0009-proveedor-de-ia-reemplazable.md)) |
| `packages/search` | PostgreSQL FTS + pgvector + RRF | Texto semántico por repositorio, `tsvector`, consulta híbrida |
| `packages/shared` | Zod, TypeScript | Tipos, errores tipados, esquemas compartidos entre web y worker, normalizador de URL |
| PostgreSQL 16 + pgvector | Docker | Usuarios y sesiones, repositorios globales, relaciones privadas, análisis, embeddings, taxonomía, cola, uso de IA |

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

> Representa la estructura del proyecto y explica brevemente el propósito de las carpetas principales, así como si obedece a algún patrón o arquitectura específica.

Monorepo con pnpm workspaces, sin Turborepo mientras no haga falta:

```text
RepoGitHubMind/
  apps/web/         Next.js: app/ (pantallas y Route Handlers), src/modules/ (servicios de aplicación por dominio), src/lib/ (cliente de la API, errores), e2e/, tests/
  apps/worker/      Proceso Node: src/jobs/, src/index.ts, tests/
  packages/db/      Esquema Drizzle, migraciones, seeds, cliente por entorno
  packages/github/  GitHubProvider
  packages/ai/      AIProvider, registro, prompts, esquemas de salida, heurísticas, mapeo de taxonomía
  packages/search/  Texto semántico, tsvector, RRF
  packages/shared/  Tipos, errores tipados, esquemas Zod, normalizador de URL
  packages/config/  eslint, prettier, tsconfig compartidos
  docker/           docker-compose.yml: postgres (pgvector), web, worker
  docs/             PRD, arquitectura, modelo de datos, taxonomía, IA, roadmap, specs, ADR, trazabilidad, runbooks, hallazgos
  scripts/          Lo que CI ejecuta: verificador de documentación, catálogo de mutaciones, pruebas de hooks
  .github/          Workflows de verificación (bloquea) y revisión adversarial (informa)
  .githooks/        pre-commit (rama) y commit-msg (convencional)
```

Los `apps/` y `packages/` se crean con la primera historia de la Entrega 2; `docs/`, `scripts/`, `.github/` y `.githooks/` ya existen y CI los ejecuta desde el primer push.

### **2.4. Infraestructura y despliegue**

> Detalla la infraestructura del proyecto, incluyendo un diagrama en el formato que creas conveniente, y explica el proceso de despliegue que se sigue

```mermaid
flowchart LR
    subgraph dev["Desarrollo local"]
        pg[(postgres + pgvector<br/>Docker)]
        w[web :3000] --> pg
        k[worker] --> pg
    end
    subgraph r1["Demo R1"]
        cf[Cloudflare Tunnel] --> w
    end
    subgraph vps["Hostinger VPS (objetivo, no ejecutado)"]
        dc[docker compose: postgres web worker]
        bk[backups diarios]
        cfp[Cloudflare DNS + HTTPS] --> dc --> bk
    end
```

Desarrollo: `docker compose up -d postgres`, `pnpm db:migrate`, `pnpm dev`. Demo de la Entrega final: la máquina local expuesta por **Cloudflare Tunnel** sin abrir puertos, con `AUTH_URL` del dominio, build de producción y depuración apagada ([`producto/docs/deployment-local.md`](producto/docs/deployment-local.md)). Objetivo de producción: un VPS Ubuntu con Docker Compose, Cloudflare delante, PostgreSQL en el mismo VPS y backups diarios con restauración probada ([`producto/docs/deployment-hostinger.md`](producto/docs/deployment-hostinger.md)). Nada depende de Vercel. Los dos documentos están marcados «no ejecutado nunca» hasta que lo estén.

CI en GitHub Actions desde el primer push: `Verificación` (bloqueante: lint, tipos, formato, auditoría de dependencias, pruebas con recuento contra `CLAUDE.md`, comparación del contrato, verificador de documentación, pruebas de los hooks, catálogo de mutaciones) y `Revisión adversarial` (no bloqueante: Claude lee el diff contra las specs). Hasta que exista código, los jobs de código se omiten con aviso ([H-01](producto/docs/hallazgos.md)).

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

Lo que se protege ante todo son los datos personales de cada cuenta sobre repositorios públicos: notas, estado, rating, tags. **Nunca salen a otro usuario** ([ADR-0008](producto/docs/adr/0008-repository-global-y-userrepository-privada.md)).

| Práctica | Cómo |
|---|---|
| Autorización en el servidor desde la sesión | `getSessionUser()` es la única fuente de identidad; un `userId` del cliente se ignora; toda query sobre `user_repositories` filtra por sesión; un id ajeno responde `404` igual que uno inexistente |
| Ningún error revela traza, SQL ni rutas | Manejador único; `5xx` responde `{ "errors": [{ "message": "Error interno del servidor" }] }`; `DEBUG_HTTP_ERRORS=false` en todos los entornos ([ADR-0004](producto/docs/adr/0004-el-volcado-de-depuracion-va-apagado.md)) |
| Validación de entrada con Zod | Formularios, Route Handlers, salidas de IA y variables de entorno; se valida antes de resolver ids ([ADR-0005](producto/docs/adr/0005-validar-antes-de-resolver.md)) |
| Cookies seguras y CSRF | Auth.js con credenciales |
| Rate limiting | Registro, acceso, guardar repositorio, análisis de IA; respeto al rate limit de GitHub con backoff |
| README de GitHub saneado | Markdown sin `script`, `iframe` ni HTML crudo |
| Uploads `.txt` | Tamaño y MIME validados, nunca ejecutados ni renderizados, no conservados |
| Sin SSRF | Solo se llama a `api.github.com` y al proveedor de IA configurado; nunca a la URL tal como llegó |
| Secretos solo en el servidor | `GITHUB_TOKEN`, `AI_API_KEY`, `AUTH_SECRET`; el verificador de CI rechaza valores reales en `.env.example` |
| Dependencias | `pnpm audit --audit-level=high` en CI y Dependabot semanal; ninguna dependencia nueva sin comprobarla en el registro |

Detalle y qué prueba cubre cada una: [`producto/SECURITY.md`](producto/SECURITY.md) y [`producto/docs/traceability.md`](producto/docs/traceability.md).

### **2.6. Tests**

> Describe brevemente algunos de los tests realizados

No hay pruebas de código todavía (Entrega 1). Lo que sí corre en CI desde el primer push, y **se ha visto fallar a propósito** antes de darlo por bueno:

- `scripts/verificar-docs.mjs`: 10 comprobaciones de que la documentación corresponde con el código y el contrato (enlaces del README, tabla de rutas de `CLAUDE.md` contra `openapi.json`, rutas protegidas con esquema de seguridad, `pipefail` en los workflows, ADR con sus secciones, hallazgos con reproducción, `.env.example` sin secretos).
- `scripts/mutaciones.mjs`: 6 mutaciones que reintroducen defectos (quitar el hook de rama, aflojar el hook de mensaje, quitar `pipefail`, borrar una ruta de la tabla, declarar pública una ruta protegida) y exigen que la comprobación que dice cubrirlas se ponga en rojo **nombrando el motivo**.
- Pruebas de los hooks de git en repositorios desechables: 6 casos de rama, 10 de mensaje, 14 de «todo `fix:` deja una prueba».

La estrategia por capas para la Entrega 2 (unitaria con Vitest para reglas puras, integración contra la base de pruebas por escenario de la spec y con dos cuentas por ruta privada, Playwright para el flujo principal entero a escritorio y a 375 px): [`producto/docs/estrategia-de-pruebas.md`](producto/docs/estrategia-de-pruebas.md).

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

> Recomendamos usar mermaid para el modelo de datos, y utilizar todos los parámetros que permite la sintaxis para dar el máximo detalle, por ejemplo las claves primarias y foráneas.

```mermaid
erDiagram
    users ||--o{ user_repositories : "guarda"
    users ||--o{ sessions : "abre"
    repositories ||--o{ user_repositories : "guardado por"
    repositories ||--o| repository_analyses : "analizado como"
    repositories ||--o| repository_embeddings : "vectorizado como"
    repositories ||--o{ repository_categories : "clasificado en"
    categories ||--o{ repository_categories : ""
    categories ||--o{ categories : "padre de"
    repositories ||--o{ repository_tags : ""
    tags ||--o{ repository_tags : ""
    repositories ||--o{ ai_usage : "coste de"
    repositories ||--o{ background_jobs : "trabajo sobre"

    users {
        uuid id PK
        text email UK "unico ignorando mayusculas"
        text password_hash
        text role "USER | ADMIN"
        timestamptz created_at
    }
    repositories {
        uuid id PK
        bigint github_repository_id UK
        text full_name UK "owner/name en minusculas"
        text description
        text primary_language
        text license "SPDX o null"
        text[] topics
        int stars
        int forks
        boolean archived
        text readme "truncado"
        timestamptz github_pushed_at "ultima actividad"
        timestamptz latest_release_at
        timestamptz metadata_refreshed_at
        tsvector search_vector
    }
    user_repositories {
        uuid id PK
        uuid user_id FK
        uuid repository_id FK
        text status "NEW ... ARCHIVED"
        boolean favorite
        smallint rating "1..5 o null"
        text notes "max 4000"
        text source
        timestamptz saved_at
        timestamptz reviewed_at
    }
    repository_analyses {
        uuid repository_id FK
        text status "PENDING COMPLETED FAILED DISABLED"
        text summary "max 200"
        text purpose
        text[] main_use_cases "max 5"
        text[] advantages "max 3"
        text[] limitations "max 3"
        text maturity
        text abandonment_risk "LOW MEDIUM HIGH UNKNOWN"
        real ai_confidence
        text provider
        text model
        timestamptz ai_analyzed_at
        timestamptz expires_at
    }
    repository_embeddings {
        uuid repository_id PK
        vector embedding
        text model
        text source_hash
    }
    categories {
        uuid id PK
        uuid parent_id FK
        text slug UK
        text name
        text path UK
    }
    repository_categories {
        uuid repository_id FK
        uuid category_id FK
        text origin "AI | ADMIN"
        real confidence
    }
    tags {
        uuid id PK
        text slug UK
        text kind "AI | GITHUB_TOPIC"
    }
    repository_tags {
        uuid repository_id FK
        uuid tag_id FK
    }
    ai_usage {
        uuid id PK
        uuid repository_id FK
        text provider
        text model
        text operation
        int input_tokens
        int output_tokens
        numeric estimated_cost
        boolean success
    }
    background_jobs {
        uuid id PK
        text type
        uuid repository_id FK
        uuid user_id FK
        text status "QUEUED PROCESSING COMPLETED FAILED"
        int attempts
        timestamptz run_after
    }
```

Versión completa, con todas las columnas, `accounts` y `verification_tokens` de Auth.js: [`producto/docs/data-model.md`](producto/docs/data-model.md).

### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

La separación que lo organiza todo: **`repositories` es global** (un repositorio público existe una sola vez aunque lo guarden diez mil cuentas; solo información pública y los resultados de IA, compartidos) y **`user_repositories` es privada** (una fila por cuenta y repositorio; nada sale a otra cuenta).

- **`users`**: `id uuid PK`; `email text NOT NULL`, único sobre `lower(email)` para que la misma persona no se registre dos veces con otras mayúsculas; `password_hash text NOT NULL`; `role text NOT NULL` en `USER | ADMIN`; `created_at`, `updated_at timestamptz NOT NULL`. 1:N con `user_repositories` y `sessions`. `accounts`, `sessions` y `verification_tokens` son las tablas que exige el adaptador de Drizzle para Auth.js.
- **`repositories`**: `id uuid PK`; `github_repository_id bigint UNIQUE NOT NULL` (identificador externo estable); `full_name text UNIQUE NOT NULL` normalizado a minúsculas (`owner/name`); `owner`, `name`, `url text NOT NULL`; `description`, `homepage`, `primary_language`, `license` (SPDX) nullable; `topics text[]`; `languages jsonb`; `stars`, `forks`, `open_issues int NOT NULL`; `archived`, `fork boolean NOT NULL`; `default_branch text`; `readme text` truncado a `AI_MAX_README_CHARS`; `latest_release text`; las fechas separadas `github_created_at`, `github_updated_at`, `github_pushed_at` (base de «última actividad»), `latest_release_at`, `metadata_refreshed_at`; `search_vector tsvector` generado con índice GIN; índices sobre `github_pushed_at`, `stars`, `primary_language`, `license`. 1:N con `user_repositories`, 1:1 con `repository_analyses` y `repository_embeddings`, N:M con `categories` y `tags`.
- **`user_repositories`**: `id uuid PK`; `user_id uuid FK users NOT NULL`; `repository_id uuid FK repositories NOT NULL`; único `(user_id, repository_id)`; `status text NOT NULL` en `NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED`, por defecto `NEW`; `favorite boolean NOT NULL` por defecto `false` (aparte del estado, para no acoplarlos); `rating smallint` nullable, `CHECK 1..5`; `notes text` nullable, máximo 4000; `source`, `source_text`, `custom_title text` nullable; `saved_at timestamptz NOT NULL`, `reviewed_at` nullable, `updated_at`. Índices `(user_id, status)`, `(user_id, favorite)`, `(user_id, saved_at)`.
- **`repository_analyses`**: `repository_id uuid FK UNIQUE` (un análisis vigente por repositorio); `status text NOT NULL` en `PENDING, COMPLETED, FAILED, DISABLED`; `summary text` máximo 200; `purpose text`; `main_use_cases text[]` máximo 5; `installation_summary`, `deployment_type text[]`, `frameworks text[]`, `maturity text`; `advantages`, `limitations text[]` máximo 3; `target_users text[]`; `activity_assessment text`; `abandonment_risk text` en `LOW, MEDIUM, HIGH, UNKNOWN`; `ai_confidence real 0..1`; `provider`, `model text`; `ai_analyzed_at`, `expires_at timestamptz` (TTL).
- **`repository_embeddings`**: `repository_id uuid PK FK`; `embedding vector(N)` con la dimensión del modelo elegido (`PA-3`); `model text`; `source_hash text` del texto vectorizado, para no recalcular; índice HNSW solo cuando el volumen lo justifique.
- **`categories`**: `id uuid PK`; `parent_id uuid FK categories` nullable (jerarquía); `slug text UNIQUE NOT NULL`; `name text NOT NULL`; `path text UNIQUE NOT NULL` (`artificial-intelligence/agents/agent-memory`); `depth int`. Taxonomía controlada sembrada desde [`producto/docs/taxonomy.md`](producto/docs/taxonomy.md). **`repository_categories`**: `(repository_id, category_id)` PK compuesta, `origin text` en `AI | ADMIN`, `confidence real`.
- **`tags`** y **`repository_tags`**: `slug text UNIQUE`, `kind text` en `AI | GITHUB_TOPIC`. Los topics de GitHub no se convierten en categorías.
- **`ai_usage`**: `id uuid PK`; `repository_id uuid FK`; `provider`, `model`, `operation text NOT NULL` (`ANALYSIS | EMBEDDING`); `input_tokens`, `output_tokens int`; `estimated_cost numeric`; `success boolean NOT NULL`; `created_at`. Es lo que responde «cuánto cuesta un repositorio».
- **`background_jobs`**: `id uuid PK`; `type text NOT NULL` en `IMPORT_REPOSITORY, ANALYZE_REPOSITORY, GENERATE_EMBEDDING, REFRESH_REPOSITORY, BULK_IMPORT`; `repository_id`, `user_id uuid FK` nullable; `status text NOT NULL` en `QUEUED, PROCESSING, COMPLETED, FAILED`; `payload jsonb`; `attempts int`; `last_error text`; `run_after timestamptz`; índice `(status, run_after)`. Si `pg-boss` resulta la cola elegida ([ADR-0010](producto/docs/adr/0010-cola-de-trabajos-en-postgresql.md)), la sustituye su propio esquema.

Todas las modificaciones de esquema van por migraciones de Drizzle; nunca SQL manual en producción.

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

Contrato completo en [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json) (seis Route Handlers bajo `/api/v1`), generado desde los esquemas Zod a partir de la Entrega 2 y vigilado en CI ([ADR-0001](producto/docs/adr/0001-el-contrato-se-genera-se-versiona-y-se-vigila-la-deriva.md)). Toda respuesta de éxito va envuelta en `{ data }` y toda de error en `{ errors: [{ message, field?, rule? }] }`. Los tres principales:

```yaml
openapi: 3.1.0
info: { title: RepoGitHubMind API, version: 0.1.0 }
security: [{ session: [] }]           # cookie de sesión de Auth.js; la identidad sale del servidor
paths:
  /api/v1/repositories:
    post:
      summary: Guardar en mi biblioteca un repositorio público de GitHub a partir de su URL
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [url]
              properties:
                url: { type: string, description: Cualquier variante de github.com/owner/repo. Se normaliza }
                source: { type: string, maxLength: 80 }
      responses:
        "201": { description: Guardado. La metadata ya está; el análisis de IA llega después }
        "200": { description: Ya estaba en mi biblioteca; se devuelve sin duplicar }
        "401": { description: Sin sesión }
        "422": { description: La URL no es de GitHub o no se puede normalizar }
        "404": { description: GitHub no conoce ese repositorio, o es privado }
        "429": { description: Rate limit propio o de GitHub }
  /api/v1/repositories/{id}/personal:
    patch:
      summary: Cambiar mi estado, favorito, rating o notas sobre un repositorio
      parameters: [{ name: id, in: path, required: true, schema: { type: string, format: uuid } }]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              minProperties: 1
              properties:
                status: { type: string, enum: [NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED] }
                favorite: { type: boolean }
                rating: { type: [integer, "null"], minimum: 1, maximum: 5 }
                notes: { type: [string, "null"], maxLength: 4000 }
      responses:
        "200": { description: Lo persistido, releído de la base }
        "404": { description: No existe, o pertenece a otra cuenta. Las dos responden igual }
        "422": { description: Estado fuera del dominio, rating fuera de 1..5 o cuerpo vacío. Se valida antes de resolver }
  /api/v1/search:
    get:
      summary: Búsqueda híbrida en lenguaje natural con filtros
      parameters:
        - { name: q, in: query, required: true, schema: { type: string, minLength: 2 } }
        - { name: scope, in: query, schema: { type: string, enum: [library, global], default: library } }
        - { name: category, in: query, schema: { type: string } }
        - { name: language, in: query, schema: { type: string } }
        - { name: license, in: query, schema: { type: string } }
        - { name: minStars, in: query, schema: { type: integer } }
      responses:
        "200": { description: Resultados fusionados por Reciprocal Rank Fusion; con scope=global nunca incluyen datos personales de nadie }
        "422": { description: Consulta vacía o filtro fuera del dominio }
```

Ejemplo:

```http
POST /api/v1/repositories
Content-Type: application/json
Cookie: authjs.session-token=…

{ "url": "https://github.com/pgvector/pgvector", "source": "whatsapp" }
```

```json
HTTP/1.1 201 Created
{
  "data": {
    "id": "6f1c…",
    "repository": {
      "fullName": "pgvector/pgvector", "stars": 19400, "license": "PostgreSQL",
      "primaryLanguage": "C", "githubPushedAt": "2026-09-12T10:04:00Z",
      "analysis": { "status": "PENDING", "aiAnalyzedAt": null }, "categories": []
    },
    "personal": { "status": "NEW", "favorite": false, "rating": null, "notes": null, "savedAt": "2026-09-14T07:00:00Z" }
  }
}
```

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Siete historias en [`producto/docs/backlog/`](producto/docs/backlog/README.md), cada una con criterios DADO/CUANDO/ENTONCES, fuera de alcance y su ticket en Jira (`RGM`). Las tres que sostienen el flujo que se demuestra:

**Historia de Usuario 1** · [RGM-3 · H2 · Guardar un repositorio público por URL con su metadata de GitHub](producto/docs/backlog/RGM-3-guardar-repositorio-por-url.md)

> Como persona que acaba de encontrar un repositorio, quiero pegar su URL y verlo guardado con nombre, descripción, estrellas, licencia, lenguaje y última actividad, para no perderlo y saber de un vistazo qué es.

Criterios de aceptación: dado una URL de GitHub en cualquiera de sus variantes (con `/`, `.git`, query, sin protocolo, mayúsculas), cuando la pego, entonces se normaliza a `owner/repo` y se guarda una sola vez en la base global · dado un repositorio que otra cuenta ya guardó, cuando lo guardo yo, entonces no se vuelve a pedir a GitHub y solo se crea mi relación privada · dado un repositorio que ya está en mi biblioteca, cuando lo vuelvo a pegar, entonces se me dice «Ya está en tu biblioteca» y no se duplica · dado una URL que no es de GitHub, o un repositorio privado o inexistente, cuando la pego, entonces recibo un error humano y no se crea nada · dado que guardo, cuando se completa, entonces veo estrellas, licencia, lenguaje, topics y última actividad basada en `pushedAt`, y la respuesta llega antes de que termine la IA. Fuera de alcance: importación masiva, refresh, repositorios privados.

**Historia de Usuario 2** · [RGM-4 · H3 · Mi biblioteca: estado, favorito, rating y notas privados](producto/docs/backlog/RGM-4-mi-biblioteca.md)

> Como persona con repositorios guardados, quiero ver mi biblioteca como lista o cuadrícula, cambiar el estado de cada repositorio, marcarlo favorito, puntuarlo y escribirle notas, para saber qué ya revisé, qué uso y qué descarté.

Criterios de aceptación: dado mi biblioteca, cuando la abro, entonces veo cada repositorio como tarjeta compacta con nombre, descripción, estrellas, licencia, lenguaje, categorías, última actividad y mi estado · dado un repositorio mío, cuando cambio su estado a uno de los nueve, entonces se refleja al momento; un estado fuera de la lista se rechaza con `422` · dado que lo marco favorito, le pongo rating o nota, entonces solo yo lo veo; otro usuario con el mismo repositorio no ve ninguno de esos datos · dado un id de otra cuenta, cuando intento leerlo o modificarlo, entonces recibo `404` y nada cambia · dado la lista, cuando la ordeno o filtro, entonces se aplica sin recargar y viaja en la URL. Fuera de alcance: colecciones, tags personales, offline.

**Historia de Usuario 3** · [RGM-6 · H5 · Búsqueda híbrida en lenguaje natural con filtros](producto/docs/backlog/RGM-6-busqueda-hibrida.md)

> Como persona con cientos de repositorios guardados, quiero preguntar en lenguaje natural («memoria para agentes», «editor de audio self hosted») y filtrar por categoría, lenguaje, licencia, estrellas y estado, para encontrar lo que guardé aunque no recuerde sus palabras exactas.

Criterios de aceptación: dado una consulta cuyas palabras no aparecen en el nombre ni en la descripción, cuando busco, entonces los repositorios relevantes aparecen igualmente, ordenados por fusión de búsqueda léxica y semántica · dado cada resultado, entonces trae nombre, categoría, estrellas, licencia, actividad y una explicación corta de por qué aparece · dado los filtros, cuando los combino, entonces se aplican y viajan en la URL · dado mi biblioteca, cuando busco en ella, entonces cubre repositorio y mis datos; cuando busco en el corpus global, nunca incluye notas, estados ni tags de otros · dado un repositorio sin embedding todavía, entonces sigue apareciendo por búsqueda léxica. Fuera de alcance: similares, descubrimiento externo, Elasticsearch, vector DB externa.

---

## 6. Tickets de Trabajo

> Documenta 3 de los tickets de trabajo principales del desarrollo, uno de backend, uno de frontend, y uno de bases de datos. Da todo el detalle requerido para desarrollar la tarea de inicio a fin teniendo en cuenta las buenas prácticas al respecto. 

Los tres tickets de la primera historia, H1 · Cuentas y sesión (RGM-2), uno por capa. Heredan los criterios de la historia; su Definition of Done es cómo entregamos. Detalle completo en [`producto/docs/backlog/RGM-2-cuentas-y-sesion.md`](producto/docs/backlog/RGM-2-cuentas-y-sesion.md).

**Ticket 1** · Base de datos · [RGM-9 · H1.1 · Esquema de cuentas y sesiones con Drizzle, migración inicial y base de pruebas aislada](https://ai4devs.atlassian.net/browse/RGM-9) · Talla M

Qué se hace: `packages/db` con el esquema Drizzle de `users`, `accounts`, `sessions`, `verification_tokens` (las que exige el adaptador de Auth.js), con `email` único **ignorando mayúsculas** (índice sobre `lower(email)`), `password_hash`, `role` en `USER | ADMIN`, `created_at`, `updated_at`. Primera migración generada con `drizzle-kit` y `pnpm db:migrate` que la aplica; extensión `vector` habilitada en la misma migración. `docker/docker-compose.yml` con `postgres` (imagen pgvector) y dos bases: `repogithubmind` y `repogithubmind_test`. `DATABASE_URL` en `.env.example` sin valores reales; `.env.test` apunta a la base de pruebas y el runner la fuerza (ADR-0003). Seed de desarrollo con un usuario y contraseña de ejemplo documentada, nunca real.

Definition of Done: migración aplicada desde cero en un contenedor limpio y `pnpm db:migrate` idempotente al repetirla · prueba de integración que pregunta a la conexión viva por `current_database()` y asserta `repogithubmind_test` · comprobación en `scripts/verificar-docs.mjs` de que el cliente elige la base según el entorno, vista fallar intercambiando las ramas del ternario, con su entrada en `scripts/mutaciones.mjs` · `docs/data-model.md` con las columnas reales y fila en `docs/traceability.md` · sin dependencias fuera de `drizzle-orm`, `drizzle-kit`, `postgres`, comprobadas en npm y declaradas en el PR.

**Ticket 2** · Backend · [RGM-10 · H1.2 · Registro con Zod, Auth.js con credenciales, sesión desde el servidor y forma única de error](https://ai4devs.atlassian.net/browse/RGM-10) · Talla L

Qué se hace: `POST /api/v1/auth/register` que valida con Zod (`email`, `password` mínimo 8, `passwordConfirmation` igual), normaliza el email a minúsculas, hashea con `bcrypt` o `argon2`, responde `201 { data: { user } }` y abre sesión; un email repetido con otras mayúsculas responde `422` sobre `email` sin crear nada. Auth.js con proveedor de credenciales y adaptador Drizzle: login, logout y sesión con cookie segura; un fallo de acceso responde igual con email desconocido que con contraseña equivocada. `getSessionUser()` en `packages/shared` como única forma de saber quién pregunta, nunca un `userId` del cliente; toda ruta privada sin sesión responde `401 { errors }` sin datos. Manejador de errores único: `422` con `{ errors: [{ field, rule, message }] }`, `404` y `401` con `{ errors: [{ message }] }`, `5xx` con `{ errors: [{ message: "Error interno del servidor" }] }` sin traza, SQL ni rutas (ADR-0004). Errores tipados `AuthorizationError`, `ValidationError`. Contrato: esquemas Zod registrados con `zod-to-openapi`; `pnpm openapi:generate` reescribe `docs/api/openapi.json` y `pnpm openapi:check` compara (ADR-0001). Rate limiting en registro y acceso.

Definition of Done: una prueba de integración por escenario de `docs/specs/auth/spec.md`, citando el requisito en la cabecera · prueba que provoca un `500` real y comprueba que el cuerpo no contiene el mensaje de la excepción ni SQL · `openapi:check` en verde con el contrato regenerado y la tabla de rutas de `CLAUDE.md` al día · número de pruebas actualizado en `CLAUDE.md`, total y desglose · prueba del `429` por intentos · dependencias comprobadas en npm y declaradas en el PR.

**Ticket 3** · Frontend · [RGM-11 · H1.3 · Pantallas de registro y acceso, guards de rutas y flujo E2E desde la primera pantalla](https://ai4devs.atlassian.net/browse/RGM-11) · Talla M

Qué se hace: rutas `/register` y `/login` con formularios shadcn/ui validados con los mismos esquemas Zod del backend (`packages/shared`), errores por campo en castellano, estado de envío en curso, mobile first con dark, light y system. Guards: rutas privadas (`/library`, `/repositories/*`, `/search`, `/import`) redirigen a `/login` sin sesión; `/login` y `/register` redirigen a `/library` con sesión; botón de salir en la navegación. Un solo punto de contacto con la API en `apps/web/src/lib/api.ts`: desenvuelve `{ data }`, traduce `{ errors }` a `ApiError` con `fieldErrors`, y avisa al proveedor de sesión ante un `401`. Playwright en `apps/web/e2e/` contra la base de pruebas, sin reintentos, con `flujo.e2e.ts` que recorre registro, entrada a la biblioteca vacía, salida y vuelta a entrar.

Definition of Done: pruebas unitarias de Vitest sobre `lib/api.ts` (desenvolver, traducir errores, aviso de `401`) · `flujo.e2e.ts` en verde en CI y en el catálogo de mutaciones: con el guard de rutas privadas quitado, tiene que salir en rojo · sin `any`; `pnpm lint`, `pnpm typecheck` y `pnpm format:check` en verde · capturas de las dos pantallas en `docs/evidencia/` para la sección 1.3 · componentes de `components/ui/` traídos con `shadcn add`, no editados a mano; sin dependencias nuevas fuera del stack.

---

## 7. Pull Requests

> Documenta 3 de las Pull Requests realizadas durante la ejecución del proyecto

**Pull Request 1** · [rene2bcore/RepoGitHubMind#1 · chore: bootstrap con Harness-LDIR y documentación de la Entrega 1 (RGM-1)](https://github.com/rene2bcore/RepoGitHubMind/pull/1) · fusionado el 2026-09-14

Nace el producto con el harness adaptado al monorepo pnpm y toda la documentación técnica: PRD, arquitectura C4, modelo de datos, taxonomía, arquitectura de IA, roadmap, despliegue, cinco specs, doce ADR, contrato objetivo, backlog con siete historias y tres tickets, trazabilidad, runbooks, auditoría de reglas y registro de IA. Cinco commits convencionales. Verificado por código de salida: verificador de documentación con 10 comprobaciones en verde, 6 mutaciones que muerden por su motivo, pruebas de los hooks (6, 10 y 14 casos). CI del repositorio en verde con los jobs de código omitidos con aviso (H-01). Con la sección «Lo que este PR NO arregla» rellena: sin código, contrato escrito a mano hasta RGM-10, revisor adversarial sin defecto plantado todavía.

**Pull Request 2** · Este mismo PR, `feature/entrega-1-RLL` hacia `LIDR-academy/AI4Devs-finalproject`: la Entrega 1, con el producto bajo `producto/` por `git subtree` y este `readme.md` y `prompts.md` rellenos.

**Pull Request 3** · Pendiente de la Entrega 2: el PR de la historia H1 (RGM-2) en el repositorio del producto, con sus tres tickets, sus pruebas y el informe del revisor adversarial.
