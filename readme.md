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
> **Estado a 2026-09-14, Entrega 2:** backend, frontend y base de datos conectados y el flujo principal operativo: registro y sesión (H1), guardar un repositorio por URL con su metadata de GitHub, cola y worker (H2), y mi biblioteca con estado, favorito, rating, notas, filtros y detalle con README saneado (H3). 81 pruebas, flujo E2E a escritorio y a 375 px con dos cuentas, contrato de ocho rutas generado desde Zod, CI en verde y revisor adversarial contestado. El análisis de IA (H4) y la búsqueda (H5) van a la Entrega final. Capturas en [`producto/docs/evidencia/`](producto/docs/evidencia/).

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

RENE LOPEZ LOPEZ

### **0.2. Nombre del proyecto:**

RepoGitHubMind

### **0.3. Descripción breve del proyecto:**

Biblioteca personal y buscable de repositorios públicos de GitHub. Se pega una URL, el sistema obtiene la metadata de GitHub, la IA lo resume y clasifica en una taxonomía controlada, y se reencuentra después con una búsqueda híbrida en lenguaje natural aunque no se recuerden sus palabras exactas. Multiusuario, con bibliotecas privadas sobre repositorios globales compartidos. Open source de 2BCORE bajo Apache-2.0.

### **0.4. URL del proyecto:**

Pendiente de la Entrega final: URL de demo por Cloudflare Tunnel, o video de 2-3 minutos si no se publica ([`PA-4`](producto/docs/prd.md#10-puntos-abiertos)). Mientras tanto, el producto se arranca en local con las instrucciones de la sección 1.4 y las pantallas están en la 1.3.

> Puede ser pública o privada, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/).

### 0.5. URL o archivo comprimido del repositorio

https://github.com/rene2bcore/RepoGitHubMind (público). Copia bajo [`producto/`](producto/) en este fork.

> Puedes tenerlo alojado en público o en privado, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/). También puedes compartir por correo un archivo zip con el contenido


---

## 1. Descripción general del producto

> Describe en detalle los siguientes aspectos del producto:

### **1.1. Objetivo:**

> Propósito del producto. Qué valor aporta, qué soluciona, y para quién.

Frecuentemente encontramos repositorios interesantes de GitHub navegando por WhatsApp, X, Reddit, Hacker News, blogs, videos y conversaciones con asistentes. Las URLs acaban guardadas de manera informal en chats y notas, y después resulta difícil recordar qué repositorio era, para qué servía, si ya se revisó o instaló, qué licencia tenía, si sigue activo, y qué alternativas existen. El caso de referencia: un chat personal con cientos de URLs de GitHub sin ninguna forma de buscarlas por lo que hacen.

RepoGitHubMind convierte esa lista de enlaces en una **biblioteca inteligente y buscable de software open source**. Valor: no volver a evaluar lo ya descartado, elegir la herramienta adecuada entre lo que ya se conoce, y no apostar por un repositorio abandonado. Para quien desarrolla software o dirige equipos técnicos y colecciona repositorios como parte de su trabajo.

Detalle: [`producto/docs/prd.md`](producto/docs/prd.md). Especificación completa del producto, con MVP-R1 y R2 a R5: [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md).

### **1.2. Características y funcionalidades principales:**

> Enumera y describe las características y funcionalidades específicas que tiene el producto para satisfacer las necesidades identificadas.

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

El flujo, tal como lo recorre Playwright desde la pantalla de registro en cada push (`producto/apps/web/e2e/flujo.e2e.ts`, a escritorio y a 375 px), con las capturas de `producto/docs/evidencia/` generadas por `producto/apps/web/scripts/capturas.ts` contra la base de pruebas y el proveedor de GitHub falso:

1. Una persona crea una cuenta con email y contraseña y entra directa a su biblioteca vacía, que explica qué es y ofrece pegar la primera URL.

   <img src="producto/docs/evidencia/01-registro-movil.png" alt="Registro a 375 px" width="280"> <img src="producto/docs/evidencia/02-biblioteca-vacia-movil.png" alt="Biblioteca vacía" width="280">

