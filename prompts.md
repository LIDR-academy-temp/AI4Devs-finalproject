> Detalla en esta sección los prompts principales utilizados durante la creación del proyecto, que justifiquen el uso de asistentes de código en todas las fases del ciclo de vida del desarrollo. Esperamos un máximo de 3 por sección, principalmente los de creación inicial o  los de corrección o adición de funcionalidades que consideres más relevantes.
Puedes añadir adicionalmente la conversación completa como link o archivo adjunto si así lo consideras

> **Dónde está el registro completo.** Cada prompt de abajo tiene su entrada en [`producto/prompts.md`](producto/prompts.md) con herramienta, modelo, fecha, resultado y **ajuste humano** (qué se validó, corrigió o descartó de lo que propuso la IA). Los dos prompts fundacionales están íntegros: el prompt maestro del producto en [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md) (96 secciones) y el prompt de setup, que vive en la herramienta local de configuración del autor y se transcribe en el registro. Herramientas: Claude Code (modelo claude-fable-5-1) en sesión interactiva; `claude -p` con Sonnet como revisor adversarial en CI; MCP de Atlassian para Jira. En la Entrega 2 las secciones de implementación llevan los prompts con los que se construyeron H1, H2 y H3 (registro P-02 a P-04 en `producto/prompts.md`) y los que salieron de leer al revisor adversarial. El prompt maestro del sistema está además íntegro como anexo al final de [`producto/prompts.md`](producto/prompts.md).

## Índice

1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---

## 1. Descripción general del producto

**Prompt 1:** P-00 · Prompt maestro del producto. Escrito por el autor con ayuda de Claude en chat, como especificación para Claude Code (2026-09-13). Fija qué es RepoGitHubMind, el problema (URLs de GitHub perdidas en WhatsApp y notas), los 16 principios (simple primero, mobile first, PWA real, multiusuario, bibliotecas privadas sobre repositorios globales, IA reemplazable, costes mínimos, PostgreSQL para todo, sin microservicios ni vector DB externa ni IA local), el caso principal, el alcance exacto de MVP-R1 y la Definition of Done de 30 puntos. Íntegro en [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md). *Ajuste humano:* el maestro pide implementar desde el primer momento y sin gates; se subordinó a las obligaciones de LIDR (Entrega 1 solo documentación) y al harness (aprobación por fase).

**Prompt 2:** P-01 · Prompt de setup, Fase 1 «Delimitar el alcance académico dentro de MVP-R1» (Claude Code, 2026-09-14): «MVP-R1 entero es el objetivo del producto y va a `docs/roadmap.md`. Lo que se entrega en el curso es una vertical demostrable, y LIDR pide entre 3 y 5 historias must-have y 1 o 2 should-have. Propón la frase de problema, el usuario primario y el flujo end-to-end derivado del §87; las historias must-have con qué apartado del §54 cubren; la métrica de éxito y el proxy comprobable sin usuarios reales; los supuestos declarados y los riesgos con su señal temprana de fallo.» Resultado: [`producto/docs/prd.md`](producto/docs/prd.md) con 5 must-have, 2 should-have, 21 requisitos funcionales y 5 puntos abiertos. *Ajuste humano:* el autor decidió repositorio público desde el primer commit, Jira con clave `RGM`, y creó el proyecto de Jira a mano.

**Prompt 3:** P-01, Fase 3, apartado 4: «Escribe `docs/taxonomy.md` con la taxonomía controlada del §15 como seed y la regla de que la IA sugiere y el catálogo manda; `docs/ai-architecture.md` con `AIProvider`, `AIProviderRegistry`, variables `AI_*`, caché a nivel Repository, salida JSON validada con Zod, `AIUsage` y `AI_ANALYSIS_ENABLED`; `docs/roadmap.md` con MVP-R1 completo y R2 a R5.» Resultado: los tres documentos en [`producto/docs/`](producto/docs/).

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

**Prompt 1:** P-01, Fase 3, apartado 2: «Escribe `docs/architecture.md` con C4 en Mermaid: contexto (usuario, GitHub REST API, proveedor de IA reemplazable, PostgreSQL, y el ciclo de desarrollo con GitHub Actions y Anthropic), contenedores (PWA Next.js, worker, PostgreSQL + pgvector; Docker Compose con postgres, web y worker) y componentes por módulo del §44. Solo lo que se va a construir en la vertical; el resto en `roadmap.md`. Sin comas dentro de las etiquetas de C4: Mermaid las interpreta como separador.» Resultado: [`producto/docs/architecture.md`](producto/docs/architecture.md), con patrón, beneficios y sacrificios escritos.

