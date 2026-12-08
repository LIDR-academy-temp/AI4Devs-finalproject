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
> **Estado a 2026-12-08, Entrega final**, sobre `main` en [`33224ed`](https://github.com/rene2bcore/RepoGitHubMind/commit/33224ed), el commit desplegado:
>
> - **Las cinco historias must-have**, construidas y fusionadas desde la Entrega 2: cuentas y sesión (H1), guardar un repositorio por URL con su metadata de GitHub, cola y worker (H2), mi biblioteca privada (H3), análisis de IA cacheado por repositorio con taxonomía controlada y coste registrado (H4), y búsqueda híbrida en lenguaje natural con PostgreSQL FTS, pgvector y RRF (H5).
> - **Dos historias de descubrimiento adelantadas de R2** a petición del autor ([ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md)): importar las estrellas de GitHub de una cuenta (RGM-15) y refresco diario con estrellas ganadas (RGM-16). La tercera, tendencias por temática (RGM-17), está en el [PR #33](https://github.com/rene2bcore/RepoGitHubMind/pull/33), en pausa hasta después de esta entrega.
> - **Endurecimiento de la Entrega final**: sistema de diseño con axe y regresión visual (S12), cadena de suministro en CI (S13), observabilidad y auditoría de seguridad (S14), y evaluación de la búsqueda (S15).
> - **Cifras**: 222 pruebas de Vitest; flujo E2E a escritorio y en móvil con dos cuentas y el worker real, más accesibilidad y 16 capturas de regresión visual; contrato de 13 rutas generado desde Zod (versión 0.8.0); catálogo de 62 mutaciones; 21 comprobaciones de la documentación contra el código; revisor adversarial en cada PR.
> - **Producción**: en https://githubmind.2bcores.com desde el 2026-12-08, con `main` en `33224ed` y las migraciones hasta la `0010`, en un VPS de Hostinger que comparte con otras aplicaciones, detrás de un Cloudflare Tunnel. Las mismas imágenes de web y worker se construyen, se escanean con Trivy y se arrancan en CI en cada push. Desde el mismo día, `GITHUB_TOKEN` y `AI_API_KEY` están en `docker/.env` del servidor, con permisos `600`, y la IA está encendida: el worker arranca con el análisis en OpenRouter (`google/gemini-2.5-flash-lite`), los embeddings también en OpenRouter (`openai/text-embedding-3-small`) y el refresco diario en marcha, y `/api/health/ready` responde `200`.
>
> Las should-have S1 y S2 quedan en el roadmap ([`PA-5`](producto/docs/prd.md#10-puntos-abiertos)).

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

RENE LOPEZ LOPEZ

### **0.2. Nombre del proyecto:**

RepoGitHubMind

### **0.3. Descripción breve del proyecto:**

Biblioteca personal y buscable de repositorios públicos de GitHub. Se pega una URL o se importan las estrellas de un usuario de GitHub; el sistema obtiene la metadata de GitHub y la pone al día cada día, la IA resume y clasifica cada repositorio en una taxonomía controlada, y se reencuentra después con una búsqueda híbrida en lenguaje natural aunque no se recuerden sus palabras exactas. Multiusuario, con bibliotecas privadas sobre repositorios globales compartidos. Open source de 2BCORE bajo Apache-2.0.

### **0.4. URL del proyecto:**

https://githubmind.2bcores.com

Cuenta de demostración, pública a propósito, creada el 2026-12-08 en producción con el registro normal. Ya tiene tres repositorios guardados y analizados por la IA real (`meilisearch/meilisearch`, `langchain-ai/langgraph` y `pgvector/pgvector`), para recorrer el flujo sin esperar a la IA:

- Email: `demo@githubmind.2bcores.com`
- Contraseña: `Demo-bb2910870034`

El registro está abierto: también se puede crear una cuenta propia en `/register` y empezar con la biblioteca vacía. Lo que se guarde o anote en la cuenta de demostración lo ve cualquiera que use esas credenciales; lo de una cuenta propia no lo ve nadie más.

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

Vertical demostrable de MVP-R1 ([`producto/docs/prd.md`](producto/docs/prd.md) §4). Las cinco must-have están construidas y en `main`; las dos should-have quedan en el roadmap ([`PA-5`](producto/docs/prd.md#10-puntos-abiertos)). En la Entrega final, a petición del autor, se adelantaron tres historias de R2 sin OAuth y sin leer el HTML de GitHub ([ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md)): D1 y D2 están en `main`, y D3 está en un PR en pausa.

| # | Funcionalidad | Prioridad | Estado |
|---|---|---|---|
| H1 | **Cuentas y sesión**: registro con email y contraseña, entrar, salir, sesión que sobrevive a recargar. Sin sesión no hay datos | must-have | Hecha · [#4](https://github.com/rene2bcore/RepoGitHubMind/pull/4), [#5](https://github.com/rene2bcore/RepoGitHubMind/pull/5) |
| H2 | **Guardar un repositorio por URL**: cualquier variante de `github.com/owner/repo` se normaliza; metadata, README, licencia, topics, lenguajes y última release de GitHub; un repositorio existe una sola vez en la base global aunque lo guarden muchas cuentas; guardar responde con la metadata antes de que termine la IA | must-have | Hecha · [#6](https://github.com/rene2bcore/RepoGitHubMind/pull/6), [#8](https://github.com/rene2bcore/RepoGitHubMind/pull/8) |
| H3 | **Mi biblioteca**: tarjetas compactas (`⭐ · licencia · lenguaje`), estado en nueve valores fijos, favorito, rating y notas **privados**; orden y filtros en la URL; detalle con el README de GitHub saneado. Nada personal es visible desde otra cuenta | must-have | Hecha · [#7](https://github.com/rene2bcore/RepoGitHubMind/pull/7) |
| H4 | **Análisis de IA cacheado**: resumen de 200 caracteres, propósito, casos de uso, ventajas y limitaciones, categorías de una taxonomía controlada (lo que la IA propone fuera del catálogo queda como tag y se cuenta), madurez y riesgo de abandono como valoraciones etiquetadas; un análisis por repositorio para todas las cuentas, vigente 90 días; «Reintentar» en la tarjeta si falla y `force` por la API; coste de cada llamada en `ai_usage`; proveedor y modelo por variables `AI_*`, OpenRouter con `google/gemini-2.5-flash-lite` por defecto; la IA nunca impide guardar | must-have | Hecha · [#12](https://github.com/rene2bcore/RepoGitHubMind/pull/12) |
| H5 | **Búsqueda híbrida en lenguaje natural**: texto completo de PostgreSQL y similitud de coseno con pgvector (`openai/text-embedding-3-small`, 1536 dimensiones), fusionadas con Reciprocal Rank Fusion; en mi biblioteca o en el corpus global, con «+ Guardar»; filtros por categoría, lenguaje, licencia, estrellas, estado y favorito en la URL; cada resultado dice por qué aparece; un repositorio sin embedding todavía aparece por la parte léxica; la búsqueda global nunca devuelve ni busca datos personales; el buscador es lo primero de la pantalla de inicio | must-have | Hecha · [#13](https://github.com/rene2bcore/RepoGitHubMind/pull/13), [#14](https://github.com/rene2bcore/RepoGitHubMind/pull/14) |
| D1 | **Importar mis estrellas de GitHub**: se escribe el usuario de GitHub (suelto, con `@` o como URL del perfil) y sus estrellas públicas entran solas en la biblioteca, con metadata y, si la IA está activa, resumen y categorías. Sin contraseña ni OAuth: se lee la lista pública con el token del servidor. Sin duplicados; lo que el corpus ya conocía no se vuelve a pedir a GitHub ni a analizar; la conexión es privada de cada cuenta; desconectar conserva lo importado | should-have, R2 adelantado | Hecha · [#28](https://github.com/rene2bcore/RepoGitHubMind/pull/28) |
| D2 | **Refresco diario y estrellas ganadas**: lo que alguien guarda se pone al día solo una vez al día, las estrellas de cada conexión se vuelven a sincronizar, y una foto diaria de las cifras de cada repositorio da «+N estrellas en 7 días» en la tarjeta y el detalle. El refresco no gasta IA, y el cupo de GitHub se reparte en pasadas de diez minutos | should-have, R2 adelantado | Hecha · [#32](https://github.com/rene2bcore/RepoGitHubMind/pull/32) |
| D3 | **Tendencias por temática y biblioteca agrupada**: lo que crece en GitHub por tema, como `github.com/trending` pero con GitHub Search y las fotos diarias, con «Seguir» por tema y «+ Guardar»; la biblioteca vista por categoría raíz | should-have, R2 adelantado | En PR · [#33](https://github.com/rene2bcore/RepoGitHubMind/pull/33), en pausa hasta después de la entrega |
| S1 | Importación masiva desde texto pegado o `.txt` con preview | should-have | Roadmap |
| S2 | Repositorios similares en mi biblioteca y en el corpus global | should-have | Roadmap |

Lo que MVP-R1 incluye y esta vertical deja para después (refresh individual y Update All con cola visible, PWA offline, Explore, colecciones y tags personales, rol ADMIN), en [`producto/docs/roadmap.md`](producto/docs/roadmap.md).

### **1.3. Diseño y experiencia de usuario:**

> Proporciona imágenes y/o videotutorial mostrando la experiencia del usuario desde que aterriza en la aplicación, pasando por todas las funcionalidades principales.

El recorrido, tal como lo ejecuta Playwright en cada push desde la pantalla de registro (`producto/apps/web/e2e/flujo.e2e.ts`, a escritorio y en Pixel 7, con el worker real procesando la cola). Las capturas de `producto/docs/evidencia/` las genera `producto/apps/web/scripts/capturas.ts` contra la imagen de producción, con los proveedores falsos de GitHub y de IA para que sean reproducibles: por eso el resumen de la tarjeta empieza por «Resumen de prueba».

**En producción con la IA real**: capturas del 2026-12-08 en https://githubmind.2bcores.com, con la cuenta de demostración, OpenRouter y GitHub de verdad.

- Biblioteca a escritorio: el buscador arriba, guardar por URL, importar estrellas, y tres repositorios con su resumen en español, categorías de la taxonomía y las valoraciones de IA y heurística.
  <img src="evidencia/produccion/prod-01-biblioteca-escritorio.jpg" alt="Biblioteca a escritorio con tres repositorios analizados por la IA" width="720">
- «vectores en postgres», la métrica de éxito del PRD: encuentra `pgvector/pgvector` y dice por qué.
  <img src="evidencia/produccion/prod-02-busqueda-vectores-en-postgres.jpg" alt="Búsqueda «vectores en postgres» con pgvector y su «Por qué»" width="720">
- «motor para buscar en mi web», en lenguaje natural: `meilisearch` primero y `pgvector` después, cada uno con su «Por qué».
  <img src="evidencia/produccion/prod-03-busqueda-motor-para-buscar-en-mi-web.jpg" alt="Búsqueda «motor para buscar en mi web» con meilisearch y pgvector" width="720">
- Detalle de `pgvector/pgvector`: resumen, casos de uso, instalación, ventajas y limitaciones del análisis, «Mis datos» y la valoración.
  <img src="evidencia/produccion/prod-04-detalle-pgvector-analisis-ia.jpg" alt="Detalle de pgvector con el análisis de IA completo" width="720">
- Biblioteca a 375 px, con la navegación inferior.
  <img src="evidencia/produccion/prod-05-biblioteca-movil.jpg" alt="Biblioteca en móvil con la navegación inferior" width="280">

«+N estrellas en 7 días» todavía no sale: necesita fotos diarias de dos días distintos, y la primera de producción es del 2026-12-08.

1. Una persona crea una cuenta con email y contraseña y entra directa a su biblioteca vacía, que explica qué es y ofrece pegar la primera URL. Arriba de todo está el buscador: «¿Qué tipo de herramienta necesitas?».

   <img src="producto/docs/evidencia/01-registro-movil.png" alt="Registro en móvil" width="280"> <img src="producto/docs/evidencia/02-biblioteca-vacia-movil.png" alt="Biblioteca vacía" width="280">

2. Pega `https://github.com/pgvector/pgvector` (o cualquier variante: mayúsculas, `.git`, barra final). En segundos ve la tarjeta con estrellas, licencia, lenguaje, topics y última actividad; volver a pegarla se lo dice sin duplicar; una URL de GitLab se rechaza junto al campo.
3. Cambia el estado desde la propia tarjeta y lo marca favorito; el cambio se refleja al momento y vuelve atrás si el servidor lo rechaza. El orden y los filtros viajan en la URL.

   <img src="producto/docs/evidencia/03-biblioteca-con-repositorios-movil.png" alt="Biblioteca con tres repositorios" width="280"> <img src="producto/docs/evidencia/04-biblioteca-filtrada-movil.png" alt="Filtrada por estado En uso" width="280">

4. Mientras tanto el worker analiza el repositorio una vez para todas las cuentas: la tarjeta se completa sola con el resumen, las categorías del catálogo, los tags y las dos valoraciones etiquetadas, «Valoración de IA» para la madurez y «Valoración heurística» para el riesgo de abandono. La biblioteca se filtra también por categoría. Si el análisis falla, la tarjeta lo dice y ofrece «Reintentar»; guardar no depende nunca de la IA.

   <img src="producto/docs/evidencia/07-biblioteca-por-categoria-movil.png" alt="Biblioteca filtrada por categoría con el análisis de IA" width="280">

5. Abre el detalle: métricas, actividad, lenguajes, el análisis completo, sus datos (estado, favorito, rating y notas) y el README de GitHub saneado, sin `script` ni `iframe`.

   <img src="producto/docs/evidencia/05-detalle-movil.png" alt="Detalle de un repositorio" width="280">

6. Días después no recuerda el nombre y escribe en el buscador «vectores similares»: encuentra `pgvector/pgvector` el primero aunque ninguna de esas palabras esté en su nombre ni en su descripción, porque la parte semántica lo trae por significado. Cada resultado lleva su «Por qué»: en qué campos coincide y si entró por similitud. En «Todo RepoGitHubMind» ve también repositorios que guardaron otras cuentas, con «+ Guardar», y nada personal de nadie.
7. Sale y vuelve a entrar; una segunda cuenta que guarda el mismo repositorio no ve ni el estado, ni el rating, ni la nota de la primera.

   <img src="producto/docs/evidencia/06-acceso-movil.png" alt="Pantalla de acceso" width="280">

8. En la biblioteca, el panel «Importa tus estrellas de GitHub» pide su usuario de GitHub, sin contraseña. Sus estrellas públicas entran como tarjetas, y el panel dice cuántas estrellas hay, cuántas entraron nuevas y cuándo se sincronizó. Desde ese momento las estrellas nuevas entran solas una vez al día.
9. Cada día el worker pone al día las cifras de lo guardado y guarda una foto. A partir del segundo día, la tarjeta y el detalle dicen «+1.2k estrellas en 7 días» en acento si crece, y atenuado si no.

El recorrido de los pasos 8 y 9 se hizo a mano en `localhost` con el worker real y OpenRouter. La API y el worker de D1 y D2 tienen pruebas; el panel y la cifra en pantalla no tienen prueba de navegador propia, aparte de las capturas de regresión visual de la biblioteca ([`producto/docs/traceability.md`](producto/docs/traceability.md) §3).

Diseño mobile first, con navegación inferior en móvil y lateral en escritorio, y modo claro u oscuro según el sistema. Desde S12, los colores y las fuentes salen de tokens, con el contraste de cada color medido y una comprobación de CI que rechaza un color fuera de ellos; axe y 16 capturas de regresión visual vigilan las pantallas clave en claro y oscuro, a 375 y 1280 px ([`producto/docs/sistema-de-diseno.md`](producto/docs/sistema-de-diseno.md)). Las pantallas se especifican como requisitos «La interfaz SHALL» en [`producto/docs/specs/`](producto/docs/specs/). Los componentes de `components/ui/` siguen escritos a mano en vez de traídos con `shadcn add`: es deuda declarada ([H-04](producto/docs/hallazgos.md)), no cerrada en esta entrega.

### **1.4. Instrucciones de instalación:**

> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

Requisitos: Node.js 24, pnpm 10, Docker, Git. Verificado en Windows 11 con Git Bash y en Ubuntu (CI). PostgreSQL se publica en el puerto **5434** del host porque 5432 y 5433 suelen estar ocupados ([H-05](producto/docs/hallazgos.md)); las URLs de `.env.example` ya lo llevan.

```bash
git clone https://github.com/rene2bcore/RepoGitHubMind.git
cd RepoGitHubMind
pnpm install --frozen-lockfile                               # instala el monorepo y activa los hooks de git
cp .env.example .env                                         # AUTH_SECRET obligatorio (openssl rand -base64 32); GITHUB_FAKE=1 y AI_FAKE=1 para probar sin red ni clave
docker compose -f docker/docker-compose.yml up -d postgres   # PostgreSQL 16 con pgvector en localhost:5434, dos bases: desarrollo y pruebas
pnpm db:migrate                                              # migraciones 0000 a 0010 de Drizzle
pnpm db:seed                                                 # taxonomía y usuario de desarrollo dev@repogithubmind.local / desarrollo123
pnpm dev                                                     # web en http://localhost:3000 y worker a la vez (pnpm dev:web / dev:worker)
```

Con IA real: `AI_FAKE=0`, `AI_PROVIDER=openrouter` y una clave de OpenRouter en `AI_API_KEY`. El modelo sale de `AI_MODEL_ANALYSIS` y `AI_MODEL_EMBEDDING`; vacíos, se usan los de `packages/ai/src/defaults.ts`. Con la IA activa y sin clave, el worker no arranca y dice qué variable corregir.

GitHub sin `GITHUB_TOKEN` permite 60 peticiones por hora y cada guardado gasta cuatro. Con un token fino de solo lectura sobre repositorios públicos son 5 000, y además se enciende el refresco diario de D2: sin token, el worker lo deja apagado y lo dice al arrancar. Con `GITHUB_FAKE=1` no hay red y hay tres repositorios grabados. Las trazas de OpenTelemetry son opcionales: `docker compose -f docker/docker-compose.yml --profile observabilidad up -d otel-collector` y `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`.

Pruebas: `pnpm test` (Vitest, 222 pruebas contra la base de pruebas, ninguna llama a GitHub ni a la IA) y `pnpm test:e2e` (Playwright; la primera vez `pnpm --filter web exec playwright install chromium`; las capturas de regresión visual solo corren en Linux, que es donde están sus líneas base). Con GNU Make (macOS, Linux, WSL): `make setup` y `make start`. Variables de entorno, todas documentadas y sin valores reales, en [`producto/.env.example`](producto/.env.example).

El stack de producción en local, el mismo que corre en el servidor y en el job `imagenes` de CI:

```bash
cp docker/.env.example docker/.env      # POSTGRES_PASSWORD, AUTH_SECRET, AUTH_URL=http://localhost:3000, TRUST_PROXY=false
docker compose -f docker/docker-compose.prod.yml --env-file docker/.env up -d --build --wait postgres web worker
curl -fsS http://localhost:3000/api/health/ready
```

Despliegue en el servidor: sección 2.4 y [`producto/docs/deployment-hostinger.md`](producto/docs/deployment-hostinger.md).

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

> Usa el formato que consideres más adecuado para representar los componentes principales de la aplicación y las tecnologías utilizadas. Explica si sigue algún patrón predefinido, justifica por qué se ha elegido esta arquitectura, y destaca los beneficios principales que aportan al proyecto y justifican su uso, así como sacrificios o déficits que implica.

```mermaid
C4Container
    title Contenedores de RepoGitHubMind

    Person(usuario, "Persona que colecciona repositorios", "Navegador movil o de escritorio")
    System_Ext(githubapi, "GitHub REST API", "Metadata README licencia topics lenguajes releases")
    System_Ext(ia, "OpenRouter", "Analisis estructurado y embeddings. Reemplazable por configuracion")

    System_Boundary(rgm, "RepoGitHubMind") {
        Container(web, "Web", "Next.js App Router en apps/web puerto 3000", "Pantallas mobile first. Sesion propia con cookie HttpOnly. Trece Route Handlers bajo /api/v1")
        Container(worker, "Worker", "Proceso Node en apps/worker", "Toma background_jobs con FOR UPDATE SKIP LOCKED. Analisis. Embeddings. Estrellas. Refresco diario con su programador")
        ContainerDb(db, "PostgreSQL 16 + pgvector", "Docker", "Relacional. Texto completo. Vectores. Cola. Fotos diarias. Coste de IA")
    }

    Rel(usuario, web, "Usa", "HTTPS")
    Rel(web, db, "Drizzle", "SQL")
    Rel(worker, db, "Toma trabajos y escribe resultados", "SQL")
    Rel(web, githubapi, "Metadata al guardar. Usuario al conectar", "HTTPS")
    Rel(worker, githubapi, "Estrellas. Refresco diario", "HTTPS")
    Rel(web, ia, "Embedding de la consulta al buscar", "HTTPS")
    Rel(worker, ia, "Analisis y embeddings", "HTTPS")
```

**Patrón: monolito modular** ([ADR-0006](producto/docs/adr/0006-monolito-modular.md)) con un worker aparte y **PostgreSQL + pgvector como única infraestructura de datos** ([ADR-0007](producto/docs/adr/0007-postgresql-y-pgvector.md)): relacional, texto completo, vectores y cola en la misma base. Dentro de la aplicación, `UI → servicios de aplicación → dominio → infraestructura`, sin lógica de negocio en componentes React. GitHub y la IA se llaman solo a través de sus interfaces (`GitHubProvider`, `AIProvider`), con una implementación falsa de cada una para probar sin red.

**Por qué**: el prompt maestro fija «Time to Market > sobrearquitectura», coste de un VPS, y prohíbe microservicios, Redis, Elasticsearch y vector DB externa en MVP. Una sola cosa que desplegar, respaldar y pagar. **Beneficios**: un `docker compose`, un `pg_dump` que lo cubre todo, y módulos (`packages/ai`, `packages/search`) que pueden convertirse en servicios el día que una métrica real lo pida. **Sacrificios**: web y worker comparten esquema y se despliegan juntos; la búsqueda vectorial en PostgreSQL rinde peor que una vector DB dedicada por encima de cientos de miles de repositorios, que no es el volumen del MVP; el worker aparte obliga a que guardar responda con la metadata y el resumen llegue después, que es a la vez una limitación y el comportamiento deseado; y buscar depende del proveedor de embeddings en la petición: si no responde, la búsqueda sigue en modo léxico y la respuesta lo dice (`meta.mode`). El descubrimiento de la Entrega final añade uno: todas las cuentas comparten el token de GitHub del servidor, porque leer estrellas públicas no necesita la identidad de nadie ([ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md)). A cambio, las estrellas privadas quedan para el OAuth de R2, y el programador del worker reparte el cupo de 5 000 peticiones por hora entre el refresco y las sincronizaciones.

Contexto y componentes: [`producto/docs/architecture.md`](producto/docs/architecture.md). Arquitectura de IA: [`producto/docs/ai-architecture.md`](producto/docs/ai-architecture.md).

### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

| Componente | Tecnología | Qué hace |
|---|---|---|
| Web (`apps/web`) | Next.js 16 App Router, React 19, TypeScript strict, Tailwind 4, Lucide, react-markdown | Pantallas mobile first de acceso, biblioteca con el panel de estrellas, detalle y búsqueda; sesión propia con token opaco, guardado como SHA-256 en PostgreSQL, y cookie `rgm_session` HttpOnly ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md): Auth.js vuelve con OAuth en R2); trece Route Handlers bajo `/api/v1` que validan con Zod antes de resolver ids; un manejador de errores único que nunca devuelve traza ni SQL; README saneado; CSP con nonce y HSTS (`src/proxy.ts`); `/api/health` y `/api/health/ready` para el despliegue |
| Worker (`apps/worker`) | Node, tabla propia `background_jobs` tomada con `FOR UPDATE SKIP LOCKED` ([ADR-0010](producto/docs/adr/0010-cola-de-trabajos-en-postgresql.md), decidido frente a `pg-boss`) | `ANALYZE_REPOSITORY`: llama al proveedor de IA, valida la salida con Zod con un reintento, mapea las categorías al catálogo, registra el coste y encola el embedding. `GENERATE_EMBEDDING`: vectoriza solo si el texto cambió (`source_hash`). `SYNC_GITHUB_STARS`: mete las estrellas de una conexión en la biblioteca de esa cuenta, sin una petición por repositorio, e `IMPORT_REPOSITORY` completa solo lo que el corpus no conocía. `REFRESH_REPOSITORY`: una llamada a GitHub, y README, lenguajes y release solo si hubo push; sin IA. Un programador, cada diez minutos, encola hasta 20 refrescos y 2 sincronizaciones de lo más atrasado, y se apaga sin `GITHUB_TOKEN`. Encolado idempotente por índice único parcial, backoff exponencial y ventana de reintento del error. Purga las sesiones caducadas cada hora |
| `packages/ai` | `AIProvider`, `EmbeddingProvider`, `AIProviderRegistry` | OpenRouter para análisis y embeddings con `fetch` inyectable, y proveedores falsos deterministas con `AI_FAKE=1`; elegidos por variables `AI_*`, sin ningún nombre de modelo fuera de `defaults.ts`. README recortado a `AI_MAX_README_CHARS`; regla de caché `analysisStaleReason` que preguntan la web al encolar y el worker antes de llamar; heurística de riesgo de abandono; mapeo al catálogo de categorías ([ADR-0009](producto/docs/adr/0009-proveedor-de-ia-reemplazable.md)) |
| `packages/search` | PostgreSQL FTS + pgvector + RRF | Texto semántico por repositorio con su hash; documento léxico en `search_vector` con la configuración `simple`; lista léxica; lista vectorial por coseno con umbral mínimo por modelo (0,32 medido para `text-embedding-3-small`); fusión con Reciprocal Rank Fusion, k = 60; y la explicación de por qué aparece cada resultado |
| `packages/db` | Drizzle ORM, drizzle-kit | Esquema, nueve migraciones, seeds (taxonomía en todos los entornos, usuario de desarrollo solo fuera de producción), cola y purga de sesiones; `upsertRepository`, que comparten web y worker y escribe la foto del día en cada lectura de GitHub, y `starsGained`; elige la base según el entorno ([ADR-0003](producto/docs/adr/0003-aislamiento-de-la-base-de-datos-en-pruebas.md)) |
| `packages/github` | GitHub REST API con `fetch` nativo | `GitHubProvider` real (repo, lenguajes, README, última release, resumen en una llamada para el refresco, usuario y estrellas paginadas por `Link` con tope de 1 000; 404 y límite a errores tipados; no vuelve a llamar hasta que pase la ventana; el token nunca sale del servidor) y falso con `GITHUB_FAKE=1` |
| `packages/shared` | Zod 4, zod-to-openapi, OpenTelemetry | Errores tipados, esquemas Zod compartidos entre web, worker y contrato, normalizador de URL, variables de entorno validadas; trazas que solo salen con `OTEL_EXPORTER_OTLP_ENDPOINT` y pasan por una lista blanca de atributos; `paraElLog`, que quita los parámetros de una consulta antes de escribir un error |
| PostgreSQL 16 + pgvector | Docker | Usuarios y sesiones, repositorios globales, relaciones privadas, análisis, embeddings, taxonomía, tags, cola, uso de IA, conexiones con GitHub y fotos diarias |

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

> Representa la estructura del proyecto y explica brevemente el propósito de las carpetas principales, así como si obedece a algún patrón o arquitectura específica.

Monorepo con pnpm workspaces, sin Turborepo mientras no haga falta:

```text
RepoGitHubMind/
  apps/web/         Next.js: src/app/ (pantallas y Route Handlers), src/modules/ (servicios de aplicación: auth, repositories, search, discovery),
                    src/lib/ (http, sesión, rate limit, cliente de la API), src/components/, src/openapi/ (genera el contrato),
                    tests/ (integración y evaluación de la búsqueda), e2e/ (flujo, accesibilidad y regresión visual), scripts/ (contrato y capturas)
  apps/worker/      Proceso Node: análisis, embeddings, estrellas, refresco diario y su programador, purga de sesiones, tests/
  packages/db/      Esquema Drizzle, migraciones 0000 a 0010, seeds, cola, fotos diarias, cliente por entorno
  packages/github/  GitHubProvider real y falso
  packages/ai/      AIProvider y EmbeddingProvider, registro, OpenRouter y falsos, prompts, esquema de salida, heurística, mapeo de taxonomía
  packages/search/  Texto semántico, documento léxico, listas léxica y vectorial, RRF, explicación
  packages/shared/  Tipos, errores tipados, esquemas Zod, normalizador de URL, entorno validado
  packages/config/  eslint, prettier, tsconfig compartidos
  docker/           docker-compose.yml de desarrollo (postgres); docker-compose.prod.yml, Dockerfile.web y Dockerfile.worker de producción
  deploy/           Scripts del servidor: preparar el VPS, desplegar, backup y restauración de prueba
  docs/             PRD, arquitectura, modelo de datos, taxonomía, IA, roadmap, specs, ADR, trazabilidad, runbooks, hallazgos,
                    sistema de diseño, SLO, evidencia
  scripts/          Lo que CI ejecuta: verificador de documentación, catálogo de mutaciones, recuento de pruebas, pruebas de los hooks,
                    auditoría de dependencias, Trivy y gitleaks por digest
  .github/          Workflows de verificación (bloquea), revisión adversarial (informa) y despliegue manual con aprobación
  .githooks/        pre-commit (rama) y commit-msg (convencional)
```

Las dependencias van en una sola dirección: `apps/*` usan `packages/*`, y ningún paquete conoce a las aplicaciones. `packages/shared` solo depende de la configuración compartida; `packages/search` usa `packages/ai` y `packages/db`. Las reglas que el código no explica solo (identidad desde la sesión, IA cacheada por repositorio, búsqueda que no mezcla cuentas) están en [`producto/CLAUDE.md`](producto/CLAUDE.md).

### **2.4. Infraestructura y despliegue**

> Detalla la infraestructura del proyecto, incluyendo un diagrama en el formato que creas conveniente, y explica el proceso de despliegue que se sigue

```mermaid
flowchart LR
    u[Navegador] -->|HTTPS| edge["Cloudflare<br/>githubmind.2bcores.com<br/>termina TLS"]
    subgraph vps["VPS Ubuntu 24.04 en Hostinger, compartido con otras aplicaciones"]
        subgraph compose["docker-compose.prod.yml, proyecto repogithubmind"]
            cf["cloudflared<br/>túnel repogithubmind"]
            web["web :3000<br/>en el host solo 127.0.0.1:3100"]
            wk[worker]
            mig["migrate<br/>migraciones y taxonomía, antes de arrancar"]
            pg[("postgres 16 + pgvector<br/>sin puerto publicado")]
            web --> pg
            wk --> pg
            mig --> pg
        end
        bk["deploy/backup.sh<br/>pg_dump, solo copia local"] --> pg
    end
    edge -->|túnel saliente, ningún puerto abierto| cf
    cf -->|web:3000| web
    web -->|HTTPS| gh[GitHub REST API]
    wk -->|HTTPS| gh
    web -->|HTTPS| or[OpenRouter]
    wk -->|HTTPS| or
    subgraph ci["GitHub Actions"]
        ver["Verificación, en cada push<br/>código, 222 pruebas, contrato, Playwright, secretos, documentación, mutaciones"]
        img["imagenes<br/>construye web y worker, Trivy, y levanta el stack de producción"]
        dep["Desplegar, manual<br/>solo main, environment produccion con aprobación"]
    end
    op[Despliegue a mano por SSH] -->|deploy/desplegar.sh| compose
    dep -.->|SSH como rgm<br/>sin usar todavía en el VPS compartido| compose
```

**Imágenes y stack** (en `main`, probados en CI): `docker/Dockerfile.web` construye Next.js con `output: standalone` sobre `node:24-slim` y corre como usuario sin privilegios; `docker/Dockerfile.worker` ejecuta el worker con `tsx`. `docker/docker-compose.prod.yml` levanta `postgres` sin puerto publicado, `migrate` (migraciones y seed de la taxonomía, una vez, y web y worker no arrancan hasta que termina bien), `web` publicada solo en `127.0.0.1` y `worker`; `cloudflared` va en el perfil `tunnel`, que es el que usa producción, y lleva el tráfico del túnel a `web:3000`. La web expone `/api/health` (el proceso vive) y `/api/health/ready` (llega a la base; `503` sin detalle si no). En producción `GITHUB_FAKE` y `AI_FAKE` están fijados a `0` en el propio compose, y los secretos viven solo en `docker/.env` del servidor con permisos `600`. Ahí va también `GITHUB_TOKEN`, un token fino de GitHub de solo lectura sobre repositorios públicos: sin él, el refresco diario y la sincronización diaria de estrellas quedan apagados.

**Proceso de despliegue:**

1. Cada push a una rama con PR pasa `Verificación`, y su job `imagenes` construye las dos imágenes, las escanea con Trivy (corta con un CRITICAL sin excepción declarada), levanta `docker-compose.prod.yml` y exige `/api/health/ready` en `200`. Una imagen que no arranca no llega a `main`.
2. Solo se despliega `main`, y solo a mano: el workflow `Desplegar en el VPS` (`.github/workflows/desplegar.yml`, S13) se lanza con `workflow_dispatch`, en el environment `produccion`, y antes de conectar comprueba por la API que ese environment pide aprobación. Entra por SSH como el usuario `rgm`, con una clave dedicada y la huella del servidor fijada, y ejecuta `deploy/desplegar.sh`: backup de la base si ya existe, trae el commit, construye, levanta con `up --wait` y comprueba `/api/health/ready`; con un commit como argumento sirve de vuelta atrás. En el VPS compartido este workflow todavía no sirve: entra como `rgm` en `/opt/repogithubmind`, y faltan ese usuario y los secretos `VPS_HOST`, `VPS_SSH_KEY` y `VPS_KNOWN_HOSTS` del environment. El primer despliegue se hizo a mano por SSH con el mismo `deploy/desplegar.sh`.
3. **Primer despliegue, el 2026-12-08**, por Rene López con Claude Code: primero `974158a`, la rama de RGM-14, como prueba, y después `main` en `33224ed`, con las migraciones hasta la `0010`. No falló. Antes de lanzarlo salieron cuatro ajustes: el puerto 3000 estaba ocupado (`WEB_PORT=3100`); `deploy/preparar-vps.sh` no se puede usar en un VPS compartido; el túnel no tenía ingress (`TUNNEL_URL=http://web:3000`); y el `prune` de imágenes era de todo el servidor, y ahora es solo de este proyecto.
   - **Entrada y TLS**: el VPS lo comparten otras aplicaciones que ya usan los puertos 80, 443 y 3000, así que no se abrió ningún puerto. El tráfico entra por el Cloudflare Tunnel `repogithubmind`, creado con `cloudflared tunnel create` y enrutado a `githubmind.2bcores.com` con `cloudflared tunnel route dns`. Cloudflare termina TLS, y `cloudflared`, dentro del proyecto compose, lo manda a `web:3000`, que en el host escucha solo en `127.0.0.1:3100`. La regla de rate limiting de Cloudflare todavía no está creada.
   - **Aislamiento**: red, volumen y contenedores son del proyecto compose `repogithubmind`, con límites de memoria y CPU por servicio para que un pico suyo no tumbe a las otras aplicaciones. La contraseña de la base, `AUTH_SECRET` y el token del túnel se generaron en el VPS y se escribieron en `docker/.env`, con permisos `600`, sin pasar por la pantalla ni por el chat.
   - **Endurecimiento**: en la URL pública las respuestas llevan `Content-Security-Policy` con nonce, `Strict-Transport-Security: max-age=31536000`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`. El del sistema (SSH solo con clave, firewall, actualizaciones automáticas) no lo aplica este proyecto: en un VPS compartido le toca a quien lo administra, y `deploy/preparar-vps.sh` no se ejecutó.
   - **Comprobación**: `/api/health/ready` en `https://githubmind.2bcores.com` responde `200` con `{"status":"ok","database":"ok"}` (2026-12-08).
4. **Backups**: `deploy/backup.sh` hace `pg_dump` a `backups/` del VPS, y `desplegar.sh` hace uno `predespliegue` antes de migrar. Retención: 7 diarios, 4 semanales, 3 mensuales y 3 predespliegue. **Solo hay copia local**: no hay bucket ni credenciales de Cloudflare R2, así que perder el VPS se lleva la base y sus backups, y aun así el script sale con 0. Queda abierto como H-36, en el [PR #38](https://github.com/rene2bcore/RepoGitHubMind/pull/38). Restauración de prueba con `deploy/restaurar.sh` el 2026-12-08, sobre el despliegue de prueba: OK, con 9 migraciones en el dump y la base todavía sin cuentas. El script restaura en una base aparte, cuenta las filas, exige migraciones registradas y la borra; no arranca `web` contra ella. Desde el 2026-12-08, el `crontab` del usuario de despliegue lanza el backup cada día a las 03:30 UTC y la restauración de prueba los lunes a las 04:15 UTC, con `APP_DIR=$HOME/repogithubmind` y la salida en `backups/backup.log` y `backups/restaurar.log`.

Guía completa: [`producto/docs/deployment-hostinger.md`](producto/docs/deployment-hostinger.md). `deploy/` entró en `main` con el [PR #36](https://github.com/rene2bcore/RepoGitHubMind/pull/36) de RGM-14; el registro del primer despliegue y la sección del VPS compartido de la guía están en el [PR #38](https://github.com/rene2bcore/RepoGitHubMind/pull/38). Nada depende de Vercel. Cómo se apoyó la IA en el despliegue, con lo que pidió el autor y el ajuste humano: [`prompts.md` §2.4](prompts.md#24-infraestructura-y-despliegue).

**Observabilidad** (S14): lo que se promete y cómo se mide está en [`producto/docs/slo/`](producto/docs/slo/README.md). Son dos objetivos:

- Disponibilidad del 99,5 %, medida desde fuera sobre `/api/health/ready` con un monitor de UptimeRobot por palabra clave.
- Latencia p95 de la búsqueda por debajo de 800 ms, medida con los spans de OpenTelemetry.

Cada objetivo lleva su presupuesto de errores y sus avisos de burn rate. En producción el collector no está desplegado, así que el objetivo de latencia queda definido pero sin medir. **[PENDIENTE-DESPLIEGUE: monitor de uptime dado de alta sobre la URL pública, con su fecha]**

**CI en GitHub Actions**, en cada push. `Verificación` bloquea, en siete jobs:

- `codigo`: decide si el push trae código que verificar.
- `verificar`: lint, tipos, formato, auditoría de dependencias, 222 pruebas con su recuento contrastado con `CLAUDE.md`, y la comparación del contrato.
- `navegador`: Playwright a escritorio y en móvil, con axe y regresión visual.
- `imagenes`: las dos imágenes de producción, con CSP y HSTS comprobados en la imagen y Trivy.
- `secretos`: gitleaks sobre los commits del PR, con la configuración de la base.
- `documentacion`: verificador con 21 comprobaciones, pruebas de los hooks y «todo `fix:` deja una prueba».
- `mutaciones`: catálogo de 62 mutaciones.

Las acciones van fijadas por SHA, y pnpm no resuelve versiones de menos de siete días. `Revisión adversarial` no bloquea: Claude lee el diff contra las specs y publica graves y menores en el PR. Encontró graves reales en H1, H2, H4 y H5, y cada uno se reprodujo con una prueba en rojo y se arregló antes de seguir. Los tres graves que encontró en D1 y D2 se corrigieron después en el [PR #37](https://github.com/rene2bcore/RepoGitHubMind/pull/37), cada uno con su prueba o comprobación y su mutación (sección 7).

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

Lo que se protege ante todo son los datos personales de cada cuenta sobre repositorios públicos: notas, estado, rating, favorito. **Nunca salen a otro usuario** ([ADR-0008](producto/docs/adr/0008-repository-global-y-userrepository-privada.md)), tampoco a través de la IA ni de la búsqueda.

| Práctica | Cómo |
|---|---|
| Autorización en el servidor desde la sesión | `getSessionUser()` es la única fuente de identidad; un `userId` del cliente se ignora; toda query sobre `user_repositories` filtra por la sesión; un id ajeno responde `404` igual que uno inexistente |
| La búsqueda no mezcla cuentas | `search_vector` y `repository_embeddings` salen solo del repositorio global y su análisis, nunca de `user_repositories`; en el corpus global `personal` es siempre la relación de quien busca o `null`, y `status` o `favorite` con `scope=global` son `422`. Dos mutaciones lo vigilan en CI: `busqueda-global-privada` y `busqueda-biblioteca-privada` |
| Ningún error revela traza, SQL ni rutas | Manejador único; `5xx` responde `{ "errors": [{ "message": "Error interno del servidor" }] }`; `DEBUG_HTTP_ERRORS=false` en todos los entornos ([ADR-0004](producto/docs/adr/0004-el-volcado-de-depuracion-va-apagado.md)); `/api/health/ready` responde `503` sin detalle. Tampoco el log: el de un error no lleva los parámetros de la consulta, ni en la web ni en el worker ([H-22](producto/docs/hallazgos.md), [H-30](producto/docs/hallazgos.md)), y las trazas solo llevan atributos de una lista blanca, nunca contenido de los usuarios ni tokens |
| Validación de entrada y de la IA con Zod | Formularios, Route Handlers, variables de entorno y la salida del modelo; se valida antes de resolver ids ([ADR-0005](producto/docs/adr/0005-validar-antes-de-resolver.md)); los esquemas de query son `strict`: un parámetro desconocido o repetido es `422`, no se ignora ([H-08](producto/docs/hallazgos.md), [H-11](producto/docs/hallazgos.md)). Una salida de IA inválida dos veces deja el análisis `FAILED` sin guardar nada |
| El README no da órdenes a la IA | El prompt de análisis declara la descripción y el README como contenido del repositorio, no como instrucciones, y la salida solo se acepta si pasa el esquema; las categorías salen del catálogo, nunca se crean |
| Cookies seguras, sesiones y CSRF | Cookie `rgm_session` `HttpOnly`, `SameSite=Lax`, `Secure` bajo HTTPS; la base guarda el SHA-256 del token, no el token (H-18, migración `0006`); en producción detrás de un proxy, `AUTH_URL` tiene que ser https; todo cuerpo exige `Content-Type: application/json` y no pasa de 64 KB; salir borra la sesión en la base, y el worker purga las caducadas cada hora ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)) |
| Cabeceras | CSP con nonce por petición, sin `unsafe-eval`, y HSTS, comprobadas por CI en la imagen de producción ([H-24](producto/docs/hallazgos.md)) |
| Rate limiting | Registro y acceso por dirección **y por cuenta**; la dirección solo se cree con `TRUST_PROXY=true` detrás del proxy propio ([H-07](producto/docs/hallazgos.md), hallado por el revisor adversarial), y una IPv6 cuenta por su /64; guardar, buscar, pedir análisis y conectar con GitHub, por cuenta; el límite de GitHub se lee de sus cabeceras y no se insiste hasta que pase la ventana. Deuda aceptada: cualquiera puede bloquear el acceso de otra cuenta con 11 intentos por minuto, porque arreglarlo reabre H-07 ([H-27](producto/docs/hallazgos.md)) |
| Descubrimiento sin credenciales | Conectar con GitHub pide solo el nombre de usuario: no hay contraseña, OAuth ni cookie de GitHub de nadie, y `github_connections` no guarda ninguna credencial. La conexión es privada como `user_repositories`, y la sincronización escribe solo en la biblioteca de la cuenta del trabajo (mutación `ADR-0014`). Las tendencias salen de la API de búsqueda de GitHub, sin leer el HTML de `github.com/trending` ([ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md)) |
| Coste de IA acotado | Un análisis por repositorio para todas las cuentas, vigente 90 días; README recortado a `AI_MAX_README_CHARS`; embedding solo si cambió el texto; cada llamada, con sus tokens y coste estimado, en `ai_usage`. La mutación `ADR-0009` rompe la caché y CI se pone en rojo |
| README de GitHub saneado | `react-markdown` con `skipHtml`: sin `script`, `iframe` ni HTML crudo; recortado en 1 MB al guardarlo ([H-23](producto/docs/hallazgos.md)); probado con un README hostil sin navegador y en el E2E |
| Sin SSRF | Solo se llama a `api.github.com` con `owner/name` normalizado, nunca a la URL tal como llegó; probado en el proveedor con `fetch` grabado |
| Secretos solo en el servidor | `AUTH_SECRET`, `GITHUB_TOKEN`, `AI_API_KEY`, `POSTGRES_PASSWORD`: en `.env` fuera del repositorio, y en producción en `docker/.env` con permisos `600`, que `deploy/desplegar.sh` comprueba antes de desplegar; el verificador de CI rechaza valores reales en los `.env.example`, y gitleaks revisa los commits de cada PR con la configuración de la base, sin que el PR pueda aflojarla ([H-15](producto/docs/hallazgos.md)) |
| Contenedores y servidor | PostgreSQL sin puerto publicado en producción; todo puerto que publica Docker escucha solo en `127.0.0.1`, también el PostgreSQL de desarrollo ([H-25](producto/docs/hallazgos.md)); imagen web con usuario sin privilegios; imagen del worker solo con dependencias de producción. En producción, web solo en `127.0.0.1:3100` y ningún puerto abierto: entra por un Cloudflare Tunnel saliente, con TLS en Cloudflare, y las respuestas llevan CSP con nonce, HSTS de un año y `X-Frame-Options: DENY`. El endurecimiento del sistema del VPS (SSH, firewall, actualizaciones) es de quien administra ese servidor compartido |
| Cadena de suministro (S13) | Acciones de los workflows fijadas por SHA; ningún checkout de CI guarda la credencial ([H-26](producto/docs/hallazgos.md)); pnpm no resuelve versiones de menos de siete días, y cada excepción lleva motivo y fecha de caducidad que el verificador vigila; `pnpm audit --audit-level=high` corta, y solo reintenta un fallo de red; Trivy corta las imágenes con un CRITICAL; Dependabot semanal con siete días de espera; ninguna dependencia nueva sin comprobarla en el registro de npm |
| Despliegue | Solo `main`, solo a mano y con aprobación en el environment `produccion`; el workflow comprueba que la aprobación existe antes de conectar, y la huella del servidor va fijada, sin `StrictHostKeyChecking=no` |

La auditoría de seguridad de la Entrega final (S14) la hizo un subagente `security-auditor` de solo lectura sobre todo el repositorio. Encontró hallazgos en 6 de sus 9 controles, que quedaron arreglados como H-17 a H-26, cada uno visto en rojo con su prueba y con su mutación. Después apareció H-31: un formulario enviado antes de hidratar ponía la contraseña en la URL; se corrigió en el [PR #31](https://github.com/rene2bcore/RepoGitHubMind/pull/31). La importación `.txt` (S1) no está construida; sus reglas de tamaño y MIME están escritas en la spec para cuando entre. Detalle y qué prueba cubre cada práctica: [`producto/SECURITY.md`](producto/SECURITY.md) y [`producto/docs/traceability.md`](producto/docs/traceability.md).

### **2.6. Tests**

> Describe brevemente algunos de los tests realizados

222 pruebas de Vitest (96 en `apps/web`, 36 en `apps/worker`, 90 en `packages/`), Playwright a escritorio y en móvil (el flujo principal, axe y 16 capturas de regresión visual), y un catálogo de 62 mutaciones, todo en CI en cada push. El número vive solo en `producto/CLAUDE.md` y CI lo contrasta con lo que ejecuta el runner. Ninguna prueba llama a GitHub ni a la IA: los proveedores falsos se eligen por entorno. Qué escenario de cada spec cubre cada prueba: [`producto/docs/traceability.md`](producto/docs/traceability.md). Algunas:

- **Integración, contra PostgreSQL real** (`apps/web/tests/`): «un email desconocido responde igual que una contraseña equivocada»; «la carrera de altas la para el índice único y responde 422, no 500»; «rotar la cabecera de dirección no da más intentos contra la misma cuenta (H-07)»; «la segunda cuenta que guarda lo mismo no vuelve a pedirlo a GitHub y solo crea su relación»; «el id de la relación de otra cuenta es 404 al leer y al modificar, igual que uno inexistente».
- **Búsqueda** (`apps/web/tests/search.test.ts`): «“vectores similares”, sin ninguna palabra en común, encuentra pgvector primero por significado»; «un repositorio recién guardado, sin embedding todavía, aparece por coincidencia léxica; con el proveedor caído o la IA apagada la búsqueda sigue en modo léxico»; «en global, la nota, el estado y el rating de Ada no salen ni se buscan para Grace; en library cada una ve solo lo suyo».
- **Análisis de IA y worker** (`apps/worker/tests/`): «una salida que se pasa de largo dos veces deja FAILED al primer intento, sin guardar nada inválido, con las dos llamadas en ai_usage»; «“quantum finance” queda como tag de IA y se cuenta; ninguna categoría nueva»; «repetir el trabajo sobre un análisis vigente no llama; forzado sí, y si falla se conserva el anterior»; «si el texto cambia mientras se vectoriza, el trabajo vuelve a pedirlo y lo guardado es del texto vigente»; «dos workers no toman el mismo trabajo».
- **Unitarias** (`packages/`): el proveedor de GitHub con `fetch` grabado (cabeceras, token que no sale, 404, 403 y 429 con la ventana de reintento), 16 variantes de URL, la fusión RRF, la explicación de cada resultado, el mapeo al catálogo, el README hostil con `<script>` e `<iframe>`, y el aislamiento de la base de pruebas preguntando a la conexión viva por `current_database()`.
- **Descubrimiento** (`apps/web/tests/github-connection.test.ts` y `estrellas-ganadas.test.ts`, `apps/worker/tests/estrellas.test.ts` y `refresco.test.ts`, `packages/db/tests/fotos.test.ts`): «la conexión es de la cuenta: otra cuenta lee null y no puede desconectarla»; las estrellas de una cuenta no entran en la biblioteca de otra, y lo que el corpus ya conocía no se vuelve a pedir a GitHub; el refresco hace una sola llamada si no hubo push y no gasta IA; lo que GitHub no encontró no se vuelve a pedir hasta el día siguiente; las estrellas ganadas no salen con una sola foto ni con una foto de hace más de un día.
- **Evaluación de la búsqueda** (S15, `apps/web/tests/evaluacion-busqueda.test.ts`): 16 consultas sobre 24 repositorios, por la API y el worker de verdad. La híbrida da recall@10 de 1, frente a 0,9375 solo con texto y 0,75 solo con vectores, y la prueba exige recall@5 ≥ 0,9 y recall@10 ≥ 0,95. Mide la fusión y la parte léxica con el proveedor de embeddings falso, no el modelo: CI no tiene clave de IA a propósito. El encargo y su ajuste humano: [`prompts.md` §2.6](prompts.md#26-tests). Otra prueba fija que `ai_usage` no guarda el README, ni el prompt, ni la salida del modelo; lo único escrito por el modelo que guarda, a propósito, son las categorías que el catálogo no conoce.
- **Navegador** (`apps/web/e2e/`, escritorio y Pixel 7, con el worker real): `flujo.e2e.ts` recorre registrarse, guardar por URL, repetir, rechazar GitLab, ver llegar el análisis, filtrar por categoría, cambiar estado y favorito desde la tarjeta, anotar en el detalle, buscar, comprobar que el README hostil no incrusta nada, salir, volver a entrar, y que una segunda cuenta no ve nada de la primera. `accesibilidad.e2e.ts` exige cero violaciones graves de axe en claro y en oscuro. `visual.e2e.ts` compara 16 capturas (4 pantallas, claro y oscuro, 375 y 1280 px) con líneas base de Linux, que se renuevan desde el artefacto de CI y se revisan a mano antes de fijarlas.
- **Mutaciones** (`scripts/mutaciones.mjs`, 62): cada comprobación se demuestra reintroduciendo el defecto y viendo el rojo **por su motivo**. Algunas de producto: `ADR-0003` (la suite vuelve a la base de desarrollo), `ADR-0004` (un 500 revela el mensaje), `ADR-0005` (la carrera de altas responde 500), `repositorio-unico` (cada cuenta vuelve a pedir a GitHub), `ADR-0009` (la caché deja de reutilizar el análisis y cada cuenta vuelve a pagar la IA), `busqueda-global-privada` y `busqueda-biblioteca-privada` (la búsqueda cruza datos personales entre cuentas), `ADR-0014` (la conexión con GitHub deja de filtrar por la cuenta), `RGM-16-una-llamada` (el refresco pide el README sin push) y `flujo-principal` (la biblioteca deja de ser privada: muerden la prueba con dos cuentas **y** Playwright). Las de S12 a S15 reintroducen los hallazgos de la auditoría, el contraste original de los tokens y los huecos de la cadena de suministro.

Además, `scripts/verificar-docs.mjs` contrasta la documentación con el código en 21 comprobaciones: la tabla de rutas contra el contrato, los enlaces, los ADR, los `.env.example` sin secretos, las acciones por SHA, las excepciones de Trivy y de pnpm con su fecha, los colores fuera de los tokens, cada hallazgo abierto con su reproducción y el diagrama del modelo de datos contra el esquema, entre otras. Estrategia por capas: [`producto/docs/estrategia-de-pruebas.md`](producto/docs/estrategia-de-pruebas.md).

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

> Recomendamos usar mermaid para el modelo de datos, y utilizar todos los parámetros que permite la sintaxis para dar el máximo detalle, por ejemplo las claves primarias y foráneas.

```mermaid
erDiagram
    users ||--o{ user_repositories : "guarda"
    users ||--o{ sessions : "abre"
    users ||--o| github_connections : "conecta"
    repositories ||--o{ repository_snapshots : "foto diaria"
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
    sessions {
        text token PK "SHA-256 del token de la cookie"
        uuid user_id FK
        timestamptz expires_at
        timestamptz created_at
    }
    github_connections {
        uuid user_id PK "FK, una por cuenta"
        text username "login de GitHub, sin credenciales"
        text status "QUEUED SYNCING SYNCED FAILED"
        int starred_count
        int imported_count
        boolean truncated "mas de 1000 estrellas"
        text last_error
        timestamptz last_synced_at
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
    repository_snapshots {
        uuid repository_id PK "FK"
        date captured_on PK "una foto por dia, UTC"
        int stars
        int forks
        int open_issues
    }
    user_repositories {
        uuid id PK
        uuid user_id FK
        uuid repository_id FK
        text status "NEW ... ARCHIVED"
        boolean favorite
        smallint rating "1..5 o null"
        text notes "max 4000"
        text source "url | github-star"
        timestamptz saved_at
        timestamptz reviewed_at
    }
    repository_analyses {
        uuid id PK
        uuid repository_id FK, UK "uno por repositorio"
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
        text last_error
        timestamptz ai_analyzed_at
        timestamptz expires_at
    }
    repository_embeddings {
        uuid repository_id PK
        vector embedding "1536 dimensiones"
        text model
        text source_hash "del texto vectorizado"
    }
    categories {
        uuid id PK
        uuid parent_id FK
        text slug UK
        text name
        text path UK
        int depth
        text[] synonyms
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
        text error
        text[] unmapped_categories "propuestas fuera del catalogo"
    }
    background_jobs {
        uuid id PK
        text type "IMPORT_REPOSITORY ANALYZE_REPOSITORY GENERATE_EMBEDDING REFRESH_REPOSITORY BULK_IMPORT SYNC_GITHUB_STARS"
        uuid repository_id FK "null en SYNC_GITHUB_STARS"
        text status "QUEUED PROCESSING COMPLETED FAILED"
        jsonb payload "userId en SYNC_GITHUB_STARS"
        int attempts
        int max_attempts
        text last_error
        timestamptz run_after
    }
```

Versión completa, con todas las columnas: [`producto/docs/data-model.md`](producto/docs/data-model.md). Las dieciséis tablas existen en las migraciones `0000` a `0010` ([`producto/packages/db/migrations/`](producto/packages/db/migrations/)):

- `0000`: cuentas y sesiones.
- `0001`: repositorios, análisis, relaciones privadas y cola.
- `0002`: taxonomía, tags y `ai_usage`.
- `0003`: la extensión `vector`.
- `0004`: `repository_embeddings`, y `search_vector` con su índice GIN.
- `0005`: el relleno de `search_vector` para lo que ya estaba guardado.
- `0006`: borra las sesiones guardadas en claro, porque desde ahí se guarda el SHA-256 del token. Es una pérdida declarada: cada cuenta vuelve a entrar una vez.
- `0007`: `github_connections` (D1).
- `0008`: `repository_snapshots` (D2).
- `0009`: borra las sincronizaciones de estrellas repetidas que esperaban en cola y deja la más antigua de cada cuenta (H-32).
- `0010`: el índice único que deja una sola sincronización de estrellas en cola por cuenta (H-32).

### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

La separación que lo organiza todo: **`repositories` es global** (un repositorio público existe una sola vez aunque lo guarden diez mil cuentas; solo información pública y los resultados de IA, compartidos) y **`user_repositories` es privada** (una fila por cuenta y repositorio; nada sale a otra cuenta).

- **`users`**: `id uuid PK`; `email text NOT NULL`, único sobre `lower(email)` para que la misma persona no se registre dos veces con otras mayúsculas; `password_hash text NOT NULL`; `role text NOT NULL` en `USER | ADMIN`; `created_at`, `updated_at timestamptz NOT NULL`. 1:N con `user_repositories` y `sessions`. **`sessions`**: `token text PK`, que guarda el SHA-256 del token opaco de 32 bytes aleatorios de la cookie, nunca el token ([H-18](producto/docs/hallazgos.md)); `user_id uuid FK NOT NULL` con borrado en cascada; `expires_at`, `created_at`; cerrar sesión borra la fila ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)). `accounts` y `verification_tokens` tienen la forma del adaptador de Auth.js para el OAuth de R2 y en R1 están vacías.
- **`repositories`**: `id uuid PK`; `github_repository_id bigint UNIQUE NOT NULL` (identificador externo estable); `full_name text UNIQUE NOT NULL` normalizado a minúsculas (`owner/name`); `owner`, `name`, `url text NOT NULL`; `description`, `homepage`, `primary_language`, `license` (SPDX) nullable; `topics text[]`; `languages jsonb`; `stars`, `forks`, `open_issues int NOT NULL`; `archived`, `fork boolean NOT NULL`; `default_branch text`; `readme text` truncado a `AI_MAX_README_CHARS`; `latest_release text`; las fechas separadas `github_created_at`, `github_updated_at`, `github_pushed_at` (base de «última actividad»), `latest_release_at`, `metadata_refreshed_at`; `search_vector tsvector` que escribe la aplicación al guardar y al completar el análisis (nombre, descripción, topics, resumen, propósito y categorías, con la configuración `simple`), con índice GIN; índices sobre `github_pushed_at`, `stars`, `primary_language`, `license`. 1:N con `user_repositories`, 1:1 con `repository_analyses` y `repository_embeddings`, N:M con `categories` y `tags`.
- **`user_repositories`**: `id uuid PK`; `user_id uuid FK users NOT NULL`; `repository_id uuid FK repositories NOT NULL`; único `(user_id, repository_id)`; `status text NOT NULL` en `NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED`, por defecto `NEW`; `favorite boolean NOT NULL` por defecto `false` (aparte del estado, para no acoplarlos); `rating smallint` nullable, `CHECK 1..5`; `notes text` nullable, máximo 4000; `source text` nullable (`url` o `github-star`, de dónde entró); `source_text`, `custom_title text` nullable; `saved_at timestamptz NOT NULL`, `reviewed_at` nullable, `updated_at`. Índices `(user_id, status)`, `(user_id, favorite)`, `(user_id, saved_at)`.
- **`repository_analyses`**: `id uuid PK`; `repository_id uuid FK UNIQUE NOT NULL` (un análisis vigente por repositorio, compartido por todas las cuentas); `status text NOT NULL` en `PENDING, COMPLETED, FAILED, DISABLED`; `summary text` máximo 200; `purpose text`; `main_use_cases text[]` máximo 5; `installation_summary`, `deployment_type text[]`, `frameworks text[]`, `maturity text`; `advantages`, `limitations text[]` máximo 3; `target_users text[]`; `activity_assessment text`; `abandonment_risk text` en `LOW, MEDIUM, HIGH, UNKNOWN`; `ai_confidence real 0..1`; `provider`, `model text`; `last_error text`; `ai_analyzed_at`, `expires_at timestamptz` (vigencia de `AI_ANALYSIS_TTL_DAYS`, 90 días por defecto).
- **`repository_embeddings`**: `repository_id uuid PK FK`; `embedding vector(1536) NOT NULL`, la dimensión de `openai/text-embedding-3-small` (`PA-3`): un modelo que devuelva otra se rechaza antes de guardar; `model text NOT NULL`; `source_hash text NOT NULL` del texto vectorizado, para no recalcular si no cambió; `created_at`; índice HNSW solo cuando el volumen lo justifique.
- **`categories`**: `id uuid PK`; `parent_id uuid FK categories` nullable (jerarquía); `slug text UNIQUE NOT NULL`; `name text NOT NULL`; `path text UNIQUE NOT NULL` (`artificial-intelligence/agents/agent-memory`); `depth int NOT NULL`; `synonyms text[]`, con los que se mapea lo que propone la IA. Taxonomía controlada sembrada desde [`producto/docs/taxonomy.md`](producto/docs/taxonomy.md). **`repository_categories`**: `(repository_id, category_id)` PK compuesta, `origin text` en `AI | ADMIN`, `confidence real`.
- **`tags`** y **`repository_tags`**: `slug text UNIQUE`, `kind text` en `AI | GITHUB_TOPIC`. Los topics de GitHub no se convierten en categorías.
- **`ai_usage`**: `id uuid PK`; `repository_id uuid FK`; `provider`, `model`, `operation text NOT NULL` (`ANALYSIS | EMBEDDING`); `input_tokens`, `output_tokens int NOT NULL`; `estimated_cost numeric(12,8)`; `success boolean NOT NULL`; `error text`; `unmapped_categories text[]` (lo que la IA propuso fuera del catálogo); `created_at`. Es lo que responde «cuánto cuesta un repositorio».
- **`github_connections`** (D1): `user_id uuid PK FK users` con borrado en cascada, una conexión por cuenta, y volver a conectar la sustituye; `username text NOT NULL`, el login de GitHub, **sin ninguna credencial**; `status text NOT NULL` en `QUEUED, SYNCING, SYNCED, FAILED`; `starred_count`, `imported_count int`; `truncated boolean` si la cuenta tiene más de 1 000 estrellas, el tope que se lee; `last_error text`; `last_synced_at`, `created_at`, `updated_at`. Es privada como `user_repositories`: toda query filtra por el `user_id` de la sesión ([ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md)).
- **`repository_snapshots`** (D2): PK compuesta `(repository_id, captured_on)`, con borrado en cascada; `captured_on date` en UTC; `stars`, `forks`, `open_issues int`. Una foto por repositorio y día, que escribe `upsertRepository` en cada lectura de GitHub, y releerlo el mismo día la sustituye. Es global como `repositories`. GitHub no da el histórico, así que empieza el primer día que el sistema conoce el repositorio, y no se purga. De ella sale `starsGained`: la última foto contra la más antigua de los siete días anteriores, y nada si solo hay una foto o la última tiene más de un día.
- **`background_jobs`**: `id uuid PK`; `type text NOT NULL` en `IMPORT_REPOSITORY, ANALYZE_REPOSITORY, GENERATE_EMBEDDING, REFRESH_REPOSITORY, BULK_IMPORT, SYNC_GITHUB_STARS`; `repository_id uuid FK` nullable, `null` en `SYNC_GITHUB_STARS`, que lleva la cuenta en `payload`; `status text NOT NULL` en `QUEUED, PROCESSING, COMPLETED, FAILED`; `payload jsonb NOT NULL`; `attempts`, `max_attempts int NOT NULL` (3 por defecto); `last_error text`; `run_after timestamptz`; índice `(status, run_after)` y **único parcial** `(type, repository_id)` mientras el trabajo está `QUEUED` o `PROCESSING`, que hace idempotente el encolado. Con `repository_id` nulo ese índice no deduplica, así que `SYNC_GITHUB_STARS` tiene el suyo: único parcial sobre `payload->>'userId'` mientras espera en `QUEUED`, una sincronización en cola por cuenta (H-32, migración `0010`). Tabla propia, decidida frente a `pg-boss` ([ADR-0010](producto/docs/adr/0010-cola-de-trabajos-en-postgresql.md)); se toma con `FOR UPDATE SKIP LOCKED`.

Todas las modificaciones de esquema van por migraciones de Drizzle; nunca SQL manual en producción.

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

Contrato completo en [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json) (versión 0.8.0): trece Route Handlers bajo `/api/v1` (`auth/register`, `auth/login`, `auth/logout`, `auth/me`, `repositories` POST y GET, `repositories/{id}`, `repositories/{id}/personal`, `repositories/{id}/analysis`, `search`, y `github-connection` GET, PUT y DELETE), **generado desde los esquemas Zod** con `pnpm openapi:generate` y vigilado en CI con `pnpm openapi:check` ([ADR-0001](producto/docs/adr/0001-el-contrato-se-genera-se-versiona-y-se-vigila-la-deriva.md)). Toda respuesta de éxito va envuelta en `{ data }` y toda de error en `{ errors: [{ message, field?, rule? }] }`. Los tres principales, resumidos del contrato:

```yaml
openapi: 3.1.0
info: { title: RepoGitHubMind API, version: 0.8.0 }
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
        "201": { description: Guardado. La metadata ya está; el análisis de IA llega después, o ya estaba si otra cuenta lo guardó }
        "200": { description: Ya estaba en mi biblioteca; se devuelve sin duplicar }
        "401": { description: Sin sesión }
        "404": { description: GitHub no conoce ese repositorio, o es privado }
        "422": { description: La URL no es de GitHub o no se puede normalizar }
        "429": { description: Rate limit propio o de GitHub }
  /api/v1/search:
    get:
      summary: Búsqueda híbrida en lenguaje natural, en mi biblioteca o en el corpus global
      parameters:
        - { name: q, in: query, required: true, schema: { type: string, minLength: 2, maxLength: 200 } }
        - { name: scope, in: query, schema: { type: string, enum: [library, global], default: library } }
        - { name: category, in: query, schema: { type: string } }
        - { name: language, in: query, schema: { type: string } }
        - { name: license, in: query, schema: { type: string }, description: Repetible; varias licencias van en OR }
        - { name: minStars, in: query, schema: { type: integer, minimum: 0 } }
        - { name: status, in: query, schema: { type: string, enum: [NEW, TO_REVIEW, REVIEWED, TESTING, INSTALLED, USING, FAVORITE, REJECTED, ARCHIVED] }, description: Solo con scope=library }
        - { name: favorite, in: query, schema: { type: string, enum: ["true", "false"] }, description: Solo con scope=library }
        - { name: limit, in: query, schema: { type: integer, minimum: 1, maximum: 50, default: 20 } }
      responses:
        "200": { description: "{ data: SearchResult[], meta: { scope, mode: hybrid | lexical, total } }. Ordenados por RRF; cada resultado lleva match { fields, terms, semantic, reason }. Sin coincidencias es 200 con data []" }
        "401": { description: Sin sesión }
        "422": { description: q de menos de dos caracteres, filtro fuera del dominio, parámetro desconocido o repetido, categoría que el catálogo no conoce, o status o favorite con scope=global }
        "429": { description: Demasiadas búsquedas desde la cuenta }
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
```

Ejemplo de búsqueda, con los proveedores falsos de las pruebas: «vectores similares» no comparte ninguna palabra con `pgvector/pgvector` y lo encuentra por significado.

```http
GET /api/v1/search?q=vectores%20similares&scope=library
Cookie: rgm_session=…
```

```json
HTTP/1.1 200 OK
{
  "data": [
    {
      "id": "8c1f…",
      "repository": { "fullName": "pgvector/pgvector", "stars": 19400, "starsGained": { "stars": 120, "days": 7 }, "license": "PostgreSQL", "primaryLanguage": "C", "…": "…" },
      "personal": { "status": "USING", "favorite": true, "rating": 4, "notes": "Probar el índice HNSW con los embeddings de H5" },
      "match": {
        "fields": [],
        "terms": [],
        "semantic": true,
        "reason": "Se parece por significado a lo que buscas: Resumen de prueba: Open-source vector similarity search for Postgres."
      }
    }
  ],
  "meta": { "scope": "library", "mode": "hybrid", "total": 1 }
}
```

En `scope=global`, `personal` es la relación de quien busca o `null`: nunca la de otra cuenta. `starsGained` sale de las fotos diarias de D2 y es `null` mientras no haya al menos dos días; las cifras del ejemplo son ilustrativas.

La ruta de D1, `PUT /api/v1/github-connection`, recibe `{ "username": "octocat" }` (también `@octocat` o la URL del perfil) y responde `202` con la conexión y la sincronización en cola; `404` si GitHub no conoce el usuario, `422` si no es un nombre válido o trae un campo desconocido, y `429` por la cuenta o por el límite de GitHub. `GET` devuelve la conexión de la cuenta de la sesión o `null`, y `DELETE` deja de sincronizar sin quitar nada de la biblioteca.

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Diez historias en [`producto/docs/backlog/`](producto/docs/backlog/README.md), cada una con criterios DADO/CUANDO/ENTONCES, fuera de alcance y su clave `RGM-n`: las siete de la vertical (H1 a H5, S1 y S2) y las tres de descubrimiento que se adelantaron en la Entrega final (D1 a D3, `RGM-15` a `RGM-17`). Hasta el 2026-12-02 las historias se seguían además en un tablero de Jira; desde entonces el proyecto va sin Jira, por decisión del autor, y el seguimiento es el PR. Las tres que sostienen el flujo que se demuestra, las tres construidas y verificadas criterio a criterio en [`producto/docs/traceability.md`](producto/docs/traceability.md):

**Historia de Usuario 1** · [RGM-3 · H2 · Guardar un repositorio público por URL con su metadata de GitHub](producto/docs/backlog/RGM-3-guardar-repositorio-por-url.md)

> Como persona que acaba de encontrar un repositorio, quiero pegar su URL y verlo guardado con nombre, descripción, estrellas, licencia, lenguaje y última actividad, para no perderlo y saber de un vistazo qué es.

Criterios de aceptación: dado una URL de GitHub en cualquiera de sus variantes (con `/`, `.git`, query, sin protocolo, mayúsculas), cuando la pego, entonces se normaliza a `owner/repo` y se guarda una sola vez en la base global · dado un repositorio que otra cuenta ya guardó, cuando lo guardo yo, entonces no se vuelve a pedir a GitHub y solo se crea mi relación privada · dado un repositorio que ya está en mi biblioteca, cuando lo vuelvo a pegar, entonces se me dice «Ya está en tu biblioteca» y no se duplica · dado una URL que no es de GitHub, o un repositorio privado o inexistente, cuando la pego, entonces recibo un error humano y no se crea nada · dado que guardo, cuando se completa, entonces veo estrellas, licencia, lenguaje, topics y última actividad basada en `pushedAt`, y la respuesta llega antes de que termine la IA. Fuera de alcance: importación masiva, refresh, repositorios privados.

**Historia de Usuario 2** · [RGM-4 · H3 · Mi biblioteca: estado, favorito, rating y notas privados](producto/docs/backlog/RGM-4-mi-biblioteca.md)

> Como persona con repositorios guardados, quiero ver mi biblioteca como lista o cuadrícula, cambiar el estado de cada repositorio, marcarlo favorito, puntuarlo y escribirle notas, para saber qué ya revisé, qué uso y qué descarté.

Criterios de aceptación: dado mi biblioteca, cuando la abro, entonces veo cada repositorio como tarjeta compacta con nombre, descripción, estrellas, licencia, lenguaje, categorías, última actividad y mi estado · dado un repositorio mío, cuando cambio su estado a uno de los nueve, entonces se refleja al momento; un estado fuera de la lista se rechaza con `422` · dado que lo marco favorito, le pongo rating o nota, entonces solo yo lo veo; otro usuario con el mismo repositorio no ve ninguno de esos datos · dado un id de otra cuenta, cuando intento leerlo o modificarlo, entonces recibo `404` y nada cambia · dado la lista, cuando la ordeno o filtro, entonces se aplica sin recargar y viaja en la URL. Fuera de alcance: colecciones, tags personales, offline.

**Historia de Usuario 3** · [RGM-6 · H5 · Búsqueda híbrida en lenguaje natural con filtros](producto/docs/backlog/RGM-6-busqueda-hibrida.md)

> Como persona con cientos de repositorios guardados, quiero preguntar en lenguaje natural («memoria para agentes», «editor de audio self hosted») y filtrar por categoría, lenguaje, licencia, estrellas y estado, para encontrar lo que guardé aunque no recuerde sus palabras exactas.

Criterios de aceptación: dado una consulta cuyas palabras no aparecen en el nombre ni en la descripción, cuando busco, entonces los repositorios relevantes aparecen igualmente, ordenados por fusión de búsqueda léxica y semántica · dado cada resultado, entonces trae nombre, categoría, estrellas, licencia, actividad y una explicación corta de por qué aparece · dado los filtros, cuando los combino, entonces se aplican y viajan en la URL · dado mi biblioteca, cuando busco en ella, entonces cubre repositorio y mis datos; cuando busco en el corpus global, nunca incluye notas, estados ni tags de otros · dado un repositorio sin embedding todavía, entonces sigue apareciendo por búsqueda léxica. Fuera de alcance: similares, descubrimiento externo, Elasticsearch, vector DB externa.

Las de la Entrega final siguen la misma forma. Por ejemplo, [RGM-15 · D1 · Importar mis estrellas de GitHub](producto/docs/backlog/RGM-15-importar-estrellas.md): «Como persona que marca con estrella en GitHub lo que le interesa, quiero conectar mi usuario y que mis estrellas entren solas en mi biblioteca, para no tener que pegar una a una las URLs que ya guardé allí». Tiene seis criterios: conectar sin contraseña, las estrellas entran en mi biblioteca, sin duplicados, es mía, errores claros y desconectar.

---

## 6. Tickets de Trabajo

> Documenta 3 de los tickets de trabajo principales del desarrollo, uno de backend, uno de frontend, y uno de bases de datos. Da todo el detalle requerido para desarrollar la tarea de inicio a fin teniendo en cuenta las buenas prácticas al respecto. 

Los tres tickets de la primera historia, H1 · Cuentas y sesión (RGM-2), uno por capa. Heredan los criterios de la historia; su Definition of Done es cómo entregamos. Los tres están **hechos** en el [PR #4](https://github.com/rene2bcore/RepoGitHubMind/pull/4), con cada casilla marcada y las desviaciones anotadas en [`producto/docs/backlog/RGM-2-cuentas-y-sesion.md`](producto/docs/backlog/RGM-2-cuentas-y-sesion.md): la sesión es propia en vez de Auth.js ([ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md)), `bcryptjs` como hash, y los componentes de `components/ui/` siguen a mano ([H-04](producto/docs/hallazgos.md), única casilla abierta). Los tres se crearon también en Jira como subtareas de RGM-2, y llegaron a «En revisión» con el enlace al PR antes de que el proyecto dejara Jira el 2026-12-02. El texto que manda es el del fichero de la historia.

**Ticket 1** · Base de datos · [RGM-9 · H1.1 · Esquema de cuentas y sesiones con Drizzle, migración inicial y base de pruebas aislada](producto/docs/backlog/RGM-2-cuentas-y-sesion.md#tickets) · Talla M

Qué se hace: `packages/db` con el esquema Drizzle de `users`, `accounts`, `sessions`, `verification_tokens` (las que exige el adaptador de Auth.js), con `email` único **ignorando mayúsculas** (índice sobre `lower(email)`), `password_hash`, `role` en `USER | ADMIN`, `created_at`, `updated_at`. Primera migración generada con `drizzle-kit` y `pnpm db:migrate` que la aplica; extensión `vector` habilitada en la misma migración. `docker/docker-compose.yml` con `postgres` (imagen pgvector) y dos bases: `repogithubmind` y `repogithubmind_test`. `DATABASE_URL` en `.env.example` sin valores reales; `.env.test` apunta a la base de pruebas y el runner la fuerza (ADR-0003). Seed de desarrollo con un usuario y contraseña de ejemplo documentada, nunca real.

Definition of Done: migración aplicada desde cero en un contenedor limpio y `pnpm db:migrate` idempotente al repetirla · prueba de integración que pregunta a la conexión viva por `current_database()` y asserta `repogithubmind_test` · comprobación en `scripts/verificar-docs.mjs` de que el cliente elige la base según el entorno, vista fallar intercambiando las ramas del ternario, con su entrada en `scripts/mutaciones.mjs` · `docs/data-model.md` con las columnas reales y fila en `docs/traceability.md` · sin dependencias fuera de `drizzle-orm`, `drizzle-kit`, `postgres`, comprobadas en npm y declaradas en el PR.

**Ticket 2** · Backend · [RGM-10 · H1.2 · Registro con Zod, Auth.js con credenciales, sesión desde el servidor y forma única de error](producto/docs/backlog/RGM-2-cuentas-y-sesion.md#tickets) · Talla L

Qué se hace: `POST /api/v1/auth/register` que valida con Zod (`email`, `password` mínimo 8, `passwordConfirmation` igual), normaliza el email a minúsculas, hashea con `bcrypt` o `argon2`, responde `201 { data: { user } }` y abre sesión; un email repetido con otras mayúsculas responde `422` sobre `email` sin crear nada. Auth.js con proveedor de credenciales y adaptador Drizzle: login, logout y sesión con cookie segura; un fallo de acceso responde igual con email desconocido que con contraseña equivocada. `getSessionUser()` en `packages/shared` como única forma de saber quién pregunta, nunca un `userId` del cliente; toda ruta privada sin sesión responde `401 { errors }` sin datos. Manejador de errores único: `422` con `{ errors: [{ field, rule, message }] }`, `404` y `401` con `{ errors: [{ message }] }`, `5xx` con `{ errors: [{ message: "Error interno del servidor" }] }` sin traza, SQL ni rutas (ADR-0004). Errores tipados `AuthorizationError`, `ValidationError`. Contrato: esquemas Zod registrados con `zod-to-openapi`; `pnpm openapi:generate` reescribe `docs/api/openapi.json` y `pnpm openapi:check` compara (ADR-0001). Rate limiting en registro y acceso.

Definition of Done: una prueba de integración por escenario de `docs/specs/auth/spec.md`, citando el requisito en la cabecera · prueba que provoca un `500` real y comprueba que el cuerpo no contiene el mensaje de la excepción ni SQL · `openapi:check` en verde con el contrato regenerado y la tabla de rutas de `CLAUDE.md` al día · número de pruebas actualizado en `CLAUDE.md`, total y desglose · prueba del `429` por intentos · dependencias comprobadas en npm y declaradas en el PR.

**Ticket 3** · Frontend · [RGM-11 · H1.3 · Pantallas de registro y acceso, guards de rutas y flujo E2E desde la primera pantalla](producto/docs/backlog/RGM-2-cuentas-y-sesion.md#tickets) · Talla M

Qué se hace: rutas `/register` y `/login` con formularios shadcn/ui validados con los mismos esquemas Zod del backend (`packages/shared`), errores por campo en castellano, estado de envío en curso, mobile first con dark, light y system. Guards: rutas privadas (`/library`, `/repositories/*`, `/search`, `/import`) redirigen a `/login` sin sesión; `/login` y `/register` redirigen a `/library` con sesión; botón de salir en la navegación. Un solo punto de contacto con la API en `apps/web/src/lib/api.ts`: desenvuelve `{ data }`, traduce `{ errors }` a `ApiError` con `fieldErrors`, y avisa al proveedor de sesión ante un `401`. Playwright en `apps/web/e2e/` contra la base de pruebas, sin reintentos, con `flujo.e2e.ts` que recorre registro, entrada a la biblioteca vacía, salida y vuelta a entrar.

Definition of Done: pruebas unitarias de Vitest sobre `lib/api.ts` (desenvolver, traducir errores, aviso de `401`) · `flujo.e2e.ts` en verde en CI y en el catálogo de mutaciones: con el guard de rutas privadas quitado, tiene que salir en rojo · sin `any`; `pnpm lint`, `pnpm typecheck` y `pnpm format:check` en verde · capturas de las dos pantallas en `docs/evidencia/` para la sección 1.3 · componentes de `components/ui/` traídos con `shadcn add`, no editados a mano; sin dependencias nuevas fuera del stack.

---

## 7. Pull Requests

> Documenta 3 de las Pull Requests realizadas durante la ejecución del proyecto

**Pull Request 1** · [rene2bcore/RepoGitHubMind#4 · feat(h1): cuentas y sesión: datos, backend, frontend y flujo E2E (RGM-2)](https://github.com/rene2bcore/RepoGitHubMind/pull/4) · fusionado el 2026-09-14

El primer PR con código: monorepo pnpm, PostgreSQL con pgvector en Docker, esquema y migración inicial, cuatro Route Handlers de `auth` con el contrato generado desde Zod, pantallas de registro y acceso, 43 pruebas y el flujo E2E a escritorio y en móvil; seis commits convencionales por capa. Trae ADR-0013 y los hallazgos H-04 a H-06 con su reproducción. **El revisor adversarial de CI encontró un grave real** (el rate limit se evadía rotando `x-forwarded-for`, H-07): se leyó, se reprodujo con una prueba nueva en rojo y se arregló en su propio PR ([#5](https://github.com/rene2bcore/RepoGitHubMind/pull/5)) antes de seguir. Es el ciclo que siguieron todas las historias después: H2 en [#6](https://github.com/rene2bcore/RepoGitHubMind/pull/6) con su grave arreglado en [#8](https://github.com/rene2bcore/RepoGitHubMind/pull/8) (H-08), y H3 en [#7](https://github.com/rene2bcore/RepoGitHubMind/pull/7).

**Pull Request 2** · [rene2bcore/RepoGitHubMind#12 · feat: H4 · análisis de IA cacheado por repositorio con OpenRouter y taxonomía controlada (RGM-5)](https://github.com/rene2bcore/RepoGitHubMind/pull/12) · fusionado el 2026-09-14

Once commits, 94 ficheros. Migración `0002` con taxonomía, tags y `ai_usage`, y el catálogo sembrado en todos los entornos; `packages/ai` con registro de proveedores, OpenRouter, proveedor falso, validación con un reintento, recorte del README, caché por repositorio, heurística y mapeo al catálogo; `ANALYZE_REPOSITORY` real en el worker; ruta para reintentar o forzar; análisis en tarjeta y detalle, filtro por categoría; E2E con el worker de verdad; mutación `ADR-0009`; 124 pruebas. La única llamada real, sobre `pgvector/pgvector`, validó al primer intento por 0,0007089 USD. **La revisión adversarial encontró dos graves que la implementación no vio**: `specs/repositories` seguía prometiendo `PENDING` al guardar aunque hubiera un análisis en caché, y un `force` con el trabajo ya en curso se perdía en silencio; los dos se corrigieron en el mismo PR, el segundo reproducido antes en rojo.

**Pull Request 3** · [rene2bcore/RepoGitHubMind#13 · feat: H5 · búsqueda híbrida en lenguaje natural con FTS, pgvector y RRF (RGM-6)](https://github.com/rene2bcore/RepoGitHubMind/pull/13) · fusionado el 2026-09-14

Quince commits, 70 ficheros. Migraciones `0003` a `0005` (extensión `vector`, `repository_embeddings`, `search_vector` con GIN y el relleno de lo ya guardado); proveedor de embeddings real y falso; `packages/search` con texto semántico y hash, documento léxico, listas léxica y vectorial, RRF y explicación; `GENERATE_EMBEDDING` idempotente; `GET /api/v1/search` y la pantalla de búsqueda; dos mutaciones de privacidad vistas morder; 145 pruebas. La llamada real cambió una decisión: un umbral de similitud de 0,25 escogido a priori habría dejado entrar un resultado irrelevante (0,297), y se subió a 0,32. **El revisor encontró un grave**: las pantallas `/search` y `/library` se quedaban con el primero de un parámetro repetido que la API ya rechazaba (H-11), y un menor, un embedding que podía terminar con un vector viejo; los dos se reprodujeron en rojo antes de arreglarlos. El buscador en la pantalla de inicio (CA-4) entró después en [#14](https://github.com/rene2bcore/RepoGitHubMind/pull/14).

Para producción: [#10](https://github.com/rene2bcore/RepoGitHubMind/pull/10) (health, imágenes de web y worker, `docker-compose.prod.yml` y su prueba en CI), [#11](https://github.com/rene2bcore/RepoGitHubMind/pull/11) (capturas contra la imagen de producción) y [#36](https://github.com/rene2bcore/RepoGitHubMind/pull/36) (RGM-14: scripts del servidor, backups con restauración probada y el workflow de despliegue), que es lo que se desplegó el 2026-12-08. El registro de ese despliegue, en [#38](https://github.com/rene2bcore/RepoGitHubMind/pull/38), sigue abierto.

En la Entrega final, todos fusionados el 2026-12-03 y el 2026-12-05, con CI en verde y el informe del revisor en el PR:

- [#24](https://github.com/rene2bcore/RepoGitHubMind/pull/24) · S13, cadena de suministro: acciones por SHA, Trivy, gitleaks y el despliegue manual con aprobación.
- [#25](https://github.com/rene2bcore/RepoGitHubMind/pull/25) · S14, observabilidad y auditoría de seguridad: SLO, OpenTelemetry, `security-auditor` y once arreglos.
- [#26](https://github.com/rene2bcore/RepoGitHubMind/pull/26) · S12, sistema de diseño con tokens, axe y regresión visual.
- [#27](https://github.com/rene2bcore/RepoGitHubMind/pull/27) · S15, evaluación de la búsqueda híbrida y análisis sin inventar.
- [#28](https://github.com/rene2bcore/RepoGitHubMind/pull/28) · D1, importar las estrellas de GitHub.
- [#32](https://github.com/rene2bcore/RepoGitHubMind/pull/32) · D2, refresco diario y estrellas ganadas.

En S12 a S15 la revisión adversarial corrió en local antes del primer push, con el subagente `adversarial-reviewer`, y sus graves se arreglaron antes de abrir el PR; la de CI no encontró ninguno más. En D1 y D2 corrió la de CI, que encontró tres graves. Ninguno filtraba datos de otra cuenta, y los tres se corrigieron el 2026-12-08 en el [PR #37](https://github.com/rene2bcore/RepoGitHubMind/pull/37), cada uno con su prueba o comprobación y su mutación:

- Dos `PUT /api/v1/github-connection` simultáneos de la misma cuenta podían encolar dos sincronizaciones, porque el índice que hace idempotente la cola no deduplica con `repository_id` nulo. Ahora hay un índice único por cuenta para la sincronización que espera, y un reintento que chocaría con otra ya en cola queda `FAILED` (H-32).
- El contrato describía la respuesta de `GET /api/v1/github-connection` sin conexión con un `allOf` que rechazaba el `{ "data": null }` que el servidor devuelve; ahora es una unión con `null` (H-33).
- Un comentario del refresco calculaba 480 llamadas a GitHub por hora en el peor caso. Contadas con el proveedor real son 600, y 720 con la sincronización de estrellas, menos del 15 % del cupo; una prueba compara ahora el comentario con las llamadas (H-34).

El mismo PR corrigió una deriva que no venía del revisor: el diagrama de `data-model.md` dibujaba una columna `background_jobs.user_id` que el esquema no tiene, y el verificador compara ahora el diagrama con el esquema (H-35).

Fusionados también el 2026-12-08: [#31](https://github.com/rene2bcore/RepoGitHubMind/pull/31) · H-31, la contraseña en la URL si el formulario se envía antes de hidratar; [#35](https://github.com/rene2bcore/RepoGitHubMind/pull/35) · quita la excepción caducada de `cross-spawn` a la edad mínima de pnpm; y [#36](https://github.com/rene2bcore/RepoGitHubMind/pull/36) · RGM-14, el despliegue.

Abiertos a fecha de esta entrega:

- [#33](https://github.com/rene2bcore/RepoGitHubMind/pull/33) · D3, tendencias por temática: con sus líneas base visuales renovadas y en pausa hasta después de la entrega.
- [#38](https://github.com/rene2bcore/RepoGitHubMind/pull/38) · registro del primer despliegue en el VPS compartido y H-36, los backups solo con copia local.

Esta entrega es el PR de `final-project-RLL` hacia [`LIDR-academy-temp/AI4Devs-finalproject`](https://github.com/LIDR-academy-temp/AI4Devs-finalproject), con el producto actualizado bajo `producto/` por `git subtree pull`. Las entregas 1 y 2 se abrieron como PR #322 y #323 en `LIDR-academy/AI4Devs-finalproject`, que ya no está accesible; sus ramas `feature/entrega-1-RLL` y `feature/entrega-2-RLL` siguen en [`rene2bcore/AI4Devs-finalproject`](https://github.com/rene2bcore/AI4Devs-finalproject).