2. Pega `https://github.com/pgvector/pgvector` (o cualquier variante: mayúsculas, `.git`, barra final). En segundos ve la tarjeta con estrellas, licencia, lenguaje, topics y última actividad; volver a pegarla se lo dice sin duplicar; una URL de GitLab se rechaza junto al campo.
3. Cambia el estado desde la propia tarjeta y lo marca favorito; el cambio se refleja al momento y vuelve atrás si el servidor lo rechaza. El orden y los filtros viajan en la URL.

   <img src="producto/docs/evidencia/03-biblioteca-con-repositorios-movil.png" alt="Biblioteca con tres repositorios" width="280"> <img src="producto/docs/evidencia/04-biblioteca-filtrada-movil.png" alt="Filtrada por estado En uso" width="280">

4. Abre el detalle: métricas, actividad, lenguajes, mis datos (rating y notas) y el README de GitHub saneado, sin `script` ni `iframe`. Otro usuario que guarde el mismo repositorio no ve ni el estado, ni el rating, ni la nota.

   <img src="producto/docs/evidencia/05-detalle-movil.png" alt="Detalle de un repositorio" width="280">

5. Entrega final: el resumen, el propósito y las categorías que la IA genera aparecen en la tarjeta y el detalle (H4), y busca «vectores en postgres» y lo encuentra aunque esas palabras no aparezcan en el nombre (H5).

Diseño mobile first, con navegación inferior en móvil y lateral en escritorio, dark, light y system. Las pantallas se especifican como requisitos «La interfaz SHALL» en [`producto/docs/specs/`](producto/docs/specs/). Los componentes de `components/ui/` están escritos a mano hasta que entre shadcn en la Entrega final ([H-04](producto/docs/hallazgos.md)).

### **1.4. Instrucciones de instalación:**
> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

Requisitos: Node.js 24, pnpm 10, Docker, Git. Verificado en Windows 11 con Git Bash y en Ubuntu (CI). PostgreSQL se publica en el puerto **5434** del host porque 5432 y 5433 suelen estar ocupados ([H-05](producto/docs/hallazgos.md)); las URLs de `.env.example` ya lo llevan.

```bash
git clone https://github.com/rene2bcore/RepoGitHubMind.git
cd RepoGitHubMind
pnpm install --frozen-lockfile                          # instala el monorepo y activa los hooks de git
cp .env.example .env                                    # rellena AUTH_SECRET (openssl rand -base64 32); GITHUB_FAKE=1 para probar sin red
docker compose -f docker/docker-compose.yml up -d postgres   # PostgreSQL 16 con pgvector en localhost:5434, dos bases: desarrollo y pruebas
pnpm db:migrate                                         # migraciones de Drizzle (0000 cuentas y sesiones, 0001 repositorios y cola)
pnpm db:seed                                            # usuario de desarrollo dev@repogithubmind.local / desarrollo123
pnpm dev                                                # web en http://localhost:3000 y worker a la vez (pnpm dev:web / dev:worker)
```

Con GNU Make (macOS, Linux, WSL): `make setup` y `make start`. Pruebas: `pnpm test` (Vitest, 81 pruebas contra la base de pruebas) y `pnpm test:e2e` (Playwright; la primera vez `pnpm --filter web exec playwright install chromium`). Sin `GITHUB_TOKEN`, GitHub permite 60 peticiones por hora y cada guardado gasta cuatro; con `GITHUB_FAKE=1` no hay red y hay tres repositorios grabados. Variables de entorno, todas documentadas y sin valores reales, en [`producto/.env.example`](producto/.env.example) y en [`producto/README.md`](producto/README.md). Demo por Cloudflare Tunnel: [`producto/docs/deployment-local.md`](producto/docs/deployment-local.md).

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
        Container(web, "Web", "Next.js App Router en apps/web puerto 3000", "Pantallas mobile first sesion propia con cookie HttpOnly Route Handlers bajo /api/v1")
        Container(worker, "Worker", "Proceso Node en apps/worker", "Consume background_jobs con FOR UPDATE SKIP LOCKED: analisis de IA en la Entrega final")
        ContainerDb(db, "PostgreSQL 16 + pgvector", "Docker", "Relacional texto completo vectores y cola")
    }

    Rel(usuario, web, "Usa", "HTTPS")
    Rel(web, db, "Drizzle", "SQL")
    Rel(worker, db, "Toma trabajos y escribe resultados", "SQL")
    Rel(web, githubapi, "Metadata README lenguajes releases al guardar", "HTTPS")
    Rel(worker, ia, "HTTPS")