**Prompt 2:** De la tabla de tensiones del prompt de setup: «El maestro pide monolito modular con worker; el harness trae jobs `backend` y `frontend` con npm; el producto es un monorepo pnpm con `apps/web` y `apps/worker`. Se colapsan en un job `verificar` desde la raíz con pnpm, más `navegador`, `documentacion` y `mutaciones`. Lo que no aplica se borra, no se deja con placeholder.» Resultado: ADR-0006 y `.github/workflows/verificacion.yml`.

**Prompt 3:** P-02, al implementar RGM-10, la decisión que se apartó del maestro (Claude Code, 2026-09-14): «Auth.js con solo el proveedor de credenciales en la App Router de Next 16 obliga a un JWT en cookie, un `authorize` que no puede devolver la forma de error del proyecto y rutas `/api/auth/*` fuera del contrato; y cerrar sesión con JWT no revoca nada. Escribe el ADR que registra una sesión propia con token opaco en `sessions`, cookie `rgm_session` HttpOnly, `getSessionUser(req)` como única fuente de identidad, y qué se mantiene para que Auth.js vuelva con OAuth en R2.» Resultado: [ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md), y las tablas `accounts` y `verification_tokens` creadas con la forma del adaptador aunque vacías en R1. *Ajuste humano:* la desviación del stack del maestro se registró como ADR con fecha en vez de cambiar el maestro.

### **2.2. Descripción de componentes principales:**

**Prompt 1:** P-01, Fase 3, apartado 6: «ADR, breves: los seis del maestro §65 (monolito modular; postgres + pgvector; Repository global / UserRepository privada; abstracción de proveedor de IA; cola de trabajos en PostgreSQL; Apache-2.0) y los cinco del harness adaptados al stack (contrato desde Zod; documentación verificada; aislamiento de la base de pruebas; volcado de depuración apagado y 5xx con forma cerrada; validar antes de resolver). Cada uno con las cinco secciones que el verificador exige.» Resultado: [`producto/docs/adr/`](producto/docs/adr/README.md), 12 ADR más plantilla.

