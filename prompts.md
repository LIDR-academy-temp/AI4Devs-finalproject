> Detalla en esta sección los prompts principales utilizados durante la creación del proyecto, que justifiquen el uso de asistentes de código en todas las fases del ciclo de vida del desarrollo. Esperamos un máximo de 3 por sección, principalmente los de creación inicial o  los de corrección o adición de funcionalidades que consideres más relevantes.
Puedes añadir adicionalmente la conversación completa como link o archivo adjunto si así lo consideras

> **Dónde está el registro completo.** Cada prompt de abajo tiene su entrada en [`producto/prompts.md`](producto/prompts.md) con herramienta, modelo, fecha, resultado y **ajuste humano** (qué se validó, corrigió o descartó de lo que propuso la IA). Los dos prompts fundacionales están íntegros: el prompt maestro del producto en [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md) (96 secciones) y el prompt de setup, que vive en la herramienta local de configuración del autor y se transcribe en el registro. Herramientas: Claude Code en sesión interactiva (claude-fable-5-1 para la Entrega 1 y H1 a H3; claude-opus-5 como subagente en un worktree aislado para H4 y H5; claude-opus-5-5 en la Entrega final); `claude -p` con Sonnet como revisor adversarial en CI; el subagente `adversarial-reviewer` en local; el subagente `security-auditor` para la auditoría de S14; MCP de Atlassian para Jira hasta el 2026-12-02, cuando el proyecto dejó Jira (P-10). En la entrega final las secciones llevan los prompts con los que se construyeron H1 a H5 (registro P-02 a P-06 en `producto/prompts.md`), los del endurecimiento de la Entrega final (S12 a S15, registro P-07 a P-11), los de descubrimiento (D1 y D2), los del paso a producción y los que salieron de leer al revisor adversarial. Los prompts de D1 y D2 se citan aquí de la transcripción de la sesión, con su fecha: todavía no tienen entrada propia en el registro del producto. Los encargos de H4 y H5 eran prompts largos (de unos 9 000 caracteres cada uno, con contexto, decisiones ya tomadas, qué construir, pruebas y reglas); aquí se cita literal la parte que corresponde a cada sección. El prompt maestro del sistema está además íntegro como anexo al final de [`producto/prompts.md`](producto/prompts.md).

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

**Prompt 3:** Del autor, en la Entrega final, antes de desplegar (Claude Code, claude-opus-5-5, 2026-12-02): «Antes de eso quiero que el sistema se pueda conectar con tu cuenta y pueda agruparlas por tematicas, y consulte sus estrellas y ultima actualización». El agente preguntó qué significaba «conectar con tu cuenta», porque no había ninguna conexión con GitHub. El autor respondió: «Quiero que si sus estrellas pero también las estrellas que han ganado otros repositorios sobre todo el https://github.com/trending y que la herramienta no solo vea los que ya tienes adjuntando a monitorear, te proponga los nuevos en tendencia y los canalice o taggeo o agrupe, ejemplo desarrollo en IOS, o diseño Web, etc.». Para mantener los datos al día eligió «Refresco automático periódico».

Resultado: [ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md), que adelanta esa parte de R2 a la Entrega final. Las historias, en orden:

- D1, importar mis estrellas (RGM-15, [PR #28](https://github.com/rene2bcore/RepoGitHubMind/pull/28)).
- D2, refresco diario con fotos y estrellas ganadas (RGM-16, [PR #32](https://github.com/rene2bcore/RepoGitHubMind/pull/32)).
- D3, tendencias por temática y biblioteca agrupada (RGM-17, [PR #33](https://github.com/rene2bcore/RepoGitHubMind/pull/33), en pausa).

*Ajuste humano:* el agente propuso tratarlo como R2 adelantado, con su ADR, en vez de ampliar MVP-R1 en silencio. El autor aprobó el plan y el orden («Adelante, en ese orden»), y después congeló las funcionalidades para cerrar la entrega con D3 sin fusionar.

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

**Prompt 1:** P-01, Fase 3, apartado 2: «Escribe `docs/architecture.md` con C4 en Mermaid: contexto (usuario, GitHub REST API, proveedor de IA reemplazable, PostgreSQL, y el ciclo de desarrollo con GitHub Actions y Anthropic), contenedores (PWA Next.js, worker, PostgreSQL + pgvector; Docker Compose con postgres, web y worker) y componentes por módulo del §44. Solo lo que se va a construir en la vertical; el resto en `roadmap.md`. Sin comas dentro de las etiquetas de C4: Mermaid las interpreta como separador.» Resultado: [`producto/docs/architecture.md`](producto/docs/architecture.md), con patrón, beneficios y sacrificios escritos.

**Prompt 2:** Las decisiones de arquitectura del descubrimiento (Claude Code, claude-opus-5-5, 2026-12-02). El agente preguntó de dónde debían salir las tendencias. `github.com/trending` no tiene API, y leerlo con un bot va contra los §6 y §7 de la política de uso de GitHub, se rompe cuando GitHub cambia el HTML y arriesga un bloqueo de la IP del VPS, que es compartido. El autor eligió «Igual que /trending, por API», y después propuso dos cosas: «Lo que se me ocurre es que te hagas loggin con tu usuario como sesion compartida y el sistema haga esa busqueda» y «Mira el MCP https://github.com/mcp».

Resultado: la decisión de [ADR-0014](producto/docs/adr/0014-descubrimiento-adelantado-sin-oauth.md).

- Las estrellas públicas y la búsqueda se leen con un único token fino de solo lectura en `GITHUB_TOKEN`, en el servidor, compartido por todas las cuentas.
- Las tendencias se calculan con GitHub Search y con las fotos diarias propias. No se copian.
- El producto sigue llamando a la REST API a través de `GitHubProvider`.

*Ajuste humano:* de la idea del autor se quedó lo que funciona, una identidad suya que el sistema comparte. Pero es un token de solo lectura que el autor crea y pone él mismo en el `.env`, sin pegarlo en el chat. Nunca su cookie ni su contraseña de GitHub. El servidor MCP de GitHub expone `list_starred_repositories` y `search_repositories` sobre los mismos endpoints y no tiene tendencias. Encaja como herramienta de Claude Code, o en R5 con RepoGitHubMind como servidor MCP, pero no como pieza del producto.

**Prompt 3:** P-02, al implementar RGM-10, la decisión que se apartó del maestro (Claude Code, 2026-09-14): «Auth.js con solo el proveedor de credenciales en la App Router de Next 16 obliga a un JWT en cookie, un `authorize` que no puede devolver la forma de error del proyecto y rutas `/api/auth/*` fuera del contrato; y cerrar sesión con JWT no revoca nada. Escribe el ADR que registra una sesión propia con token opaco en `sessions`, cookie `rgm_session` HttpOnly, `getSessionUser(req)` como única fuente de identidad, y qué se mantiene para que Auth.js vuelva con OAuth en R2.» Resultado: [ADR-0013](producto/docs/adr/0013-sesion-propia-en-vez-de-authjs.md), y las tablas `accounts` y `verification_tokens` creadas con la forma del adaptador aunque vacías en R1. *Ajuste humano:* la desviación del stack del maestro se registró como ADR con fecha en vez de cambiar el maestro.

### **2.2. Descripción de componentes principales:**

**Prompt 1:** P-05, H4, el componente de IA (Claude Code, claude-opus-5, 2026-09-14), del encargo literal: «`packages/ai`: interfaz `AIProvider` (análisis estructurado), `OpenRouterProvider` con `fetch` inyectable, `FakeAIProvider` determinista para pruebas, y selección por entorno (`AI_ANALYSIS_ENABLED`, `AI_PROVIDER`, `AI_MODEL_ANALYSIS`, `AI_API_KEY`; añade `AI_FAKE=1` para desarrollo y E2E sin red, igual que `GITHUB_FAKE`). Registro de proveedores simple (`AIProviderRegistry` según `ai-architecture.md`), sin sobreingeniería. […] Caché por repositorio (ADR-0009): un análisis por `Repository`, reutilizado por todas las cuentas; se reanaliza solo si `githubPushedAt` > `aiAnalyzedAt`, si `expires_at` pasó o si se fuerza. La segunda cuenta que guarda un repositorio ya analizado no genera fila nueva en `ai_usage`.» Resultado: [`producto/packages/ai/`](producto/packages/ai/) con registro, OpenRouter, proveedor falso, validación con un reintento, recorte del README, caché, heurística y mapeo al catálogo; el único nombre de modelo del código vive en `defaults.ts`. *Ajuste humano:* proveedor, modelo y embeddings los decidió el autor antes del encargo (PA-2, PA-3); el agente no eligió modelo. La regla de caché la preguntan la web al encolar y el worker antes de llamar, y por eso la mutación `ADR-0009` ataca la regla y no uno de los dos sitios.

**Prompt 2:** P-03, RGM-3, el componente que habla con GitHub (Claude Code, 2026-09-14): «`packages/github` con la interfaz `GitHubProvider` (`fetchRepository(owner, name)`), una implementación sobre la REST API con `fetch` nativo, cabeceras `X-GitHub-Api-Version` y `Bearer` solo si hay token, que pida repo, lenguajes, README crudo y última release, traduzca 404 y el límite a los errores tipados de `packages/shared`, lea las cabeceras `x-ratelimit-reset` y `retry-after` y no vuelva a llamar hasta que pase la ventana; y una implementación falsa con tres repositorios grabados, un 404 y un 429, elegida con `GITHUB_FAKE=1`, que cuente las llamadas para que una prueba afirme que un repositorio guardado por dos cuentas se pidió una vez.» Resultado: [`producto/packages/github/`](producto/packages/github/) con 7 pruebas unitarias con `fetch` grabado. *Ajuste humano:* el revisor adversarial señaló que un límite en las llamadas secundarias se tragaba como metadata incompleta; se relanza (H-08, PR #8).

**Prompt 3:** P-06, H5, el componente de búsqueda (Claude Code, claude-opus-5, 2026-09-14), del encargo literal: «`packages/search` (o dentro de `packages/ai` si es más simple; decide y escríbelo): texto semántico por repositorio con `source_hash` para no revectorizar si no cambió (CA-9), consulta léxica, consulta vectorial por coseno, fusión RRF con k documentado, y la explicación corta de por qué aparece cada resultado (coincidencia léxica en qué campo, similitud semántica, categoría).» Resultado: [`producto/packages/search/`](producto/packages/search/) con texto semántico y hash, documento léxico, listas léxica y vectorial, RRF con k = 60 y explicación. *Ajuste humano:* el veto a una vector DB externa y a Elasticsearch lo puso el autor. El agente fijó a priori un umbral de similitud de 0,25; la única llamada real mostró que dejaba entrar un resultado irrelevante (0,297) y se subió a 0,32, con una muestra de doce parejas que se declara como tal y no como calibración. La cola (P-03, `FOR UPDATE SKIP LOCKED`) y los doce ADR (P-01) están en el registro completo. Los componentes se describen desde el código en [`producto/docs/capabilities/`](producto/docs/capabilities/README.md): `auth`, `repositories`, `library`, `ai` y `search`.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:** P-01, Fase 2, apartado 3: «Rellena todos los placeholders `[PON AQUÍ: ...]` con los datos fijos y las decisiones de la fase 1. Localízalos con `grep -rn "PON AQUÍ"`. Lo que no aplica al monorepo se borra. Comandos: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm audit --audit-level=high`, `pnpm test`, `pnpm test:e2e`, `pnpm openapi:generate`, `pnpm openapi:check`. Los `package.json` no existen todavía: deja los comandos escritos y una nota en `docs/hallazgos.md` (H-01).» Resultado: 514 placeholders rellenos o borrados; estructura del monorepo en `CLAUDE.md` y `architecture.md`; H-01 registrado.

**Prompt 2:** P-02, RGM-9, la raíz del monorepo (2026-09-14): «pnpm workspaces con `apps/web`, `packages/shared`, `packages/db` y `packages/config`; ESLint, Prettier sobre código y documentación, Vitest con dos proyectos (`unit` sin base ni red, `integration` contra PostgreSQL en Docker con `NODE_ENV=test` forzado y `DATABASE_URL_TEST`), Playwright en `apps/web/e2e`, y `docker-compose` con pgvector creando las dos bases. Los nombres de los scripts son los que CI y `CLAUDE.md` ya usan.» Resultado: la estructura de [`producto/`](producto/) tal como está. *Ajuste humano:* ESLint 10 no era compatible con `eslint-plugin-react` y se fijó la 9; el puerto 5432 estaba ocupado en la máquina y PostgreSQL se publica en 5434 (H-05); el alias `@` de Vitest no se heredaba en los proyectos y se movió dentro de cada uno.

**Prompt 3:** P-04, RGM-4, la organización de la interfaz (2026-09-14): «Estado y favorito cambiables desde la tarjeta con actualización optimista y vuelta atrás si el servidor rechaza, en un componente que reutilice el detalle; orden y filtros que viajen en la URL y que la página del servidor valide con el mismo esquema que la API; el detalle en `app/(app)/repositories/[id]` con `notFound()` para un id ajeno o inexistente; el README con `react-markdown` sin HTML crudo.» Resultado: `components/personal-controls.tsx`, `library-filters.tsx`, `personal-editor.tsx`, `readme.ts` y la página del detalle. *Ajuste humano:* el componente del README se escribió sin JSX para que la prueba unitaria lo renderice con `react-dom/server`, porque Next exige `jsx: preserve` y Vitest 4 no lo transforma.

### **2.4. Infraestructura y despliegue**

**Prompt 1:** Del autor, al terminar la Entrega 2 (Claude Code, 2026-09-14): «Quiero llegar a la entrega final incluso instalado en servidor Hostinger con dominio. Ya tener todo en producción dame un checklist de lo que necesitamos.» Resultado: un checklist en cuatro bloques: lo que el código necesita para producción (health, imágenes, compose de producción, migraciones al arrancar), lo que solo puede hacer el autor (VPS, dominio, clave de OpenRouter, token de GitHub, almacenamiento de backups), la puesta en producción paso a paso, y el cierre académico. *Ajuste humano:* el autor cuestionó el almacenamiento externo de backups («No sé por qué lo necesitamos si ya tenemos la VPS»); se mantuvo porque una copia en el mismo servidor no sobrevive a perder el servidor, y el maestro §85 exige restauración probada.

**Prompt 2:** Del autor, a continuación: «Realiza un plan tomando tu checklist avanzaremos uno por uno hasta llegar al final, de lo que me toca a mi dime que hacer detalladamente, pero solo lo que tu no puedas hacer, si puedes hacerlo tu hazlo y delégame solo lo que no puedas hacer.» Resultado: [PR #10](https://github.com/rene2bcore/RepoGitHubMind/pull/10) con `/api/health` y `/api/health/ready`, `docker/Dockerfile.web` (Next `standalone`, usuario sin privilegios), `docker/Dockerfile.worker`, `docker/docker-compose.prod.yml` (postgres sin puerto publicado, `migrate` antes de arrancar, web solo en `127.0.0.1`, `cloudflared` como perfil opcional) y el job `imagenes` de CI que levanta el stack y exige `/api/health/ready`; y los scripts del servidor de RGM-14 (`deploy/preparar-vps.sh`, `desplegar.sh`, `backup.sh`, `restaurar.sh`), probados en local con una restauración real, en la rama `feat/RGM-14-despliegue-vps`, que entró en `main` con el [PR #36](https://github.com/rene2bcore/RepoGitHubMind/pull/36) y es lo que se desplegó. En la Entrega final se añadió el workflow `Desplegar en el VPS` (S13, P-07), manual, solo desde `main` y con aprobación en el environment `produccion`. *Ajuste humano:* la restauración de prueba destapó que `backup.sh` salía con código 2 en la primera ejecución: con `pipefail`, `ls` sobre la carpeta de backups vacía cortaba el script después de escribir el dump y antes de subirlo; se cambió a `find`. El revisor adversarial señaló que `Dockerfile.worker` dependía de cómo interpretara pnpm `NODE_ENV` para instalar `tsx`, que es devDependency y hace falta en tiempo de ejecución; se instala explícitamente y se comprueba en el propio build. Ningún secreto pasó por el chat ni por un fichero versionado: la clave de OpenRouter se había pegado en la variable equivocada del `.env` local y se movió sin imprimirla.

**Prompt 3:** Del autor, la víspera de la entrega (Claude Code, claude-opus-5-5, 2026-12-08): «que falta ?». El agente preparó lo que faltaba sin fusionar nada ni entrar al VPS (#35 en verde; RGM-14 al día con `main` y adaptado a un VPS que comparten otras aplicaciones) y pidió confirmación de cuatro pasos: fusionar #35; fusionar #31 y el PR de los cuatro defectos cuando estuvieran al día y en verde, o desplegar sin ellos y dejarlos para un segundo despliegue; subir RGM-14, abrir su PR y fusionarlo con CI en verde; y entrar por SSH, primero solo mirando, crear el túnel `repogithubmind` y el DNS de `githubmind.2bcores.com`, y desplegar «sin tocar contenedores, redes, puertos, proxy, certificados ni el `cloudflared` de las otras apps». El autor contestó: «sí a todo». Resultado: [#35](https://github.com/rene2bcore/RepoGitHubMind/pull/35), [#31](https://github.com/rene2bcore/RepoGitHubMind/pull/31), [#37](https://github.com/rene2bcore/RepoGitHubMind/pull/37) y [#36](https://github.com/rene2bcore/RepoGitHubMind/pull/36) fusionados en ese orden; primero `974158a`, la rama de RGM-14, como prueba, y después `main` en `33224ed`, con las migraciones hasta la `0010`, en https://githubmind.2bcores.com, sin que fallara; `/api/health/ready` en `200` por la URL pública, con CSP y HSTS; backup predespliegue y restauración de prueba con OK. La contraseña de la base, `AUTH_SECRET` y el token del túnel se generaron en el VPS, sin pasar por el chat. El registro del despliegue está en el [PR #38](https://github.com/rene2bcore/RepoGitHubMind/pull/38). *Ajuste humano:* el autor aprobó el plan entero, sin cambios. Lo que se apartó de la guía salió al mirar el VPS antes de desplegar, y el agente lo resolvió dentro de lo aprobado: el puerto 3000 lo usaba otra aplicación (`WEB_PORT=3100`); `deploy/preparar-vps.sh` cambia `sshd`, `ufw` y usuarios, y en un servidor compartido no se ejecutó; el túnel, creado sin ingress, necesitó `TUNNEL_URL=http://web:3000`; y el `prune` de imágenes, que era de todo el servidor, pasó a ser solo de este proyecto. Quedan en manos del autor la cuenta de demostración, `AI_API_KEY` y `GITHUB_TOKEN` en el servidor y el `crontab` de backups.

### **2.5. Seguridad**

**Prompt 1:** P-08, la auditoría de seguridad de la Entrega final (S14; Claude Code, claude-opus-5-5, 2026-12-01). El encargo pedía el subagente `security-auditor` y una skill `/auditoria-seguridad`, pasados por todo el repositorio, «con especial atención a cabeceras, cookies, rate limiting, SSRF y `AI_API_KEY`», y que cada arreglo dejara su prueba (R-08). Resultado:

- La auditoría encontró hallazgos en 6 de sus 9 controles. Se arreglaron como H-17 a H-26, cada uno visto en rojo con su prueba y con su mutación.
- Lo que cambió: CSP con nonce y HSTS; el token de sesión guardado como SHA-256; cuerpos solo JSON y de 64 KB como máximo; una IPv6 contada por su /64; logs sin los parámetros de la consulta; README recortado en 1 MB; puertos de Docker solo en `127.0.0.1`; checkouts de CI sin credencial.
- Llegó a [PR #25](https://github.com/rene2bcore/RepoGitHubMind/pull/25), con 14 mutaciones nuevas.

*Ajuste humano:* lo que decidió el agente quedó escrito para que el autor lo revise:

- `422` en vez de `413` y `415`, para no abrir respuestas nuevas en el contrato.
- La migración `0006`, que cierra todas las sesiones.
- `img-src https:` por las imágenes de los README.
- H-27, el bloqueo de una cuenta ajena con 11 intentos por minuto, como deuda aceptada, porque arreglarlo reabre H-07.

La revisión adversarial local encontró además un grave en el propio arreglo: el comentario de las trazas prometía una lista blanca y dejaba pasar todo `rgm.*` (H-28). Se arregló antes del primer push.

**Prompt 2:** P-07, la cadena de suministro (S13; Claude Code, claude-opus-5-5, 2026-12-01), del encargo:

- acciones por SHA con Dependabot;
- Trivy en el job `imagenes`, que falle con CRITICAL, deje HIGH en el informe y lleve sus excepciones con motivo y fecha;
- la prueba de que muerde con una imagen base vieja;
- gitleaks sobre el diff del PR;
- si cabe, un `workflow_dispatch` con environment protegido que llame a `deploy/desplegar.sh` por SSH.

Con estas restricciones: no tocar `deploy/` ni el compose de producción mientras RGM-14 no esté en `main`, ningún secreto, y ni merge ni despliegue sin el autor.

Resultado: [PR #24](https://github.com/rene2bcore/RepoGitHubMind/pull/24).

- Las 18 acciones van por SHA.
- `minimumReleaseAge` de siete días en pnpm.
- Trivy y gitleaks corren como contenedores fijados por digest.
- La web construida sobre `node:18.0.0-slim` da 15 CRITICAL y CI sale en rojo.
- El despliegue manual comprueba que el environment pide aprobación antes de conectar.

*Ajuste humano:* Trivy va como contenedor por digest y no como acción de GitHub, porque `trivy-action` estuvo comprometida en marzo de 2026 ([GHSA-69fq-xp46-6x23](https://github.com/advisories/GHSA-69fq-xp46-6x23)). La revisión local encontró que un PR podía saltarse gitleaks con `gitleaks:allow` o con un `.gitleaksignore` (H-15), y se reprodujo en rojo antes de arreglarlo. La única excepción a los siete días, `cross-spawn`, llevaba fecha de caducidad, el 2026-12-06, y el verificador se puso en rojo el día que venció, que es para lo que estaba.

**Prompt 3:** Del `.github/calibracion-revision.md` del harness, el criterio que la IA no puede poner sola: «Aquí, con bibliotecas privadas por usuario, una fuga de datos personales de otra cuenta va antes que una caída, y una caída va antes que un coste de IA disparado.» Con ese criterio se contestó el informe del revisor adversarial sobre el PR #4 (2026-09-14): «`clientAddress` confía sin verificar en `x-forwarded-for` y `cf-connecting-ip`, cabeceras controladas por el cliente; un atacante que rote la cabecera en cada petición nunca acumula intentos y evade por completo el límite de `/api/v1/auth/login`.» Se reprodujo con una prueba nueva en rojo (tres `401` rotando la cabecera) y se arregló: la dirección solo se lee con `TRUST_PROXY=true` detrás de Cloudflare, y login y registro limitan además por cuenta. Resultado: [PR #5](https://github.com/rene2bcore/RepoGitHubMind/pull/5), hallazgo H-07. Las pruebas de seguridad con dos cuentas están en [`producto/apps/web/tests/library.test.ts`](producto/apps/web/tests/library.test.ts): la biblioteca de Grace no trae el estado ni la nota de Ada; el id ajeno es 404 al leer y al modificar. *Ajuste humano:* el revisor lo marcó como grave en la primera ejecución y como menor en la segunda; se trató como grave porque la spec «Demasiados intentos» quedaba rota.

### **2.6. Tests**

**Prompt 1:** Regla del prompt de setup, heredada del harness: «Una comprobación cuenta cuando se la ha visto fallar: cada una que añadas la demuestras mutando el código y viendo el rojo por su motivo, y la registras en `scripts/mutaciones.mjs`.» Resultado: 6 mutaciones en el catálogo desde el primer push, dos nuevas de este proyecto (`rutas-documentadas`, `ruta-protegida-publica`), todas vistas morder. El catálogo creció con cada historia hasta 55, todas en CI en cada push. Algunas de producto:

- `busqueda-global-privada` y `busqueda-biblioteca-privada` (H5): la búsqueda devuelve datos personales de otra cuenta.
- `flujo-principal` (H3): quita el filtro por `userId` de la sesión, y exige que muerdan la prueba con dos cuentas de Vitest **y** el flujo entero de Playwright. Venía con su condición: «Si el job de CI no puede ejecutarla, no la añadas: una mutación que no aplica es un verde falso».
- `ADR-0014` (D1): la conexión con GitHub deja de filtrar por la cuenta.

*Ajuste humano:* durante el setup una de las pruebas del harness (`probar-fix-con-prueba`) cazó un patrón de ficheros de prueba mal escrito para Python, y se corrigió antes de commitear. Al entrar las rutas del detalle, Prettier realineó la tabla de rutas de `CLAUDE.md` y la mutación `rutas-documentadas` dejó de aplicar en CI (NO APLICA). Se corrigió el texto a mutar en vez de aflojar la comprobación.

**Prompt 2:** P-11, la evaluación de la búsqueda (S15; Claude Code, claude-opus-5-5, 2026-12-01 y 2026-12-02). El encargo era «S15 eval recall@k, prompt anti-invención»: medir con evals la recuperación híbrida que el producto ya tenía, y que el modelo no completara el análisis con lo que sabe de su entrenamiento. Resultado ([PR #27](https://github.com/rene2bcore/RepoGitHubMind/pull/27)):

- Una evaluación de 16 consultas sobre 24 repositorios, por la API y el worker de verdad, con las variantes de la fusión sobre las mismas listas. La híbrida da recall@10 de 1, frente a 0,9375 solo con texto y 0,75 solo con vectores.
- Una regla en el prompt de análisis: solo vale la metadata y el README del mensaje, aunque el modelo conozca el repositorio; lo que no consta va vacío y con menos confianza.
- Una prueba de que `ai_usage` no guarda el README, ni el prompt, ni la salida del modelo.
- H-30: el worker escribía en el log los parámetros de una consulta fallida.

*Ajuste humano:* la evaluación usa el proveedor de embeddings falso, porque CI no tiene clave de IA a propósito, y se declara así: mide la fusión y la parte léxica, no el modelo. `k = 60` no quedó justificado, y los pesos 1:1 se mantienen con un dato en contra (el doble de peso al texto sube recall@3 y recall@5) hasta medir con el modelo real.

La revisión adversarial local encontró que la prueba y el registro afirmaban que `ai_usage` no guarda nada del modelo. Sí guarda las categorías que el catálogo no conoce, a propósito. Se corrigió la afirmación y no el comportamiento, que estaba documentado.

**Prompt 3:** P-09, el sistema de diseño y su testing (S12; Claude Code, claude-opus-5-5, 2026-12-01). Del encargo:

- tokens con modo oscuro;
- `@axe-core/playwright` en las pantallas clave, con cero violaciones `serious` o `critical`;
- regresión visual con `toHaveScreenshot` en claro y en oscuro, a 375 px y en escritorio, con snapshots de Playwright y no Chromatic;
- «revisar cada captura a mano, con exigencia de píxel, antes de fijarla como línea base».

Resultado ([PR #26](https://github.com/rene2bcore/RepoGitHubMind/pull/26)):

- La primera ejecución de axe encontró violaciones graves en las cuatro pantallas (H-29): el acento a 3,67:1 en oscuro, chips por debajo de 4,5:1 y el código del README sin foco. Se arreglaron con dos valores de token y un `tabIndex`.
- 16 capturas de regresión visual con líneas base de Linux, que se fijan desde el artefacto de CI.
- Una comprobación del verificador que rechaza un color fuera de los tokens.

*Ajuste humano:* la revisión de las capturas de CI antes de fijarlas encontró que la barra fija de móvil tapaba contenido a media página. Una línea base con un defecto lo protege, así que se corrigió antes de fijarla. Cada historia posterior que cambió una pantalla renovó sus líneas base por el mismo procedimiento, revisando a mano cada imagen y su diferencia con la anterior: D1 por el panel de estrellas y D3 por la entrada «Tendencias».

---

### 3. Modelo de Datos

**Prompt 1:** P-01, Fase 3, apartado 3: «`docs/data-model.md` con el ER del §38 reducido a lo que la vertical necesita (User, Account, Session, Repository, RepositoryAnalysis, RepositoryEmbedding, UserRepository, Category, RepositoryCategory, Tag, RepositoryTag, AIUsage, BackgroundJob), las fechas separadas del §13, los índices del §69 que apliquen, la regla de normalización de URL del §30 como regla de dominio con prueba unitaria, y el aislamiento de la base de pruebas.» Resultado: [`producto/docs/data-model.md`](producto/docs/data-model.md) con ER en Mermaid, restricciones, índices y seis reglas de negocio con su prueba y su escenario.

**Prompt 2:** P-02 y P-03, las migraciones (2026-09-14): «Esquema Drizzle de `users` con índice único sobre `lower(email)`, `sessions` con token opaco, y `accounts` y `verification_tokens` con la forma del adaptador de Auth.js para no migrar dos veces (migración `0000`); después `repositories` único por id de GitHub y por `full_name`, `repository_analyses` uno por repositorio, `user_repositories` único por cuenta y repositorio, y `background_jobs` con el índice único parcial de la cola (migración `0001`). Genera con `drizzle-kit`, aplica a las dos bases, y que la suite vacíe todas las tablas del esquema preguntando al catálogo en vez de mantener una lista.» Resultado: [`producto/packages/db/`](producto/packages/db/) con `schema.ts`, dos migraciones y `truncateAllTables`. *Ajuste humano:* Drizzle envuelve el error del driver y el código SQLSTATE no estaba en el nivel superior; una carrera de altas respondía 500 hasta que una prueba en rojo lo desmintió (H-06, mutación `ADR-0005`).

**Prompt 3:** P-06, H5, el esquema de la búsqueda, del encargo literal: «Migración […]: extensión `vector` si no está, `repository_embeddings` (`repository_id` PK FK, `embedding vector(1536)`, `model`, `source_hash`, `created_at`), columna `search_vector tsvector` en `repositories` mantenida con lo que la spec diga (nombre, descripción, topics, resumen y propósito del análisis, categorías) con índice GIN. Configuración de texto: evalúa `simple` frente a `spanish`/`english` y justifica (el contenido de GitHub está casi siempre en inglés y las consultas llegarán en castellano o inglés). HNSW solo si la spec o el data-model lo piden para este volumen; si no, déjalo escrito.» Resultado: migraciones `0003` a `0005` en [`producto/packages/db/migrations/`](producto/packages/db/migrations/), la última de datos para dejar buscable lo que ya estaba guardado. *Ajuste humano:* el agente escribió `search_vector` desde la aplicación (`refreshSearchVector`, al guardar y al completar un análisis) en vez de con triggers o como columna generada, y eligió `simple`; queda a revisión. La relación global y privada que organiza todo el modelo viene del maestro §3 y §4 y está en ADR-0008.

---

### 4. Especificación de la API

**Prompt 1:** De la tabla de tensiones del prompt de setup: «El harness vigila la deriva de un contrato OpenAPI generado; el producto usa Server Actions y Route Handlers de Next.js. El contrato se genera desde los esquemas Zod de los Route Handlers con `@asteasolutions/zod-to-openapi` y se versiona en `docs/api/openapi.json`; la comparación en CI se conserva. Las Server Actions no van al contrato.» Resultado: ADR-0001 adaptado y [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json) con seis rutas, escrito a mano como objetivo hasta que exista código.

**Prompt 2:** P-02, RGM-10, el contrato generado (2026-09-14): «Registra en `apps/web/src/openapi/document.ts` los esquemas Zod que validan los Route Handlers (`registerSchema`, `loginSchema`, `userSchema`, y después `saveRepositorySchema`, `userRepositorySchema`, `libraryQuerySchema`, `personalUpdateSchema`) con `@asteasolutions/zod-to-openapi`, un esquema de seguridad `session` sobre la cookie `rgm_session`, `security: []` solo en registro y acceso, y un script `openapi generate | check` que escriba `docs/api/openapi.json` con JSON estable y compare en CI.» Resultado: contrato generado, hoy de trece rutas (versión 0.8.0, con las tres de `github-connection` de D1 y `starsGained` de D2), con `pnpm openapi:check` en verde en cada PR y la tabla de rutas de `CLAUDE.md` contrastada contra él por el verificador. *Ajuste humano:* en Zod 4 los métodos `.openapi()` se añaden al crear cada esquema, así que `extendZodWithOpenApi` se ejecuta al principio de `packages/shared/src/schemas.ts`; y el revisor adversarial encontró un parámetro `category` documentado que no filtraba (H-08): salió del esquema hasta H4 y el esquema es `strict`.

**Prompt 3:** P-06, H5, la ruta de búsqueda, del encargo literal: «`GET /api/v1/search` según la spec con `searchQuerySchema` […]: debe ser `strict` como `libraryQuerySchema`, un parámetro desconocido es 422, y un filtro que no filtra no se acepta, hallazgo H-08. Ámbitos `library` (mis repositorios, con mis datos personales) y `global` (corpus de repositorios, NUNCA con estado, notas, rating ni tags personales de nadie: es el primer grave de `REVIEW.md`). […] Validar antes de resolver (ADR-0005). Rate limit por cuenta (H-07). Contrato regenerado con `pnpm openapi:generate` y fila en la tabla de rutas de `CLAUDE.md` en el mismo commit (R-05).» Resultado: `GET /api/v1/search` en el contrato, con `meta.mode` que dice si la búsqueda fue híbrida o solo léxica. *Ajuste humano:* el agente decidió que `status` y `favorite` con `scope=global` sean `422` y que un parámetro repetido también lo sea. El revisor adversarial encontró que las pantallas `/search` y `/library` se quedaban con el primero de un parámetro repetido que la API ya rechazaba, contra la regla que el propio agente acababa de escribir en la spec (H-11); se reprodujo en rojo y se arregló.

---

### 5. Historias de Usuario

**Prompt 1:** P-01, Fase 4, apartado 1: «Una historia por fichero en `docs/backlog/` con la plantilla del harness: historia, criterios DADO/CUANDO/ENTONCES, fuera de alcance. Marca `[PROPUESTO]` todo criterio que no derive del PRD. Señala cuáles son las 3 principales: son las que irán a la sección 5 del readme del fork.» Resultado: siete historias en [`producto/docs/backlog/`](producto/docs/backlog/README.md), seis criterios `[PROPUESTO]` pendientes de validar, H2, H3 y H5 como principales.

**Prompt 2:** P-01, Fase 4, apartado 2, y la estructura que la guía de LIDR pide para Jira: «Como [tipo de usuario] quiero [capacidad] para [resultado o valor]. Criterios de aceptación: Dado ... cuando ... entonces ... Fuera de alcance: ...». Resultado: épica RGM-1 y las historias RGM-2 a RGM-8 creadas en Jira desde la sesión vía MCP, con prioridad y etiqueta must-have o should-have.

**Prompt 3:** P-01, Fase 4, apartado 3: «`docs/traceability.md` con una fila por historia: ticket, historia, criterio, spec, prueba y código. Las columnas de prueba y código van en blanco hasta que existan. En blanco es información; inventado es un defecto.» Resultado: [`producto/docs/traceability.md`](producto/docs/traceability.md), que nació con prueba y código en blanco y se rellenó historia a historia con cada PR: las filas de H1 a H5 y de D1 y D2 con su prueba y su código, la de S1 con lo único construido (el extractor de URLs y su prueba) y la de S2 con «no construido».

---

### 6. Tickets de Trabajo

**Prompt 1:** P-01, Fase 4, apartado 2: «Tickets solo para la primera historia. Entre esos tickets tiene que haber uno de backend, uno de frontend y uno de base de datos, con todo el detalle para desarrollarlos de inicio a fin: son los que pide la sección 6 del readme de LIDR.» Resultado: RGM-9 (datos), RGM-10 (backend) y RGM-11 (frontend), como subtareas de RGM-2 en Jira y en [`producto/docs/backlog/RGM-2-cuentas-y-sesion.md`](producto/docs/backlog/RGM-2-cuentas-y-sesion.md).

**Prompt 2:** Del `docs/backlog/README.md` del harness, la definición que evita tickets vacíos: «Un ticket hereda los criterios de su historia; su Definition of Done es una checklist de cómo entregamos (pruebas, manejo de error, convenciones), no criterios nuevos ni estimación en horas. Nombra la capa que toca; no diseña.» Resultado: cada ticket con Qué se hace, Definition of Done de cinco o seis casillas verificables, talla y orden de implementación.

**Prompt 3:** P-01, Fase 5, el plan verificable de la primera historia: «Para cuentas y sesión, sin escribir código, devuélveme ticket y criterios; escenarios de la spec que cubre; pruebas por capa; ficheros que se crean con la estructura del §45; migraciones; qué comprobación nueva entra en `verificar-docs.mjs` y con qué mutación se demostrará; qué dependencias se instalan, cada una comprobada en el registro.» Resultado: está escrito dentro de los tres tickets y en el orden de implementación RGM-9 → RGM-10 → RGM-11.

---

### 7. Pull Requests

**Prompt 1:** La plantilla de PR del harness, `.github/PULL_REQUEST_TEMPLATE.md`, con su sección obligatoria: «Lo que este PR NO arregla. Lo que queda abierto a sabiendas, con su motivo. Un PR sin esta sección promete más de lo que entrega.» Resultado: [rene2bcore/RepoGitHubMind#1](https://github.com/rene2bcore/RepoGitHubMind/pull/1), con estado a fecha, cómo se verificó por código de salida, hallazgos nuevos (H-01 a H-03) y cinco cosas que no arregla.

**Prompt 2:** De la tabla de tensiones del prompt de setup, la que decide cómo llega este PR: «En Windows `README.md` y `readme.md` son el mismo fichero: un merge de historias pisaría el `readme.md` de LIDR. El producto entra en el fork bajo `producto/` con `git subtree add --prefix=producto producto main` en la primera entrega y `git subtree pull` en las siguientes, conservando la historia.» *Ajuste humano:* el agente había escrito primero un merge de historias; se comprobó la colisión con un `mktemp` y se cambió a subtree (ADR-0012, H-03). Resultado: este PR.

**Prompt 3:** La plantilla del PR rellena para cada historia de la Entrega 2 y el ciclo con el revisor (2026-09-14): «Abre el PR con la plantilla entera: qué cambia, estado a fecha con cifras, cómo se verificó por código de salida y qué se vio fallar a propósito, la lista de dependencias comprobadas en npm, hallazgos nuevos y “Lo que este PR NO arregla”. Cuando el revisor adversarial publique su informe, léelo: cada grave se reproduce con una prueba en rojo y se arregla en su propio PR `fix:` antes de fusionar el siguiente; cada menor se aplica si cuesta menos que discutirlo o se anota como deuda.» Resultado: [#4](https://github.com/rene2bcore/RepoGitHubMind/pull/4) (H1), [#5](https://github.com/rene2bcore/RepoGitHubMind/pull/5) (H-07), [#6](https://github.com/rene2bcore/RepoGitHubMind/pull/6) (H2), [#8](https://github.com/rene2bcore/RepoGitHubMind/pull/8) (H-08), [#7](https://github.com/rene2bcore/RepoGitHubMind/pull/7) (H3), [#10](https://github.com/rene2bcore/RepoGitHubMind/pull/10) (producción en el código), [#12](https://github.com/rene2bcore/RepoGitHubMind/pull/12) (H4), [#13](https://github.com/rene2bcore/RepoGitHubMind/pull/13) (H5) y [#14](https://github.com/rene2bcore/RepoGitHubMind/pull/14) (buscador en inicio), todos con CI en verde y el informe del revisor en el PR. *Ajuste humano:* de los menores del revisor se aplicaron los que tocaban comportamiento (el vacío con filtro, las notas sin recortar, el formato de estrellas de la spec) y se dejaron escritos los cosméticos. En H4 el revisor de CI agotó sus 40 turnos con el diff entero y se ejecutó en local en vez de subir el tope; aun así encontró dos graves que la implementación no había visto.

El mismo ciclo, en la Entrega final:

- En S12 a S15 ([#24](https://github.com/rene2bcore/RepoGitHubMind/pull/24) a [#27](https://github.com/rene2bcore/RepoGitHubMind/pull/27)) el revisor corrió en local, con el subagente `adversarial-reviewer`, antes del primer push. Sus graves se arreglaron con prueba antes de abrir cada PR, y el de CI no encontró ninguno más.
- En D1 y D2 ([#28](https://github.com/rene2bcore/RepoGitHubMind/pull/28) y [#32](https://github.com/rene2bcore/RepoGitHubMind/pull/32)) el de CI encontró tres graves: una carrera que encola dos sincronizaciones, un `allOf` del contrato que rechaza la respuesta `null`, y un comentario que calcula mal el cupo de GitHub. **Se fusionaron con los tres abiertos**, y el readme los declara.

*Ajuste humano:* los PR se apilaron (#32 sobre #28, #33 sobre #32) y se fusionaron en orden con el OK explícito del autor, «Adelante, fusiona #28, #32 y #33 en orden». Antes de fusionar #33 el autor congeló las funcionalidades para cerrar la entrega, y #33 quedó en pausa.