```

**Patrón: monolito modular** ([ADR-0006](producto/docs/adr/0006-monolito-modular.md)) con un worker aparte y **PostgreSQL + pgvector como única infraestructura de datos** ([ADR-0007](producto/docs/adr/0007-postgresql-y-pgvector.md)). Dentro de la aplicación, `UI → servicios de aplicación → dominio → infraestructura`, sin lógica de negocio en componentes React.

**Por qué**: el prompt maestro fija «Time to Market > sobrearquitectura», coste de un VPS, y prohíbe microservicios, Redis, Elasticsearch y vector DB externa en MVP. Una sola cosa que desplegar, respaldar y pagar. **Beneficios**: un `docker compose`, un `pg_dump` diario que lo cubre todo, módulos que pueden convertirse en servicios el día que una métrica real lo pida. **Sacrificios**: web y worker comparten esquema y se despliegan juntos; la búsqueda vectorial en PostgreSQL rinde peor que una vector DB dedicada por encima de cientos de miles de repositorios, que no es el volumen del MVP; y el worker, al ser un proceso aparte, obliga a que guardar responda con la metadata y el resumen llegue después, lo cual es a la vez una limitación y el comportamiento deseado.

Contexto y componentes: [`producto/docs/architecture.md`](producto/docs/architecture.md).

### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

| Componente | Tecnología | Qué hace |
|---|---|---|
| Web (`apps/web`) | Next.js 16 App Router, React 19, TypeScript strict, Tailwind 4, Lucide, react-markdown | Pantallas mobile first; sesión propia con token opaco en PostgreSQL y cookie `rgm_session` HttpOnly ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md): Auth.js vuelve con OAuth en R2); ocho Route Handlers bajo `/api/v1` que validan con Zod antes de resolver ids; un manejador de errores único que nunca devuelve traza ni SQL; README saneado |
| Worker (`apps/worker`) | Node, tabla propia `background_jobs` tomada con `FOR UPDATE SKIP LOCKED` ([ADR-0010](producto/docs/adr/0010-cola-de-trabajos-en-postgresql.md), decidido frente a `pg-boss`) | Encolado idempotente por índice único parcial, backoff exponencial, ventana de reintento del error; en la Entrega 2 `ANALYZE_REPOSITORY` fija el estado del análisis y el proveedor de IA llega con H4 |
| `packages/db` | Drizzle ORM, drizzle-kit | Esquema, migraciones, seeds; elige la base según el entorno ([ADR-0003](producto/docs/adr/0003-aislamiento-de-la-base-de-datos-en-pruebas.md)) |
| `packages/github` | GitHub REST API con `fetch` nativo | `GitHubProvider` real (repo, lenguajes, README, última release; 404 y límite a errores tipados; no vuelve a llamar hasta que pase la ventana; el token nunca sale del servidor) y falso con `GITHUB_FAKE=1` para pruebas y desarrollo sin red |
| `packages/ai` (Entrega final) | `AIProvider`, `AIProviderRegistry` | Análisis estructurado validado con Zod y embeddings, con OpenRouter, OpenAI, Anthropic o Google por variables `AI_*`; caché por repositorio; registro de coste ([ADR-0009](producto/docs/adr/0009-proveedor-de-ia-reemplazable.md)) |
| `packages/search` (Entrega final) | PostgreSQL FTS + pgvector + RRF | Texto semántico por repositorio, `tsvector`, consulta híbrida |
| `packages/shared` | Zod 4, zod-to-openapi | Errores tipados, esquemas Zod compartidos entre web, worker y contrato, normalizador de URL, variables de entorno validadas |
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

Existen desde la Entrega 2 `apps/web`, `apps/worker`, `packages/db`, `packages/github`, `packages/shared` y `packages/config`; `packages/ai` y `packages/search` llegan con H4 y H5. Dentro de `apps/web/src`: `app/` (pantallas y Route Handlers), `modules/` (servicios de aplicación: `auth`, `repositories`), `lib/` (http, sesión, rate limit, cliente de la API), `components/`, `openapi/` (el registro que genera el contrato), `tests/` (integración) y `e2e/`.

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

CI en GitHub Actions en cada push: `Verificación` (bloqueante: lint, tipos, formato, auditoría de dependencias, 81 pruebas con recuento contra `CLAUDE.md`, comparación del contrato, Playwright a escritorio y a 375 px, verificador de documentación, pruebas de los hooks, catálogo de 11 mutaciones con PostgreSQL y Chromium en el job) y `Revisión adversarial` (no bloqueante: Claude lee el diff contra las specs y publica graves y menores en el PR; en la Entrega 2 encontró dos graves reales, H-07 y H-08, arreglados en sus propios PR).

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

Lo que se protege ante todo son los datos personales de cada cuenta sobre repositorios públicos: notas, estado, rating, tags. **Nunca salen a otro usuario** ([ADR-0008](producto/docs/adr/0008-repository-global-y-userrepository-privada.md)).

| Práctica | Cómo |
|---|---|
| Autorización en el servidor desde la sesión | `getSessionUser()` es la única fuente de identidad; un `userId` del cliente se ignora; toda query sobre `user_repositories` filtra por sesión; un id ajeno responde `404` igual que uno inexistente |
| Ningún error revela traza, SQL ni rutas | Manejador único; `5xx` responde `{ "errors": [{ "message": "Error interno del servidor" }] }`; `DEBUG_HTTP_ERRORS=false` en todos los entornos ([ADR-0004](producto/docs/adr/0004-el-volcado-de-depuracion-va-apagado.md)) |
| Validación de entrada con Zod | Formularios, Route Handlers, salidas de IA y variables de entorno; se valida antes de resolver ids ([ADR-0005](producto/docs/adr/0005-validar-antes-de-resolver.md)) |
| Cookies seguras y CSRF | Cookie `rgm_session` `HttpOnly`, `SameSite=Lax`, `Secure` bajo HTTPS; mutaciones solo por JSON; salir borra la sesión en la base ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)) |
| Rate limiting | Registro y acceso por dirección **y por cuenta**; la dirección solo se cree con `TRUST_PROXY=true` detrás de Cloudflare ([H-07](producto/docs/hallazgos.md), hallado por el revisor adversarial); guardar repositorio por cuenta; el límite de GitHub se lee de sus cabeceras y no se insiste hasta que pase la ventana |
| README de GitHub saneado | `react-markdown` con `skipHtml`: sin `script`, `iframe` ni HTML crudo; probado con un README hostil sin navegador y en el E2E |
| Uploads `.txt` (S1, Entrega final) | Tamaño y MIME validados, nunca ejecutados ni renderizados, no conservados |
| Sin SSRF | Solo se llama a `api.github.com` con `owner/name` normalizado; nunca a la URL tal como llegó. Probado en el proveedor con `fetch` grabado |
| Secretos solo en el servidor | `GITHUB_TOKEN`, `AI_API_KEY`, `AUTH_SECRET`; el verificador de CI rechaza valores reales en `.env.example` |
| Dependencias | `pnpm audit --audit-level=high` en CI y Dependabot semanal; ninguna dependencia nueva sin comprobarla en el registro |

Detalle y qué prueba cubre cada una: [`producto/SECURITY.md`](producto/SECURITY.md) y [`producto/docs/traceability.md`](producto/docs/traceability.md).

### **2.6. Tests**

> Describe brevemente algunos de los tests realizados

81 pruebas de Vitest (43 en `apps/web`, 6 en `apps/worker`, 32 en `packages/`), el flujo E2E de Playwright y 11 mutaciones, todo en CI. El número vive solo en `CLAUDE.md` y CI lo contrasta con lo que ejecuta el runner. Qué escenario de cada spec cubre cada prueba: [`producto/docs/traceability.md`](producto/docs/traceability.md). Algunas:

- **Integración, contra PostgreSQL real** (`apps/web/tests/`): «un email desconocido responde igual que una contraseña equivocada»; «la carrera de altas la para el índice único y responde 422, no 500»; «rotar la cabecera de dirección no da más intentos contra la misma cuenta (H-07)»; «un 5xx responde la forma cerrada sin el mensaje de la excepción»; «la segunda cuenta que guarda lo mismo no vuelve a pedirlo a GitHub y solo crea su relación»; «la biblioteca de Grace no trae el estado ni la nota de Ada»; «el id de la relación de otra cuenta es 404 al leer y al modificar, igual que uno inexistente»; «un rating fuera de rango sobre un id que no existe es 422, no 404».
- **Unitarias** (`packages/`): el proveedor de GitHub con `fetch` grabado (cabeceras de versión, token que no sale, 404, 403 y 429 con la ventana de reintento), 16 variantes de URL, los esquemas Zod, el README hostil con `<script>` e `<iframe>`, y el aislamiento de la base de pruebas preguntando a la conexión viva por `current_database()`.
- **Cola y worker** (`apps/worker/tests/cola.test.ts`): encolar dos veces deja una fila activa; un fallo vuelve con `run_after` en el futuro y al agotar intentos queda `FAILED`; dos workers no toman el mismo trabajo.
- **Navegador** (`apps/web/e2e/flujo.e2e.ts`, escritorio y Pixel 7): registrarse, guardar por URL, repetir, rechazar GitLab, cambiar estado y favorito desde la tarjeta, anotar en el detalle, comprobar que el README hostil no incrusta nada, salir, volver a entrar, y que una segunda cuenta no ve nada de la primera.
- **Mutaciones** (`scripts/mutaciones.mjs`, R-14): cada comprobación se demuestra reintroduciendo el defecto y viendo el rojo **por su motivo**. Las de producto: `ADR-0003` (la suite vuelve a la base de desarrollo), `ADR-0004` (un 500 revela el mensaje), `ADR-0005` (la carrera de altas responde 500), `repositorio-unico` (cada cuenta vuelve a pedir a GitHub), y `flujo-principal` (la biblioteca deja de ser privada: muerden la prueba con dos cuentas **y** Playwright).

Estrategia por capas: [`producto/docs/estrategia-de-pruebas.md`](producto/docs/estrategia-de-pruebas.md).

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

Versión completa, con todas las columnas: [`producto/docs/data-model.md`](producto/docs/data-model.md). Con la Entrega 2 existen en migraciones `users`, `sessions`, `accounts`, `verification_tokens` (migración `0000`), `repositories`, `repository_analyses`, `user_repositories` y `background_jobs` (migración `0001`, [`producto/packages/db/migrations/`](producto/packages/db/migrations/)); `search_vector`, `repository_embeddings`, `categories`, `tags` y `ai_usage` llegan con H4 y H5.

### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

La separación que lo organiza todo: **`repositories` es global** (un repositorio público existe una sola vez aunque lo guarden diez mil cuentas; solo información pública y los resultados de IA, compartidos) y **`user_repositories` es privada** (una fila por cuenta y repositorio; nada sale a otra cuenta).

- **`users`**: `id uuid PK`; `email text NOT NULL`, único sobre `lower(email)` para que la misma persona no se registre dos veces con otras mayúsculas; `password_hash text NOT NULL`; `role text NOT NULL` en `USER | ADMIN`; `created_at`, `updated_at timestamptz NOT NULL`. 1:N con `user_repositories` y `sessions`. **`sessions`**: `token text PK` opaco de 32 bytes aleatorios, `user_id uuid FK NOT NULL`, `expires_at`, `created_at`; cerrar sesión borra la fila ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)). `accounts` y `verification_tokens` tienen la forma del adaptador de Auth.js para el OAuth de R2 y en R1 están vacías.
- **`repositories`**: `id uuid PK`; `github_repository_id bigint UNIQUE NOT NULL` (identificador externo estable); `full_name text UNIQUE NOT NULL` normalizado a minúsculas (`owner/name`); `owner`, `name`, `url text NOT NULL`; `description`, `homepage`, `primary_language`, `license` (SPDX) nullable; `topics text[]`; `languages jsonb`; `stars`, `forks`, `open_issues int NOT NULL`; `archived`, `fork boolean NOT NULL`; `default_branch text`; `readme text` truncado a `AI_MAX_README_CHARS`; `latest_release text`; las fechas separadas `github_created_at`, `github_updated_at`, `github_pushed_at` (base de «última actividad»), `latest_release_at`, `metadata_refreshed_at`; `search_vector tsvector` generado con índice GIN; índices sobre `github_pushed_at`, `stars`, `primary_language`, `license`. 1:N con `user_repositories`, 1:1 con `repository_analyses` y `repository_embeddings`, N:M con `categories` y `tags`.
- **`user_repositories`**: `id uuid PK`; `user_id uuid FK users NOT NULL`; `repository_id uuid FK repositories NOT NULL`; único `(user_id, repository_id)`; `status text NOT NULL` en `NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED`, por defecto `NEW`; `favorite boolean NOT NULL` por defecto `false` (aparte del estado, para no acoplarlos); `rating smallint` nullable, `CHECK 1..5`; `notes text` nullable, máximo 4000; `source`, `source_text`, `custom_title text` nullable; `saved_at timestamptz NOT NULL`, `reviewed_at` nullable, `updated_at`. Índices `(user_id, status)`, `(user_id, favorite)`, `(user_id, saved_at)`.
- **`repository_analyses`**: `repository_id uuid FK UNIQUE` (un análisis vigente por repositorio); `status text NOT NULL` en `PENDING, COMPLETED, FAILED, DISABLED`; `summary text` máximo 200; `purpose text`; `main_use_cases text[]` máximo 5; `installation_summary`, `deployment_type text[]`, `frameworks text[]`, `maturity text`; `advantages`, `limitations text[]` máximo 3; `target_users text[]`; `activity_assessment text`; `abandonment_risk text` en `LOW, MEDIUM, HIGH, UNKNOWN`; `ai_confidence real 0..1`; `provider`, `model text`; `ai_analyzed_at`, `expires_at timestamptz` (TTL).
- **`repository_embeddings`**: `repository_id uuid PK FK`; `embedding vector(N)` con la dimensión del modelo elegido (`PA-3`); `model text`; `source_hash text` del texto vectorizado, para no recalcular; índice HNSW solo cuando el volumen lo justifique.
- **`categories`**: `id uuid PK`; `parent_id uuid FK categories` nullable (jerarquía); `slug text UNIQUE NOT NULL`; `name text NOT NULL`; `path text UNIQUE NOT NULL` (`artificial-intelligence/agents/agent-memory`); `depth int`. Taxonomía controlada sembrada desde [`producto/docs/taxonomy.md`](producto/docs/taxonomy.md). **`repository_categories`**: `(repository_id, category_id)` PK compuesta, `origin text` en `AI | ADMIN`, `confidence real`.
- **`tags`** y **`repository_tags`**: `slug text UNIQUE`, `kind text` en `AI | GITHUB_TOPIC`. Los topics de GitHub no se convierten en categorías.
- **`ai_usage`**: `id uuid PK`; `repository_id uuid FK`; `provider`, `model`, `operation text NOT NULL` (`ANALYSIS | EMBEDDING`); `input_tokens`, `output_tokens int`; `estimated_cost numeric`; `success boolean NOT NULL`; `created_at`. Es lo que responde «cuánto cuesta un repositorio».
- **`background_jobs`**: `id uuid PK`; `type text NOT NULL` en `IMPORT_REPOSITORY, ANALYZE_REPOSITORY, GENERATE_EMBEDDING, REFRESH_REPOSITORY, BULK_IMPORT`; `repository_id uuid FK` nullable (`user_id` llega con la importación masiva); `status text NOT NULL` en `QUEUED, PROCESSING, COMPLETED, FAILED`; `payload jsonb`; `attempts`, `max_attempts int`; `last_error text`; `run_after timestamptz`; índice `(status, run_after)` y **único parcial** `(type, repository_id)` mientras el trabajo está `QUEUED` o `PROCESSING`, que hace idempotente el encolado. Tabla propia, decidida frente a `pg-boss` ([ADR-0010](producto/docs/adr/0010-cola-de-trabajos-en-postgresql.md)); se toma con `FOR UPDATE SKIP LOCKED`.

Todas las modificaciones de esquema van por migraciones de Drizzle; nunca SQL manual en producción.

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

Contrato completo en [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json): ocho Route Handlers bajo `/api/v1` (`auth/register`, `auth/login`, `auth/logout`, `auth/me`, `repositories` POST y GET, `repositories/{id}`, `repositories/{id}/personal`), **generado desde los esquemas Zod** con `pnpm openapi:generate` y vigilado en CI con `pnpm openapi:check` ([ADR-0001](producto/docs/adr/0001-el-contrato-se-genera-se-versiona-y-se-vigila-la-deriva.md)). Toda respuesta de éxito va envuelta en `{ data }` y toda de error en `{ errors: [{ message, field?, rule? }] }`. Los tres principales, resumidos del contrato (la búsqueda `GET /api/v1/search` llega con H5):

```yaml
openapi: 3.1.0
info: { title: RepoGitHubMind API, version: 0.4.0 }
security: [{ session: [] }]           # cookie rgm_session HttpOnly; la identidad sale siempre del servidor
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
  /api/v1/repositories:
    get:
      summary: Mi biblioteca, con orden, filtros y paginación. Solo lo de la cuenta con sesión
      parameters:
        - { name: status, in: query, schema: { type: string, enum: [NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED] } }
        - { name: favorite, in: query, schema: { type: string, enum: ["true", "false"] } }
        - { name: language, in: query, schema: { type: string } }
        - { name: license, in: query, schema: { type: string } }
        - { name: minStars, in: query, schema: { type: integer, minimum: 0 } }
        - { name: sort, in: query, schema: { type: string, enum: [savedAt, pushedAt, stars, name, rating], default: savedAt } }
        - { name: page, in: query, schema: { type: integer, minimum: 1, default: 1 } }
        - { name: pageSize, in: query, schema: { type: integer, minimum: 1, maximum: 100, default: 24 } }
      responses:
        "200": { description: "{ data: UserRepository[], meta: { total, page, pageSize } }. Vacía es 200 con data [] y meta.total 0" }
        "422": { description: Un valor de orden o de filtro fuera del dominio, o un parámetro desconocido. No se ignora }