**Prompt 2:** P-03, RGM-3, el componente que habla con GitHub (Claude Code, 2026-09-14): «`packages/github` con la interfaz `GitHubProvider` (`fetchRepository(owner, name)`), una implementación sobre la REST API con `fetch` nativo, cabeceras `X-GitHub-Api-Version` y `Bearer` solo si hay token, que pida repo, lenguajes, README crudo y última release, traduzca 404 y el límite a los errores tipados de `packages/shared`, lea las cabeceras `x-ratelimit-reset` y `retry-after` y no vuelva a llamar hasta que pase la ventana; y una implementación falsa con tres repositorios grabados, un 404 y un 429, elegida con `GITHUB_FAKE=1`, que cuente las llamadas para que una prueba afirme que un repositorio guardado por dos cuentas se pidió una vez.» Resultado: [`producto/packages/github/`](producto/packages/github/) con 7 pruebas unitarias con `fetch` grabado. *Ajuste humano:* el revisor adversarial señaló que un límite en las llamadas secundarias se tragaba como metadata incompleta; se relanza (H-08, PR #8).

**Prompt 3:** P-03, la cola (2026-09-14): «ADR-0010 deja abierta la elección entre `pg-boss` y tabla propia. Decide con lo que H2 necesita: `enqueueJob` idempotente por un índice único parcial sobre `(type, repository_id)` mientras el trabajo está activo, `claimJob` con `FOR UPDATE SKIP LOCKED`, `failJob` con backoff exponencial o con la ventana que dicte el error, y un worker que encadene trabajos hasta vaciar la cola. Anótalo en el ADR con fecha y demuéstralo con pruebas: encolar dos veces deja una fila, dos workers no toman el mismo trabajo.» Resultado: [`producto/packages/db/src/queue.ts`](producto/packages/db/src/queue.ts), [`producto/apps/worker/`](producto/apps/worker/), ADR-0010 decidido, 6 pruebas de la cola. Los componentes se describen desde el código en [`producto/docs/capabilities/`](producto/docs/capabilities/README.md): `auth`, `repositories` y `library`.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:** P-01, Fase 2, apartado 3: «Rellena todos los placeholders `[PON AQUÍ: ...]` con los datos fijos y las decisiones de la fase 1. Localízalos con `grep -rn "PON AQUÍ"`. Lo que no aplica al monorepo se borra. Comandos: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm audit --audit-level=high`, `pnpm test`, `pnpm test:e2e`, `pnpm openapi:generate`, `pnpm openapi:check`. Los `package.json` no existen todavía: deja los comandos escritos y una nota en `docs/hallazgos.md` (H-01).» Resultado: 514 placeholders rellenos o borrados; estructura del monorepo en `CLAUDE.md` y `architecture.md`; H-01 registrado.

**Prompt 2:** P-02, RGM-9, la raíz del monorepo (2026-09-14): «pnpm workspaces con `apps/web`, `packages/shared`, `packages/db` y `packages/config`; ESLint, Prettier sobre código y documentación, Vitest con dos proyectos (`unit` sin base ni red, `integration` contra PostgreSQL en Docker con `NODE_ENV=test` forzado y `DATABASE_URL_TEST`), Playwright en `apps/web/e2e`, y `docker-compose` con pgvector creando las dos bases. Los nombres de los scripts son los que CI y `CLAUDE.md` ya usan.» Resultado: la estructura de [`producto/`](producto/) tal como está. *Ajuste humano:* ESLint 10 no era compatible con `eslint-plugin-react` y se fijó la 9; el puerto 5432 estaba ocupado en la máquina y PostgreSQL se publica en 5434 (H-05); el alias `@` de Vitest no se heredaba en los proyectos y se movió dentro de cada uno.

**Prompt 3:** P-04, RGM-4, la organización de la interfaz (2026-09-14): «Estado y favorito cambiables desde la tarjeta con actualización optimista y vuelta atrás si el servidor rechaza, en un componente que reutilice el detalle; orden y filtros que viajen en la URL y que la página del servidor valide con el mismo esquema que la API; el detalle en `app/(app)/repositories/[id]` con `notFound()` para un id ajeno o inexistente; el README con `react-markdown` sin HTML crudo.» Resultado: `components/personal-controls.tsx`, `library-filters.tsx`, `personal-editor.tsx`, `readme.ts` y la página del detalle. *Ajuste humano:* el componente del README se escribió sin JSX para que la prueba unitaria lo renderice con `react-dom/server`, porque Next exige `jsx: preserve` y Vitest 4 no lo transforma.

### **2.4. Infraestructura y despliegue**

**Prompt 1:** P-01, Fase 3, apartado 4: «`docs/deployment-local.md` (Docker Compose, Cloudflare Tunnel) y `docs/deployment-hostinger.md` (VPS, backups diarios, restore), ambos marcados “no ejecutado nunca” hasta que lo estén.» Resultado: los dos documentos, con checklist del primer despliegue y restauración de backup como requisito antes de producción.

**Prompt 2:** Del prompt de setup, sección «Cómo trabajas»: «Un rojo por algo que todavía no existe enseña a ignorar el rojo.» Aplicado al CI: el job `codigo` detecta si hay `package.json` y omite en verde, con aviso en el resumen, los jobs de lint, tipos, pruebas y contrato hasta la Entrega 2. Resultado: `verificacion.yml` en verde en el primer push con documentación y mutaciones ejecutadas.

**Prompt 3:** Del PR #4, al ver el primer rojo de CI con código (2026-09-14): «El job `mutaciones` ejecuta ahora pruebas de integración (ADR-0004, ADR-0005) y no tiene PostgreSQL: dale el mismo servicio que `verificar`, publicando el puerto 5434 para que `.env.test` sirva sin cambios; y cuando entre `flujo-principal` con H3, instala Chromium en el job para que la mutación muerda también en Playwright.» Resultado: `verificacion.yml` con PostgreSQL y Chromium en el job de mutaciones. El despliegue real sigue para la Entrega final.

### **2.5. Seguridad**

**Prompt 1:** P-01, Fase 3, apartado 1, sobre los requisitos no funcionales: «incluidos los del §41: sesión desde el servidor, nunca `userId` del cliente; README de GitHub saneado; uploads `.txt` validados». Resultado: tabla de seguridad en `docs/prd.md` §7, [`producto/SECURITY.md`](producto/SECURITY.md) con qué prueba cubrirá cada práctica, y ADR-0004, ADR-0005 y ADR-0008.

**Prompt 2:** Del `.github/calibracion-revision.md` del harness, el hueco que la IA no puede rellenar sola: «Aquí, con bibliotecas privadas por usuario, una fuga de datos personales de otra cuenta va antes que una caída, y una caída va antes que un coste de IA disparado.» *Ajuste humano:* es el criterio de negocio que ordena los hallazgos del revisor; lo escribe la persona, no el modelo.

**Prompt 3:** Del informe del revisor adversarial sobre el PR #4, leído y contestado (2026-09-14): «`clientAddress` confía sin verificar en `x-forwarded-for` y `cf-connecting-ip`, cabeceras controladas por el cliente; un atacante que rote la cabecera en cada petición nunca acumula intentos y evade por completo el límite de `/api/v1/auth/login`.» Se reprodujo con una prueba nueva en rojo (tres `401` rotando la cabecera) y se arregló: la dirección solo se lee con `TRUST_PROXY=true` detrás de Cloudflare, y login y registro limitan además por cuenta. Resultado: [PR #5](https://github.com/rene2bcore/RepoGitHubMind/pull/5), hallazgo H-07. Las pruebas de seguridad con dos cuentas están en [`producto/apps/web/tests/library.test.ts`](producto/apps/web/tests/library.test.ts): la biblioteca de Grace no trae el estado ni la nota de Ada; el id ajeno es 404 al leer y al modificar. *Ajuste humano:* el revisor lo marcó como grave en la primera ejecución y como menor en la segunda; se trató como grave porque la spec «Demasiados intentos» quedaba rota.

### **2.6. Tests**

**Prompt 1:** Regla del prompt de setup, heredada del harness: «Una comprobación cuenta cuando se la ha visto fallar: cada una que añadas la demuestras mutando el código y viendo el rojo por su motivo, y la registras en `scripts/mutaciones.mjs`.» Resultado: 6 mutaciones en el catálogo desde el primer push, dos nuevas de este proyecto (`rutas-documentadas`, `ruta-protegida-publica`), todas vistas morder. *Ajuste humano:* durante el setup una de las pruebas del harness (`probar-fix-con-prueba`) cazó un patrón de ficheros de prueba mal escrito para Python; se corrigió antes de commitear.

**Prompt 2:** P-01, Fase 3: «`docs/estrategia-de-pruebas.md`: qué capa cubre qué, dónde va una prueba nueva, qué no se mide.» Resultado: [`producto/docs/estrategia-de-pruebas.md`](producto/docs/estrategia-de-pruebas.md), con la regla de que toda ruta privada se prueba con dos cuentas y ninguna prueba llama a GitHub ni a la IA.

**Prompt 3:** P-04, la mutación de la vertical (2026-09-14): «`flujo-principal` es la única mutación que recorre el flujo principal entero: quita el filtro por `userId` de la sesión en `listUserRepositories` y exige que muerdan la prueba con dos cuentas de Vitest **y** el flujo entero de Playwright, nombrando cada una su motivo. Si el job de CI no puede ejecutarla, no la añadas: una mutación que no aplica es un verde falso.» Resultado: entrada `flujo-principal` en [`producto/scripts/mutaciones.mjs`](producto/scripts/mutaciones.mjs), vista morder en local y en CI, con Chromium instalado en el job. *Ajuste humano:* al entrar las rutas del detalle Prettier realineó la tabla de rutas de `CLAUDE.md` y la mutación `rutas-documentadas` dejó de aplicar en CI (NO APLICA): se corrigió el texto a mutar en vez de aflojar la comprobación.

---

### 3. Modelo de Datos

**Prompt 1:** P-01, Fase 3, apartado 3: «`docs/data-model.md` con el ER del §38 reducido a lo que la vertical necesita (User, Account, Session, Repository, RepositoryAnalysis, RepositoryEmbedding, UserRepository, Category, RepositoryCategory, Tag, RepositoryTag, AIUsage, BackgroundJob), las fechas separadas del §13, los índices del §69 que apliquen, la regla de normalización de URL del §30 como regla de dominio con prueba unitaria, y el aislamiento de la base de pruebas.» Resultado: [`producto/docs/data-model.md`](producto/docs/data-model.md) con ER en Mermaid, restricciones, índices y seis reglas de negocio con su prueba y su escenario.

**Prompt 2:** Del maestro §3 y §4, la decisión que organiza el modelo: «Repository es una entidad GLOBAL; UserRepository es PRIVADA. Los datos personales NUNCA deberán ser visibles a otros usuarios. La inteligencia colectiva deberá funcionar a nivel Repository, NO UserRepository.» Resultado: ADR-0008 y la invariante de seguridad número uno del producto.

**Prompt 3:** P-02 y P-03, las migraciones (2026-09-14): «Esquema Drizzle de `users` con índice único sobre `lower(email)`, `sessions` con token opaco, y `accounts` y `verification_tokens` con la forma del adaptador de Auth.js para no migrar dos veces (migración `0000`); después `repositories` único por id de GitHub y por `full_name`, `repository_analyses` uno por repositorio, `user_repositories` único por cuenta y repositorio, y `background_jobs` con el índice único parcial de la cola (migración `0001`). Genera con `drizzle-kit`, aplica a las dos bases, y que la suite vacíe todas las tablas del esquema preguntando al catálogo en vez de mantener una lista.» Resultado: [`producto/packages/db/`](producto/packages/db/) con `schema.ts`, dos migraciones y `truncateAllTables`. *Ajuste humano:* Drizzle envuelve el error del driver y el código SQLSTATE no estaba en el nivel superior; una carrera de altas respondía 500 hasta que una prueba en rojo lo desmintió (H-06, mutación `ADR-0005`).

---

### 4. Especificación de la API

**Prompt 1:** De la tabla de tensiones del prompt de setup: «El harness vigila la deriva de un contrato OpenAPI generado; el producto usa Server Actions y Route Handlers de Next.js. El contrato se genera desde los esquemas Zod de los Route Handlers con `@asteasolutions/zod-to-openapi` y se versiona en `docs/api/openapi.json`; la comparación en CI se conserva. Las Server Actions no van al contrato.» Resultado: ADR-0001 adaptado y [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json) con seis rutas, escrito a mano como objetivo hasta que exista código.

**Prompt 2:** P-01, Fase 3, apartado 7: «`CLAUDE.md` con la tabla de rutas de los Route Handlers.» Y la comprobación del harness que la contrasta contra el contrato. Resultado: tabla de seis rutas en `CLAUDE.md`, y dos mutaciones que demuestran que borrar una fila o declarar pública una ruta protegida pone CI en rojo.

**Prompt 3:** P-02, RGM-10, el contrato generado (2026-09-14): «Registra en `apps/web/src/openapi/document.ts` los esquemas Zod que validan los Route Handlers (`registerSchema`, `loginSchema`, `userSchema`, y después `saveRepositorySchema`, `userRepositorySchema`, `libraryQuerySchema`, `personalUpdateSchema`) con `@asteasolutions/zod-to-openapi`, un esquema de seguridad `session` sobre la cookie `rgm_session`, `security: []` solo en registro y acceso, y un script `openapi generate | check` que escriba `docs/api/openapi.json` con JSON estable y compare en CI.» Resultado: contrato de ocho rutas generado, `pnpm openapi:check` en verde en cada PR. *Ajuste humano:* en Zod 4 los métodos `.openapi()` se añaden al crear cada esquema, así que `extendZodWithOpenApi` se ejecuta al principio de `packages/shared/src/schemas.ts`; y el revisor adversarial encontró un parámetro `category` documentado que no filtraba (H-08): salió del esquema hasta H4 y el esquema es `strict`.

---

### 5. Historias de Usuario

**Prompt 1:** P-01, Fase 4, apartado 1: «Una historia por fichero en `docs/backlog/` con la plantilla del harness: historia, criterios DADO/CUANDO/ENTONCES, fuera de alcance. Marca `[PROPUESTO]` todo criterio que no derive del PRD. Señala cuáles son las 3 principales: son las que irán a la sección 5 del readme del fork.» Resultado: siete historias en [`producto/docs/backlog/`](producto/docs/backlog/README.md), seis criterios `[PROPUESTO]` pendientes de validar, H2, H3 y H5 como principales.

**Prompt 2:** P-01, Fase 4, apartado 2, y la estructura que la guía de LIDR pide para Jira: «Como [tipo de usuario] quiero [capacidad] para [resultado o valor]. Criterios de aceptación: Dado ... cuando ... entonces ... Fuera de alcance: ...». Resultado: épica RGM-1 y las historias RGM-2 a RGM-8 creadas en Jira desde la sesión vía MCP, con prioridad y etiqueta must-have o should-have.

**Prompt 3:** P-01, Fase 4, apartado 3: «`docs/traceability.md` con una fila por historia: ticket, historia, criterio, spec, prueba y código. Las columnas de prueba y código van en blanco hasta que existan. En blanco es información; inventado es un defecto.» Resultado: [`producto/docs/traceability.md`](producto/docs/traceability.md), 12 filas, prueba y código en blanco.

---

### 6. Tickets de Trabajo

**Prompt 1:** P-01, Fase 4, apartado 2: «Tickets solo para la primera historia. Entre esos tickets tiene que haber uno de backend, uno de frontend y uno de base de datos, con todo el detalle para desarrollarlos de inicio a fin: son los que pide la sección 6 del readme de LIDR.» Resultado: RGM-9 (datos), RGM-10 (backend) y RGM-11 (frontend), como subtareas de RGM-2 en Jira y en [`producto/docs/backlog/RGM-2-cuentas-y-sesion.md`](producto/docs/backlog/RGM-2-cuentas-y-sesion.md).

**Prompt 2:** Del `docs/backlog/README.md` del harness, la definición que evita tickets vacíos: «Un ticket hereda los criterios de su historia; su Definition of Done es una checklist de cómo entregamos (pruebas, manejo de error, convenciones), no criterios nuevos ni estimación en horas. Nombra la capa que toca; no diseña.» Resultado: cada ticket con Qué se hace, Definition of Done de cinco o seis casillas verificables, talla y orden de implementación.

**Prompt 3:** P-01, Fase 5, el plan verificable de la primera historia: «Para cuentas y sesión, sin escribir código, devuélveme ticket y criterios; escenarios de la spec que cubre; pruebas por capa; ficheros que se crean con la estructura del §45; migraciones; qué comprobación nueva entra en `verificar-docs.mjs` y con qué mutación se demostrará; qué dependencias se instalan, cada una comprobada en el registro.» Resultado: está escrito dentro de los tres tickets y en el orden de implementación RGM-9 → RGM-10 → RGM-11.

---

### 7. Pull Requests

**Prompt 1:** La plantilla de PR del harness, `.github/PULL_REQUEST_TEMPLATE.md`, con su sección obligatoria: «Lo que este PR NO arregla. Lo que queda abierto a sabiendas, con su motivo. Un PR sin esta sección promete más de lo que entrega.» Resultado: [rene2bcore/RepoGitHubMind#1](https://github.com/rene2bcore/RepoGitHubMind/pull/1), con estado a fecha, cómo se verificó por código de salida, hallazgos nuevos (H-01 a H-03) y cinco cosas que no arregla.

**Prompt 2:** De la tabla de tensiones del prompt de setup, la que decide cómo llega este PR: «En Windows `README.md` y `readme.md` son el mismo fichero: un merge de historias pisaría el `readme.md` de LIDR. El producto entra en el fork bajo `producto/` con `git subtree add --prefix=producto producto main` en la primera entrega y `git subtree pull` en las siguientes, conservando la historia.» *Ajuste humano:* el agente había escrito primero un merge de historias; se comprobó la colisión con un `mktemp` y se cambió a subtree (ADR-0012, H-03). Resultado: este PR.

**Prompt 3:** La plantilla del PR rellena para cada historia de la Entrega 2 y el ciclo con el revisor (2026-09-14): «Abre el PR con la plantilla entera: qué cambia, estado a fecha con cifras, cómo se verificó por código de salida y qué se vio fallar a propósito, la lista de dependencias comprobadas en npm, hallazgos nuevos y “Lo que este PR NO arregla”. Cuando el revisor adversarial publique su informe, léelo: cada grave se reproduce con una prueba en rojo y se arregla en su propio PR `fix:` antes de fusionar el siguiente; cada menor se aplica si cuesta menos que discutirlo o se anota como deuda.» Resultado: [#4](https://github.com/rene2bcore/RepoGitHubMind/pull/4) (H1), [#5](https://github.com/rene2bcore/RepoGitHubMind/pull/5) (H-07), [#6](https://github.com/rene2bcore/RepoGitHubMind/pull/6) (H2), [#8](https://github.com/rene2bcore/RepoGitHubMind/pull/8) (H-08) y [#7](https://github.com/rene2bcore/RepoGitHubMind/pull/7) (H3), todos con CI en verde y el informe del revisor en el PR. *Ajuste humano:* de los menores del revisor se aplicaron los que tocaban comportamiento (el vacío con filtro, las notas sin recortar, el formato de estrellas de la spec) y se dejaron escritos los cosméticos.