```

Ejemplo:

```http
POST /api/v1/repositories
Content-Type: application/json
Cookie: rgm_session=…

{ "url": "https://github.com/pgvector/pgvector", "source": "whatsapp" }
```

```json
HTTP/1.1 201 Created
{
  "data": {
    "id": "6f1c…",
    "repository": {
      "id": "a41d…", "fullName": "pgvector/pgvector", "owner": "pgvector", "name": "pgvector",
      "url": "https://github.com/pgvector/pgvector",
      "description": "Open-source vector similarity search for Postgres",
      "primaryLanguage": "C", "license": "PostgreSQL", "topics": ["postgres", "vector", "similarity-search"],
      "stars": 19400, "forks": 980, "openIssues": 45, "archived": false, "latestRelease": "v0.8.0",
      "githubCreatedAt": "2021-04-20T13:03:00.000Z", "githubPushedAt": "2026-09-12T10:04:00.000Z",
      "latestReleaseAt": "2024-10-30T00:00:00.000Z", "metadataRefreshedAt": "2026-09-14T16:20:11.402Z",
      "analysis": { "status": "PENDING", "summary": null, "purpose": null, "mainUseCases": [], "abandonmentRisk": null, "aiAnalyzedAt": null },
      "categories": []
    },
    "personal": { "status": "NEW", "favorite": false, "rating": null, "notes": null,
                  "savedAt": "2026-09-14T16:20:11.410Z", "reviewedAt": null, "updatedAt": "2026-09-14T16:20:11.410Z" }
  }
}
```

La misma URL pegada otra vez responde `200` con la relación existente; `https://gitlab.com/owner/repo` responde `422` `{ "errors": [{ "field": "url", "rule": "githubUrl", "message": "No es una URL de repositorio de GitHub" }] }`; un repositorio que GitHub no conoce, `404`; el límite de GitHub, `429`.

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Siete historias en [`producto/docs/backlog/`](producto/docs/backlog/README.md), cada una con criterios DADO/CUANDO/ENTONCES, fuera de alcance y su ticket en Jira (`RGM`). Las tres que sostienen el flujo que se demuestra; las dos primeras están construidas y verificadas en la Entrega 2 (criterio a criterio en [`producto/docs/traceability.md`](producto/docs/traceability.md)) y la tercera va a la Entrega final:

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

Los tres tickets de la primera historia, H1 · Cuentas y sesión (RGM-2), uno por capa. Heredan los criterios de la historia; su Definition of Done es cómo entregamos. Los tres están **hechos** en el [PR #4](https://github.com/rene2bcore/RepoGitHubMind/pull/4), con cada casilla marcada y las desviaciones anotadas en [`producto/docs/backlog/RGM-2-cuentas-y-sesion.md`](producto/docs/backlog/RGM-2-cuentas-y-sesion.md): la sesión es propia en vez de Auth.js ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)), `bcryptjs` como hash, y los componentes de `components/ui/` siguen a mano ([H-04](producto/docs/hallazgos.md), única casilla abierta). Jira: RGM-9, RGM-10 y RGM-11 en «En revisión» con el enlace al PR.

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

**Pull Request 2** · [rene2bcore/RepoGitHubMind#4 · feat(h1): cuentas y sesión: datos, backend, frontend y flujo E2E (RGM-2)](https://github.com/rene2bcore/RepoGitHubMind/pull/4) · fusionado el 2026-09-14

El primer PR con código: monorepo pnpm, PostgreSQL con pgvector en Docker, esquema y migración inicial, cuatro Route Handlers de `auth` con el contrato generado desde Zod, pantallas de registro y acceso, 43 pruebas y el flujo E2E a escritorio y a 375 px; seis commits convencionales por capa. Trae ADR-0013 y los hallazgos H-04 a H-06 con su reproducción. **El revisor adversarial de CI encontró un grave real** (el rate limit se evadía rotando `x-forwarded-for`, H-07): se leyó, se reprodujo con una prueba nueva en rojo y se arregló en su propio PR ([#5](https://github.com/rene2bcore/RepoGitHubMind/pull/5)) antes de seguir. Después llegaron [#6](https://github.com/rene2bcore/RepoGitHubMind/pull/6) (H2: guardar por URL, `packages/github`, cola y worker; el revisor señaló un filtro documentado que no filtraba, H-08, arreglado en [#8](https://github.com/rene2bcore/RepoGitHubMind/pull/8)) y [#7](https://github.com/rene2bcore/RepoGitHubMind/pull/7) (H3: estado, favorito, rating, notas, filtros en la URL, detalle con README saneado, y la mutación `flujo-principal`).

**Pull Request 3** · Este mismo PR, `feature/entrega-2-RLL` hacia `LIDR-academy/AI4Devs-finalproject`: la Entrega 2, con el producto actualizado bajo `producto/` por `git subtree pull` (la historia completa de los PR #4 a #8) y este `readme.md` y `prompts.md` al día. El PR de la Entrega 1 fue [#322](https://github.com/LIDR-academy/AI4Devs-finalproject/pull/322).
