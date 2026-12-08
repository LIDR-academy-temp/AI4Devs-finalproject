# Registro de IA · RepoGitHubMind

> Este registro muestra **el flujo de IA y el criterio humano**, no una colección de prompts sueltos. Cada entrada dice qué se pidió, con qué herramienta y modelo, qué salió, y qué validó, corrigió o descartó una persona. Una entrada sin ajuste humano es sospechosa: o el prompt era trivial o nadie lo revisó.
>
> El `prompts.md` del fork académico (de `LIDR-academy-temp/AI4Devs-finalproject`) tiene otra estructura, por secciones del readme de LIDR y con máximo 3 prompts por sección. Se rellena desde este registro y enlaza aquí para el detalle.

## Herramientas y modelos

| Herramienta                     | Modelo                | Para qué                                                                                   | Desde      |
| ------------------------------- | --------------------- | ------------------------------------------------------------------------------------------ | ---------- |
| Claude Code (app de escritorio) | claude-fable-5-1      | Sesión interactiva: setup, plan, documentación; después implementación y pruebas           | 2026-09-13 |
| `claude -p` en CI               | sonnet, effort medium | Revisor adversarial read-only sobre cada PR (`.github/workflows/revision-adversarial.yml`) | 2026-09-14 |

## Configuración del agente

| Pieza                   | Dónde                                    | Qué hace                                                                          |
| ----------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| Instrucciones           | `CLAUDE.md` (`AGENTS.md` apunta a él)    | Comandos, arquitectura, modelo conceptual, reglas de proceso con su modo de fallo |
| Calibración del revisor | `REVIEW.md`                              | Siete categorías graves, tres menores como máximo, formato del informe            |
| Subagente               | `.claude/agents/adversarial-reviewer.md` | Revisor read-only. El mismo texto en local y en CI                                |
| Skills                  | `.claude/skills/commit`                  | Commit convencional                                                               |
| Hook                    | `.claude/settings.json`                  | Formatea con Prettier cada fichero que Claude edita, cuando hay `node_modules`    |

## Prompts clave

### P-00 · Prompt maestro del producto

- **Fecha:** 2026-09-13
- **Herramienta y modelo:** escrito por el autor, con ayuda de Claude en chat, como especificación para Claude Code
- **Objetivo:** fijar qué es RepoGitHubMind, sus principios, el modelo conceptual Repository/UserRepository, el stack, el alcance exacto de MVP-R1, lo que queda fuera, las fases y la estrategia de dos repositorios.
- **Prompt:** íntegro en [`docs/prompts/00-prompt-maestro.md`](docs/prompts/00-prompt-maestro.md) (96 secciones).
- **Resultado:** es la fuente de la que salen `docs/prd.md`, `docs/architecture.md`, `docs/data-model.md`, `docs/taxonomy.md`, `docs/ai-architecture.md`, `docs/roadmap.md` y los ADR 0006 a 0011.
- **Ajuste humano:** el maestro pide implementar Phase 0 y 1 de inmediato y trabajar sin gates; se subordinó a las obligaciones de LIDR (Entrega 1 solo documentación) y al harness (gates por fase). Los nombres de documentos en mayúsculas del maestro cedieron a los que el verificador exige. La organización `2BCORE` no existe en GitHub, así que el propietario es `rene2bcore`.

### P-01 · Prompt de setup con el Harness-LDIR

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-fable-5-1
- **Objetivo:** auditar el entorno, montar los dos repositorios con el harness, producir la documentación de la Entrega 1 y el plan verificable de la primera historia, sin escribir código.
- **Prompt:** `core-harness/Harness-LDIR/INPUT/PROMPT SETUP.md` (herramienta local, fuera del repositorio), derivado de la guía paso a paso de LIDR y del prompt maestro, con una tabla de tensiones resueltas entre los tres.
- **Resultado:** este repositorio tal como está en el PR de la Entrega 1: harness adaptado al monorepo pnpm, PRD, arquitectura C4, modelo de datos, 5 specs, 12 ADR, backlog con 7 historias y 3 tickets en Jira, trazabilidad, runbooks, y el fork académico con el producto bajo `producto/`.
- **Ajuste humano:** el autor decidió el repositorio público desde el primer commit, Jira con clave `RGM`, la fecha de la Entrega 1 y creó el proyecto de Jira a mano. El agente propuso una carpeta `AI4Devs-finalproject-RLL` y el autor la corrigió al nombre que da `git clone` en la guía. La sincronización por merge de historias se descartó al comprobar que `README.md` pisa a `readme.md` en Windows: se pasó a `git subtree`.

### P-02 · Implementación de H1, cuentas y sesión (RGM-2, RGM-9, RGM-10, RGM-11)

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-fable-5-1
- **Objetivo:** construir H1 entera sobre el harness, capa a capa (datos, backend, frontend), con la spec de `docs/specs/auth` como contrato y la Definition of Done de cada ticket como lista de salida.
- **Prompt:** «Todo es hoy así que continuamos» sobre el plan aprobado de la Entrega 2, con el ticket `RGM-2` en «En curso» y la instrucción de traer el prompt maestro a este registro. El agente trabajó con `docs/backlog/RGM-2-cuentas-y-sesion.md` (criterios CA-1 a CA-9), `docs/specs/auth/spec.md` (17 escenarios) y `CLAUDE.md` como entrada.
- **Resultado:** monorepo pnpm con `apps/web`, `packages/shared`, `packages/db` y `packages/config`; PostgreSQL 16 + pgvector en Docker con las dos bases; esquema Drizzle y migración inicial; cuatro Route Handlers de `auth` con el contrato regenerado; pantallas de registro y acceso; 43 pruebas (18 en web, 25 en packages) y el flujo E2E a escritorio y a 375 px; tres mutaciones nuevas en el catálogo (`ADR-0003`, `ADR-0004`, `ADR-0005`); ADR-0013; hallazgos H-04, H-05 y H-06.
- **Ajuste humano:** se apartó Auth.js para R1 tras comprobar que con solo credenciales obligaba a rodear la librería para cumplir la spec y no revocaba la sesión al salir ([ADR-0013](docs/adr/0013-sesion-propia-en-vez-de-authjs.md)); se aceptó como deuda que `components/ui/` estén a mano (H-04); el puerto de PostgreSQL pasó a 5434 porque 5432 y 5433 estaban ocupados (H-05). El agente dio por hecho que Drizzle exponía el código SQLSTATE en el nivel superior del error y una prueba en rojo lo desmintió (H-06): el arreglo se hizo antes del primer commit, así que no hay `fix:` que lo cuente, y por eso entró en el catálogo de mutaciones. ESLint 10 no era compatible con `eslint-plugin-react` y se fijó la 9.

### P-03 · Implementación de H2, guardar un repositorio por URL (RGM-3)

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-fable-5-1
- **Objetivo:** construir H2 sobre H1: tablas globales y privadas, `GitHubProvider` real y falso, guardar y listar por la API, cola y worker, biblioteca con tarjetas, con `docs/specs/repositories` como contrato.
- **Prompt:** continuación de la misma sesión tras fusionar el PR de H1, con el ticket `RGM-3` en «En curso». Entrada: `docs/backlog/RGM-3-guardar-repositorio-por-url.md`, `docs/specs/repositories/spec.md`, `docs/specs/library/spec.md` (la lista) y `docs/data-model.md`.
- **Resultado:** migración `0001` con cuatro tablas; `packages/github` con 6 pruebas unitarias del proveedor real (fetch grabado: cabeceras, token, 404, 403 y 429 con ventana); `packages/db/src/queue.ts` y `apps/worker` con 6 pruebas de la cola; `POST` y `GET /api/v1/repositories` con 11 pruebas de integración; la biblioteca con el campo de URL y las tarjetas; el E2E guarda, repite y rechaza; mutación `repositorio-unico`; 67 pruebas.
- **Ajuste humano:** se decidió la tabla propia frente a `pg-boss` (ADR-0010, anotado con fecha). La revisión adversarial del PR de H1 encontró un grave real (el rate limit se evadía rotando `x-forwarded-for`, H-07) que se arregló en su propio PR antes de seguir, y el mismo criterio se aplicó a la ruta de guardar: límite por cuenta. Un `ORDER BY ... NULLS LAST DESC` mal compuesto y una prueba que reutilizaba un repositorio ya creado salieron en rojo antes del primer commit.

### P-04 · Implementación de H3, mi biblioteca (RGM-4)

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-fable-5-1
- **Objetivo:** cerrar la vertical de la Entrega 2 sobre H2: detalle, estado, favorito, rating y notas privados, filtros en la URL, README saneado, y la frontera privado/público probada con dos cuentas y en el catálogo de mutaciones.
- **Prompt:** continuación de la sesión tras abrir el PR de H2, con `RGM-4` en «En curso». Entrada: `docs/backlog/RGM-4-mi-biblioteca.md` y `docs/specs/library/spec.md`.
- **Resultado:** `GET /{id}` y `PATCH /{id}/personal` con validación antes de resolver el id; tarjeta con estado y favorito optimistas; filtros y orden en la URL; detalle con métricas, mis datos y README saneado; 10 pruebas de integración con dos cuentas, 2 del README hostil sin navegador, E2E con una segunda cuenta que no ve nada de la primera; mutación `flujo-principal` que muerde en Vitest y en Playwright; 79 pruebas.
- **Ajuste humano:** `react-markdown` y `remark-gfm` se comprobaron en el registro de npm antes de instalarlos. El componente del README se escribió sin JSX para que la prueba unitaria lo renderice con `react-dom/server`: Next exige `jsx: preserve` en el tsconfig de la web y Vitest 4 no lo transforma. Un `notFound()` sin `try/catch` habría convertido un 404 en 500 en la página del detalle; se atrapa `NotFoundError` explícitamente. H-04 (shadcn) se pospuso a la Entrega final a propósito, para no mezclar la migración de la interfaz con la historia.

### P-05 · Implementación de H4, análisis de IA (RGM-5)

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-opus-5, como subagente en un worktree aislado sobre `main` tras el PR #10
- **Objetivo:** que cada repositorio guardado reciba su análisis de IA una vez para todas las cuentas, con proveedor reemplazable, salida validada, categorías del catálogo, coste registrado y la valoración de abandono etiquetada, sin que guardar dependa nunca de la IA.
- **Prompt:** encargo con las decisiones ya tomadas (PA-2: OpenRouter y `google/gemini-2.5-flash-lite`; PA-3: `openai/text-embedding-3-small` de 1536, sin construir), las piezas a seguir (`packages/github`, la cola, las pruebas de integración), la lista de lo que construir por capa, las pruebas sin red, una mutación de producto que muerda, una única comprobación con la clave real y las reglas R-01 a R-15. Entrada: `docs/specs/ai/spec.md`, `docs/backlog/RGM-5-analisis-ia.md`, `docs/ai-architecture.md`, `docs/taxonomy.md`.
- **Resultado:** migración `0002` con taxonomía, tags y `ai_usage`, y el catálogo sembrado en todos los entornos; `packages/ai` con registro, OpenRouter, proveedor falso, validación con un reintento, recorte del README, caché, heurística y mapeo; `ANALYZE_REPOSITORY` real; ruta para reintentar o forzar, filtro por categoría, análisis completo en tarjeta y detalle; E2E con el worker de verdad; mutación `ADR-0009`; 124 pruebas. La llamada real sobre `pgvector/pgvector` validó al primer intento por 0,0007089 USD.
- **Ajuste humano:** las decisiones de proveedor, modelo y embeddings las tomó el autor antes de empezar; el agente no eligió modelo. Lo que decidió el agente y queda a revisión: la heurística manda sobre el riesgo de la IA y se calcula al leer; un error no reintentable deja el trabajo `FAILED` al primer intento; un análisis completado se conserva si el reanálisis falla; la regla de caché se pregunta en la web y en el worker, y por eso la mutación ataca la regla y no uno de los dos sitios; la ruta de reintentar admite `force`. Salió en rojo, y se arregló antes de commitear: el E2E, por un `getByLabel('Categoría')` que también encontraba la lista «Categorías»; el filtro de categoría, que no aparecía tras guardar un repositorio ya analizado porque la lista no se releía del servidor; y la tipificación de las pruebas del proveedor. Las capturas de evidencia llevaban desde la Entrega 2 un aviso de Next provocado por la propia captura (H-09); el agente lo arregló en su rama sin saber que el PR #11 lo había resuelto en `main` mientras trabajaba, y al integrar `main` se quedó con la versión del PR #11. Una relanzada accidental del script de la clave real se mató antes de llegar a ninguna llamada. La revisión adversarial encontró dos graves que el agente no vio: `specs/repositories` seguía prometiendo `PENDING` al guardar, y un `force` con el trabajo ya en curso se perdía en silencio (el agente lo había declarado como límite en vez de arreglarlo); los dos se corrigieron, el segundo reproducido antes en rojo. La de CI agotó sus 40 turnos con el diff entero y se ejecutó en local, sin subir el tope. No se midió el coste sobre 20 repositorios, que PA-2 pedía.

### P-06 · Implementación de H5, búsqueda híbrida en lenguaje natural (RGM-6)

- **Fecha:** 2026-09-14
- **Herramienta y modelo:** Claude Code, claude-opus-5, como subagente en un worktree aislado sobre `main` tras el PR #12
- **Objetivo:** reencontrar lo guardado preguntando con otras palabras, combinando PostgreSQL FTS y pgvector con RRF, en mi biblioteca o en el corpus global sin que nada personal cruce de una cuenta a otra, con filtros en la URL y un «Por qué» por resultado.
- **Prompt:** encargo con las decisiones ya tomadas (PA-3: `openai/text-embedding-3-small` de 1536 por OpenRouter; sin vector DB externa ni Elasticsearch), las piezas a seguir (`packages/ai`, la cola, el servicio de repositorios, las pruebas de integración), la lista de lo que construir por capa (migración, `packages/search`, `GENERATE_EMBEDDING`, `GET /api/v1/search`, pantalla), las pruebas sin red, una mutación sobre la fuga de datos personales en `scope=global`, una única comprobación con la clave real y las reglas R-01 a R-15. Entrada: `docs/specs/search/spec.md`, `docs/backlog/RGM-6-busqueda-hibrida.md`, `docs/ai-architecture.md`, `docs/data-model.md`, `docs/estrategia-de-pruebas.md`, `REVIEW.md`.
- **Resultado:** migraciones `0003` a `0005` (extensión `vector`, `repository_embeddings`, `search_vector` con GIN y relleno de lo existente); proveedor de embeddings de OpenRouter y falso en el registro; `packages/search` con texto semántico y hash, documento léxico, listas léxica y vectorial, RRF y explicación; `GENERATE_EMBEDDING` idempotente; la ruta y la pantalla de búsqueda; dos mutaciones de privacidad vistas morder; 145 pruebas. La llamada real devolvió siete vectores de 1536 dimensiones por 0,00000706 USD y cambió el umbral.
- **Ajuste humano:** modelo, dimensión y el veto a una vector DB externa los decidió el autor antes de empezar. Lo que decidió el agente y queda a revisión: un paquete `packages/search` propio; `search_vector` escrito desde la aplicación y no por triggers ni como columna generada; configuración `simple` y palabras en OR como prefijo; un umbral de similitud por modelo, sin el cual cualquier consulta encontraba todo; el ámbito `library` como `exists` y la cuenta de la sesión en la condición del join que carga los resultados; `status` y `favorite` en `global` como 422; un parámetro de query repetido como 422 también en la biblioteca; el embedding encolado dentro de la transacción del análisis; el trabajo que repite si el texto cambia mientras vectoriza; un proveedor falso de trigramas; «+ Guardar» en los resultados del corpus. Salió en rojo, y se arregló antes de commitear: la unión dinámica de Drizzle no tipaba (se reescribió el ámbito como `exists`); cuatro pruebas de H4 contaban todos los trabajos y todo `ai_usage`, y el embedding nuevo las rompía; dos errores de lint en la pantalla (JSX dentro de un try y una constante sin usar); el E2E en móvil, que destapó que el detalle de un repositorio desbordaba en horizontal desde H3 (H-10), y cuya primera aserción, contra `innerWidth`, pasaba con el defecto puesto. Un umbral de 0,25 escogido a priori habría dejado a «Zeta» encontrar `antirez/kilo` (0,297): la llamada real lo subió a 0,32, con una muestra de doce parejas que no es una calibración. Dos comandos con acentos graves en un heredoc de Bash fallaron sin escribir nada y se rehicieron con el editor. Queda abierto y declarado: el buscador es protagonista en `/search` pero al entrar se llega a la biblioteca, como exige `specs/auth`; el escenario «Consulta en lenguaje natural» no tiene prueba; las notas propias no se buscan; cambiar de modelo no revectoriza hasta el siguiente análisis. La revisión adversarial de CI encontró un grave que el agente no vio: las pantallas `/search` y `/library` se quedaban con el primero de un parámetro repetido que la API ya rechazaba, contra la regla que el propio agente acababa de escribir en la spec (H-11); y un menor, el trabajo de embeddings que tras tres vueltas terminaba con un vector viejo. Los dos se reprodujeron en rojo antes de arreglarlos.

### P-07 · Cadena de suministro en CI (S13, Entrega final)

- **Fecha:** 2026-12-01
- **Herramienta y modelo:** Claude Code (app de escritorio), claude-opus-5-5. Trabajó en un worktree aislado sobre `main` (`f5e83a3`) mientras otra sesión trabajaba RGM-14 en el checkout principal.
- **Objetivo:** que CI vigile la cadena de suministro y no solo el código:
  - acciones fijadas por SHA;
  - imágenes de producción escaneadas con un umbral;
  - secretos buscados en cada PR;
  - un despliegue manual que no se pueda lanzar sin aprobación.
- **Prompt:** el encargo llegó desde otra sesión de Claude Code, la que lleva el curso, en nombre del autor. Pedía aplicar S12 a S15 al repositorio para la Entrega final, por orden de prioridad. Este es el bloque 1, S13:
  - acciones por SHA con Dependabot;
  - Trivy en el job `imagenes`, que falla con CRITICAL, deja HIGH en el informe y lleva sus excepciones con motivo y fecha;
  - la prueba de que muerde con una imagen base vieja;
  - gitleaks sobre el diff del PR;
  - si cabía, un `workflow_dispatch` con environment protegido que llame a `deploy/desplegar.sh` por SSH.

  Con estas restricciones: no tocar `deploy/`, `docker-compose.prod.yml` ni `docs/deployment-hostinger.md` mientras RGM-14 no esté en `main`; ningún secreto; ni merge ni despliegue sin el autor.

- **Resultado:**
  - Las 18 acciones van por SHA, y el verificador lo exige.
  - Dependabot con `cooldown` de siete días y las versiones mayores fuera del grupo (H-12).
  - `minimumReleaseAge` de siete días en pnpm.
  - Las dependencias con avisos altos y críticos, subidas (H-13).
  - La imagen del worker solo con dependencias de producción (H-14).
  - `scripts/escanear-imagenes.sh` con Trivy 0.76.2 por digest, un canario sobre Alpine 3.10 y `.trivyignore.yaml` con una excepción (`zlib1g`, `will_not_fix`).
  - `scripts/buscar-secretos.sh` con gitleaks 8.30.1 por digest y la configuración de la base del PR.
  - `.github/workflows/desplegar.yml`, inerte hasta que exista el environment `produccion`.
  - Cuatro comprobaciones nuevas en el verificador y once mutaciones vistas morder.
  - La web construida con `node:18.0.0-slim` de base da 15 CRITICAL y sale con 1.
- **Revisión adversarial**, en local y antes del primer push, con el subagente `adversarial-reviewer` lanzado por su tipo:
  - Dos graves. Nada probaba que gitleaks usara la configuración de la base, y un PR podía dejarse pasar con `gitleaks:allow` o con un `.gitleaksignore` (H-15). Los dos últimos se reprodujeron en rojo antes de arreglarlos.
  - Al arreglarlos salió un tercero que la revisión no vio: gitleaks sale con 0 y «no leaks found» cuando git falla dentro del contenedor.
  - Tres menores, los tres arreglados:
    - el despliegue no comprobaba que el environment pidiera aprobación, y GitHub lo crea sin protección si no existe;
    - la excepción de Trivy valía para cualquier paquete con ese CVE;
    - la fecha de la excepción de `cross-spawn` no la vigilaba nadie.
  - Y uno propio: la clave falsa escrita entera en `probar-secretos.sh` la marcaban las reglas por defecto, y este mismo PR habría salido en rojo en su escaneo. Por eso los commits se rehicieron antes del primer push, sobre una rama nueva.
- **Ajuste humano:** pendiente de la revisión del autor. Lo que decidió el agente y queda a revisión:
  - Trivy y gitleaks como contenedores por digest y no como acciones de GitHub. El ecosistema de Trivy, `trivy-action` incluida, estuvo comprometido en marzo de 2026 ([GHSA-69fq-xp46-6x23](https://github.com/advisories/GHSA-69fq-xp46-6x23)), y un digest no se mueve. A cambio, Dependabot no ve las imágenes de `docker run`.
  - Trivy 0.76.2 en vez de la 0.77.0, que salió el mismo día.
  - `cross-spawn` 7.1.x como única excepción a los siete días: es la única versión sin el crítico, y la publica el mismo mantenedor.
  - `vite` declarado en la raíz: pnpm no lo subía con un `override` porque vitest lo pide como peer.
  - `tsx` como dependencia de producción del worker y de `@rgm/db`, que es lo que es.
  - Los dos primeros intentos de subir las dependencias trajeron versiones de dos días. Se rehicieron con `minimumReleaseAge`.

  No hay ticket `RGM-n`: el MCP de Atlassian estaba sin autenticar.

### P-08 · Observabilidad y auditoría de seguridad (S14, Entrega final)

- **Fecha:** 2026-12-01
- **Herramienta y modelo:** Claude Code (app de escritorio), claude-opus-5-5, en el mismo worktree, sobre la rama del bloque 1. La auditoría la hizo un subagente de solo lectura que seguía las instrucciones de `security-auditor`: el tipo nuevo no estaba registrado todavía en la sesión que lo creó. La comprobación de los planes gratuitos de los monitores la hizo un subagente de lectura web.
- **Objetivo:** cuatro cosas.
  - Decir qué se promete y cómo se mide, con SLI, SLO, presupuesto de errores y avisos por síntoma.
  - Medir la disponibilidad desde fuera.
  - Tener trazas sin sacar nada de los usuarios.
  - Pasar el repositorio entero por una auditoría de seguridad y arreglar lo que saliera, cada arreglo con su prueba.
- **Prompt:** el bloque 2 del mismo encargo que P-07. Pedía:
  - `docs/slo/`, con SLI y SLO de la web y de la búsqueda, presupuesto de errores y alertas de burn rate por síntoma;
  - un monitor externo de uptime que mida a la vez el SLI;
  - OpenTelemetry mínimo en la web y en el worker, solo con endpoint, y el collector en un perfil del compose de desarrollo;
  - el subagente `security-auditor` y una skill, pasados por todo el repositorio, con especial atención a cabeceras, cookies, rate limiting, SSRF y `AI_API_KEY`;
  - y que cada arreglo dejara su prueba (R-08).
- **Resultado:**
  - `docs/slo/`: disponibilidad al 99,5 % medida en `/api/health/ready` desde fuera, y latencia p95 de la búsqueda por debajo de 800 ms medida con los spans. Lleva el presupuesto de errores, la tabla de burn rate en dos ventanas y cómo se traduce a un monitor gratuito.
  - `monitor-uptime.md`: UptimeRobot, monitor por palabra clave sobre `"database":"ok"`. Los Health Checks de Cloudflare no están en el plan Free, y está comprobado en su página.
  - `@rgm/shared/trazas`: el saneado va por lista blanca y se probó con un span real. A mano, con el collector, ninguna consulta llegó a su log.
  - La auditoría encontró hallazgos en 6 de los 9 controles. Se arreglaron H-17 a H-26, cada uno visto en rojo con su prueba y con su mutación. H-27 queda como deuda aceptada.
  - CSP con nonce comprobada en la imagen de producción con un navegador: alta, guardar, detalle con imágenes externas, y ninguna violación.
  - 177 pruebas, 14 mutaciones nuevas y 2 comprobaciones nuevas en el verificador.
- **Ajuste humano:** pendiente de la revisión del autor. Lo que decidió el agente y queda a revisión:
  - 422 y no 413 ni 415 para el cuerpo grande y el tipo equivocado, para no abrir respuestas nuevas en el contrato.
  - SHA-256 sin clave para el token, y la migración `0006`, que cierra todas las sesiones.
  - `img-src https:` por las imágenes de los README, aceptando que su servidor ve la IP.
  - HSTS sin `includeSubDomains`.
  - El collector va solo en desarrollo, como pedía el encargo, así que el SLI de latencia queda definido pero sin medir en producción.
  - H-27, el bloqueo de una cuenta ajena, queda como deuda, porque arreglarlo reabre H-07.

  Salieron en rojo, y se arreglaron antes de commitear:
  - La primera copia del span arrastraba los internos del SDK. Ahora se construye campo a campo.
  - Con `@opentelemetry/api` en el worker, pnpm le daba otra copia de drizzle-orm, y 62 errores de tipos. Ahora lo toma de `@rgm/shared/otel`.
  - `register()` con `readEnv()` entero tumbaba el arranque si faltaba una variable. Ahora valida solo la suya.
  - `envSchema.check()` no se aplicaba, porque en Zod 4 devuelve un esquema nuevo.
  - Un `! grep` del workflow no habría cortado el paso con `bash -e`.
  - La versión de la línea 3.x de OpenTelemetry no casaba con la 2.x.

  La revisión adversarial local del bloque, con el subagente `adversarial-reviewer` lanzado por su tipo, encontró:
  - Un grave: el docblock de las trazas prometía lista blanca y dejaba pasar todo `rgm.*` (H-28).
  - Tres menores:
    - una IPv6 mal formada daba 500 en el acceso;
    - el span del worker no se cerraba si `failJob` fallaba;
    - `next.span_name` no pasaba por el recorte de query.

  Los cuatro se arreglaron con su prueba antes del primer push. Los propios escáneres del bloque 1 encontraron además un falso secreto escrito entero en una prueba nueva, y se fusionó en su commit antes de subir.

### P-09 · Sistema de diseño y su testing (S12, Entrega final)

- **Fecha:** 2026-12-01
- **Herramienta y modelo:** Claude Code (app de escritorio), claude-opus-5-5, en el mismo worktree, sobre la rama del bloque 2.
- **Objetivo:**
  - Que el aspecto salga de tokens centralizados, con modo oscuro.
  - Que la accesibilidad de las pantallas clave se compruebe sola.
  - Que un cambio visual no buscado se vea en CI, sin servicios externos.
- **Prompt:** el bloque 3 del encargo de P-07. Pedía cuatro cosas:
  - tokens con modo oscuro, si los colores, espacios y tipografía no salían ya de ellos;
  - `@axe-core/playwright` en login, inicio con el buscador, biblioteca, detalle y búsqueda, con cero violaciones `serious` o `critical`;
  - regresión visual con `toHaveScreenshot` en esas pantallas, en claro y en oscuro, a 375 px y en escritorio, con snapshots de Playwright y no Chromatic;
  - revisar cada captura a mano, con exigencia de píxel, antes de fijarla como línea base.
- **Resultado:**
  - Los colores ya salían de tokens. Quedaban fuera un `text-white` y los dos literales de `themeColor`. Se añaden `danger-fg`, `--font-sans` y `--font-mono`, y una comprobación del verificador que impide colores fuera de los tokens.
  - La primera ejecución de axe encontró violaciones graves en las cuatro pantallas (H-29): el acento a 3,67:1 en oscuro, los chips a 4,48 y 4,26, y el `<pre>` del README sin foco. Se arreglaron con dos valores de token y un `tabIndex`. Ahora no hay ninguna grave, en claro ni en oscuro, a escritorio ni a móvil.
  - La regresión visual hace 16 capturas: 4 pantallas, claro y oscuro, 375 y 1280. Tapa el email, las fechas relativas y las fechas de hoy. Una segunda pasada, con otra cuenta, coincide píxel a píxel con la primera.
  - Las líneas base son las de Linux en CI, y se fijan descargando el artefacto del job. Las capturas locales de Windows sirvieron para la revisión.
  - `docs/sistema-de-diseno.md` documenta los tokens con su contraste medido, las reglas y el procedimiento de las líneas base.
  - 4 mutaciones nuevas, también la de Playwright con el contraste original.
- **Ajuste humano:** pendiente de la revisión del autor. Lo que decidió el agente y queda a revisión:
  - El acento más oscuro en claro (`#1d4ed8`) y más claro en oscuro (`#60a5fa`), con texto oscuro sobre los botones en oscuro.
  - Líneas base solo de Linux: en Windows la prueba se salta.
  - Inicio y biblioteca son la misma pantalla (`/library`, con el buscador arriba desde RGM-6 · CA-4), así que son 4 pantallas y no 5.
  - La barra fija de móvil sale a media altura en las capturas de página entera, y se dejó así porque es determinista. Se corrigió el 2026-12-02 al revisar las capturas de CI antes de fijarlas: tapaba contenido, y una línea base con un defecto lo protege. Durante la captura, la barra va al final del documento.

  Salieron en rojo, y se arreglaron antes de commitear:
  - `test.skip` con `testInfo` en el callback, que Playwright no pasa.
  - Las fechas de hoy sin tapar, que se vieron al revisar la primera tanda de capturas.
  - Las cuentas que crean las pruebas de pantalla compartían el límite de altas con el flujo principal, que recibía un 429. Ahora cada una llega desde su propia dirección.

  La revisión adversarial local del bloque encontró dos graves y tres menores:
  - axe y las capturas no comprobaban que la pantalla fuera la que decían. Ahora cada una se reconoce cargada, con sus datos. Al exigirlo salió un `<h1>` doble en el detalle.
  - La comprobación de tokens no miraba el CSS ni los colores con nombre, eximía cualquier línea del layout con `color:`, y su limpieza de comentarios se comía `href="//x"`.
  - Los menores: el contraste de `danger-fg`, que faltaba en la tabla; la máscara de una fecha relativa, que habría cambiado de ancho con el tiempo; y la trazabilidad de una regresión visual sin líneas base.

  Los cinco se arreglaron con su prueba o su mutación.

### P-10 · Sin Jira (Entrega final)

- **Fecha:** 2026-12-02
- **Herramienta y modelo:** Claude Code (app de escritorio), claude-opus-5-5, en el worktree de la Entrega final.
- **Objetivo:** que el proceso escrito no pida un tablero que ya no se usa.
- **Prompt:** «quita lo de jira», del autor, después de decidir que las ramas y los PR van sin ticket.
- **Resultado:**
  - R-15 queda retirada en `CLAUDE.md`, con su número, para que no se reutilice.
  - Fuera la skill `/priority-ticket` y el MCP de Atlassian (`.mcp.json`).
  - Las ramas pasan a `feat/<slug>`. El PR enlaza la historia de `docs/backlog/` que cierra, si cierra una.
  - `RGM-n` sigue como identificador de las historias en `docs/backlog/`, y la columna «Jira» de las tablas pasa a «Clave».
  - Las descripciones de los PR #24 y #25 ya no piden crear el ticket.
- **Ajuste humano:** la decisión es del autor. Las entradas anteriores de este registro que hablan de Jira se dejan como estaban: cuentan lo que pasó.

### P-11 · Evaluación de la búsqueda y la IA sin inventar (S15, Entrega final)

- **Fecha:** 2026-12-01 y 2026-12-02
- **Herramienta y modelo:** Claude Code (app de escritorio), claude-opus-5-5, en el mismo worktree, sobre la rama del bloque 3.
- **Objetivo:** aplicar al producto el laboratorio de RAG de S15. El sistema ya recupera con búsqueda híbrida y genera con un modelo. Faltaba medir la recuperación con evals, que el modelo no completara con lo que sabe de su entrenamiento, y que lo que se registra de cada llamada no guardara el README ni la salida del modelo.
- **Prompt:** el bloque 4 del encargo de P-07, «S15 eval recall@k, prompt anti-invención». Al cerrarlo, el autor pidió dejar S15 sin pendientes y revisar la transcripción de la sesión. De la transcripción salen tres ideas que el producto ya cumplía y una que no:
  - cumplía: revectorizar al cambiar de modelo de embeddings (`model` y `source_hash` en `repository_embeddings`);
  - cumplía: temperatura baja para responder pegado al contexto (0,2 en el análisis);
  - cumplía: no enseñar tokens al usuario (`ai_usage` no sale por la API);
  - no cumplía: que un modelo sin contexto suficiente contesta desde su entrenamiento. El prompt decía «no inventes», pero no que lo que el modelo sepa del repositorio tampoco vale.
- **Resultado:**
  - Evaluación de recall@k: 16 consultas y 24 repositorios, por la API y el worker de verdad, con las variantes de la fusión sobre las mismas listas. La híbrida da recall@10 de 1, frente a 0,9375 solo texto y 0,75 solo vectores. Las `k` de 10 a 100 dan lo mismo; el doble de peso al texto sube recall@3 y recall@5, pero frente a un canal semántico de trigramas, no de un modelo. `docs/ai-architecture.md` lo cuenta así: la fusión queda justificada; `k = 60` no, y los pesos 1:1 se mantienen con ese dato en contra hasta medir con el modelo real.
  - La regla del prompt: solo la metadata y el README del mensaje, aunque el modelo conozca el repositorio; lo que no consta, vacío y con menos confianza.
  - `ai_usage` no guarda el README, ni la salida del modelo, ni el prompt: comprobado con una salida del modelo y un README marcados, y con las columnas de la tabla fijadas en la prueba. Los mensajes de error de Zod no copian valores. El único texto del modelo que guarda son las categorías que el catálogo no conoce, a propósito y solo cuando la llamada sale bien.
  - H-30: el worker guardaba en `last_error` y escribía en el log los parámetros de una consulta fallida. `paraElLog` pasa a `packages/shared` y la usan la web y el worker, y el verificador impide un error crudo en el log del worker.
  - `pnpm audit` en CI reintenta un 5xx, un 429 o un error de conexión, y nunca un aviso (`scripts/auditar-dependencias.mjs`, probado con 9 salidas escritas con los mensajes de pnpm 10.34).
  - 6 mutaciones nuevas y la de H-22 movida a su fichero nuevo; todas vistas morder.
- **Ajuste humano:** pendiente de la revisión del autor. Lo que decidió el agente y queda a revisión:
  - La evaluación usa el proveedor de embeddings falso, porque CI no tiene clave de IA a propósito. Mide la fusión y la parte léxica, no el modelo.
  - La regla del prompt se comprueba viajando en el prompt, no en lo que el modelo responde: eso exige el modelo real.
  - Los umbrales, recall@5 ≥ 0,9 y recall@10 ≥ 0,95, por debajo de la variación medida entre ejecuciones.

  La revisión adversarial local del bloque encontró dos graves y tres menores:
  - La prueba y esta entrada decían que `ai_usage` no guarda contenido, y guarda las categorías que el catálogo no conoce, que escribe el modelo. Era una decisión documentada en `docs/ai-architecture.md`; lo que mentía era la afirmación, que ahora dice lo que se comprueba.
  - La documentación decía que la prueba comprueba que la variante de producción da lo mismo que la ruta, y solo comparaba recall@10, que vale 1 en casi todas. Ahora compara el orden consulta a consulta, y la fusión con pesos desempata como producción. Con eso apareció que el doble de peso al texto sale mejor en recall@3 y recall@5.
  - Los menores: el umbral de recall@5 no queda por encima de solo texto, como decía el comentario; el log del worker de H-30 no tenía quien lo vigilara; y «la forma de pnpm 10» de la prueba de la auditoría no se podía comprobar, y ahora cita de dónde sale cada mensaje.

  Los cinco se arreglaron, con su prueba, su comprobación o su texto.

## Workflows

| Workflow               | Cuándo                                  | Qué hace                                                                                      |
| ---------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Plan antes de código   | Cada historia                           | El agente propone spec, pruebas y ficheros a tocar; una persona aprueba antes de implementar  |
| `/commit`              | Al cerrar cada petición                 | Commit convencional desde el diff staged, sin `--no-verify`                                   |
| Revisión adversarial   | En cada push de una rama con PR abierto | Claude lee el diff contra la spec y publica graves y menores. No bloquea                      |
| Catálogo de mutaciones | En cada push                            | Reintroduce defectos ya arreglados y exige que la comprobación que los cubre se ponga en rojo |
| Subtree al fork        | En cada entrega                         | `git subtree pull --prefix=producto producto main` en la rama de entrega del fork             |

## Reglas que el agente sigue y cómo se comprueban

| Regla                                                | Dónde vive       | Quién la ejecuta                   |
| ---------------------------------------------------- | ---------------- | ---------------------------------- |
| Rama por unidad de trabajo, nunca en `main`          | `CLAUDE.md` R-01 | `.githooks/pre-commit`             |
| Commit convencional                                  | `CLAUDE.md` R-02 | `.githooks/commit-msg`             |
| Todo `fix:` deja prueba                              | `CLAUDE.md` R-08 | `scripts/fix-con-prueba.mjs` en CI |
| Contrato al día                                      | `CLAUDE.md` R-05 | `pnpm openapi:check` en CI         |
| Documentación contrastada                            | `CLAUDE.md` R-13 | `scripts/verificar-docs.mjs` en CI |
| Una comprobación cuenta cuando se la ha visto fallar | `CLAUDE.md` R-14 | `scripts/mutaciones.mjs` en CI     |

## Ajustes humanos transversales

- Ninguna dependencia se instala sin comprobarla en el registro de npm: hay paquetes maliciosos que ciertos modelos sugieren de forma recurrente.
- El revisor reporta contra la spec, no contra el gusto. Sus menores de estilo se ignoran según `REVIEW.md`, y se anota cuántos se descartan.
- Lo que la IA no puede saber del negocio está escrito en `.github/calibracion-revision.md`: una fuga de datos personales de otra cuenta va antes que una caída.

## Anexo · El prompt maestro del sistema, íntegro

> Es el prompt P-00, tal como lo recibió Claude Code, para que este registro se lea sin salir de él. La copia canónica, que es la que enlazan los documentos, sigue en [`docs/prompts/00-prompt-maestro.md`](docs/prompts/00-prompt-maestro.md); si las dos difieren, manda esa. Los encabezados van dos niveles por debajo para no mezclarse con los de este registro.

### REPogitHubMind — MASTER DEVELOPMENT PROMPT

Actúa como **Principal Software Architect, Staff Full-Stack Engineer, Product Engineer, UX Architect y DevSecOps Engineer**.

Tu misión es diseñar e implementar un producto real llamado:

### RepoGitHubMind

**Autor / Copyright:** 2BCORE  
**Licencia inicial:** Apache License 2.0  
**Tipo:** Open Source  
**Producto:** Web PWA multiusuario para descubrir, almacenar, clasificar, analizar y recuperar repositorios públicos de GitHub mediante búsqueda tradicional, búsqueda semántica e inteligencia artificial.

No construyas solamente un prototipo académico.

Diseña RepoGitHubMind como un producto mantenible, extensible y desplegable que pueda evolucionar posteriormente a miles de usuarios y cientos de miles de repositorios.

Sin embargo, aplica estrictamente:

> Time to Market > sobrearquitectura.

El primer objetivo es liberar rápidamente **MVP-R1**.

No implementes funcionalidades de R2, R3 o posteriores dentro del MVP salvo las abstracciones estrictamente necesarias para no bloquear la evolución futura.

---

### 1. CONTEXTO DEL PROYECTO

El problema original es el siguiente:

Frecuentemente encontramos repositorios interesantes de GitHub navegando por:

- WhatsApp
- X
- Reddit
- Hacker News
- artículos
- blogs
- GitHub
- videos
- conversaciones
- ChatGPT
- Claude
- recomendaciones de otras personas

Actualmente muchas URLs terminan almacenadas de manera informal en chats de WhatsApp u otras herramientas.

Después resulta difícil recordar:

- qué repositorio era;
- para qué servía;
- si ya lo revisé;
- si lo instalé;
- qué licencia tenía;
- si continúa activo;
- cuándo fue actualizado;
- qué alternativas existen;
- qué repositorios parecidos tengo;
- qué repositorios similares conocen otros usuarios;
- cuál es mejor para un problema específico.

RepoGitHubMind debe solucionar ese problema.

No debe comportarse como un simple bookmark manager.

Debe convertirse progresivamente en:

> **una biblioteca inteligente y buscable de software open source basada principalmente en repositorios GitHub.**

---

### 2. PRINCIPIOS DEL PRODUCTO

Diseña usando estos principios:

1. Simple primero.
2. Mobile First.
3. PWA real.
4. Multiusuario desde MVP.
5. Las bibliotecas personales son privadas.
6. Los repositorios GitHub son entidades públicas/globales.
7. No duplicar análisis del mismo repositorio innecesariamente.
8. AI debe ser reemplazable.
9. Costos mínimos.
10. PostgreSQL debe resolver la mayor cantidad posible de necesidades.
11. No introducir microservicios prematuramente.
12. No introducir Elasticsearch/OpenSearch en MVP.
13. No introducir una Vector DB separada.
14. No utilizar IA local.
15. No clonar repositorios completos durante MVP.
16. La experiencia principal debe funcionar perfectamente desde:
    - navegador desktop;
    - iPhone;
    - Android;
    - PWA instalada.

---

### 3. MODELO CONCEPTUAL FUNDAMENTAL

Debes separar explícitamente:

#### Repository

Entidad GLOBAL.

Representa el repositorio público GitHub.

Ejemplo:

```text
github.com/pgvector/pgvector
```

Debe existir solamente una vez en la base global aunque 10,000 usuarios lo guarden.

Contendrá información pública como:

- owner
- name
- fullName
- GitHub repository ID
- URL
- description
- homepage
- topics
- primary language
- languages
- stars
- forks
- watchers cuando sea útil
- open issues
- license
- default branch
- archived
- fork
- createdAt GitHub
- updatedAt GitHub
- pushedAt GitHub
- latest release
- latest release date
- README
- AI summary
- AI classification
- installation summary
- maturity information
- activity information
- repository vectors/embeddings
- analysis timestamps

---

#### UserRepository

Entidad PRIVADA perteneciente al usuario.

Representa que determinado usuario guardó determinado repositorio.

Ejemplo:

```text
René
     ↓
UserRepository
     ↓
pgvector/pgvector
```

Debe contener información personal como:

- status
- rating
- favorite
- notes
- personalTags
- collections
- dateSaved
- dateReviewed
- source
- sourceText opcional
- custom title opcional

Los datos personales:

```text
notes
status
rating
collections
personalTags
```

NUNCA deberán ser visibles a otros usuarios.

---

### 4. PRIVACIDAD + INTELIGENCIA COLECTIVA

Un usuario puede ver repositorios que otros usuarios hayan guardado, porque los repositorios son públicos.

Sin embargo:

NO deberá poder ver:

- quién lo guardó;
- las notas de otra persona;
- su estado;
- sus colecciones;
- sus tags privados;
- sus valoraciones privadas.

Podemos mostrar agregados anónimos como:

```text
Guardado por 132 usuarios
```

si posteriormente resulta útil.

La inteligencia colectiva deberá funcionar a nivel:

```text
Repository
```

NO:

```text
UserRepository
```

Esto permitirá reutilizar análisis y reducir costos de IA.

---

### 5. CASO PRINCIPAL

El usuario encuentra:

```text
https://github.com/pgvector/pgvector
```

Lo pega en RepoGitHubMind.

El sistema:

1. valida que sea GitHub;
2. normaliza URL;
3. identifica `owner/repository`;
4. verifica si Repository ya existe;
5. obtiene metadata GitHub;
6. obtiene README;
7. obtiene licencia;
8. obtiene topics;
9. obtiene lenguajes;
10. obtiene información de releases;
11. almacena datos;
12. ejecuta análisis IA solamente si corresponde;
13. clasifica el proyecto;
14. genera resumen;
15. genera embeddings;
16. relaciona repositorio al usuario;
17. calcula similares;
18. muestra inmediatamente el resultado.

---

### 6. IMPORTACIÓN MASIVA

MVP deberá soportar:

##### A. URL individual

Campo:

```text
Paste GitHub URL
```

Ejemplo:

```text
https://github.com/langchain-ai/langgraph
```

---

##### B. Texto plano pegado

El usuario podrá pegar textos largos provenientes de:

- WhatsApp
- notas
- chats
- documentos
- exports

El sistema detectará automáticamente cualquier URL:

```regex
github.com/{owner}/{repo}
```

Debe:

1. extraer URLs;
2. eliminar duplicados;
3. normalizar URLs;
4. ignorar URLs no válidas;
5. mostrar preview antes de importar.

Ejemplo:

```text
Encontramos 137 repositorios

Nuevos: 108
Ya guardados: 21
Inválidos: 8
```

---

##### C. Archivo `.txt`

Debe permitirse:

```text
Upload .txt
```

Especialmente diseñado para exports de WhatsApp.

No almacenar el archivo original permanentemente salvo que exista una razón técnica explícita.

Procesarlo.

Extraer URLs GitHub.

Descartar el contenido restante cuando termine el procesamiento.

---

### 7. NO INTEGRAR WHATSAPP DIRECTAMENTE EN MVP

No crear integración API con WhatsApp.

No pedir acceso a WhatsApp.

No intentar leer conversaciones.

MVP solamente requiere:

```text
Paste Text
Upload TXT
Paste GitHub URL
```

Posteriormente se podrá evaluar Share Target, extensiones o integraciones adicionales.

---

### 8. PWA

RepoGitHubMind deberá ser una Progressive Web App.

Debe funcionar correctamente en:

- iOS Safari
- Android Chrome
- Desktop Chrome
- Edge
- Safari desktop

Debe tener:

```text
manifest.json
icons
installability
responsive interface
service worker
offline shell
cache
offline repository viewing
pending action queue
```

NO utilizar IA local.

Cuando no exista conexión:

permitir:

- abrir repositorios previamente cacheados;
- consultar información previamente descargada;
- cambiar estado;
- agregar notas;
- marcar favorito;
- cambiar rating.

Las operaciones deberán guardarse localmente y sincronizarse cuando regrese Internet.

La IA requiere conexión.

---

### 9. STACK TECNOLÓGICO

Utiliza preferentemente:

#### Frontend

```text
Next.js
React
TypeScript
Tailwind CSS
shadcn/ui
Lucide Icons
```

Utilizar App Router.

---

#### Backend

Inicialmente:

```text
Next.js Server Actions
Next.js Route Handlers
```

No crear backend independiente salvo necesidad real.

---

#### Database

```text
PostgreSQL
pgvector
```

ORM recomendado:

```text
Drizzle ORM
```

Si existe una razón técnica claramente superior para Prisma, documentarla antes de cambiar.

Default:

```text
Drizzle
```

---

#### Authentication

Implementar autenticación multiusuario mediante una solución open source/madura compatible con Next.js.

Preferentemente:

```text
Auth.js
```

Debe soportar inicialmente:

```text
email/password
```

y preparar la arquitectura para agregar:

```text
GitHub OAuth
Google
```

posteriormente.

No depender de GitHub para tener cuenta en RepoGitHubMind.

---

### 10. GITHUB

MVP solamente soportará:

> PUBLIC GitHub repositories.

No analizar repositorios privados.

No solicitar acceso a repositorios privados.

Utilizar:

```text
GitHub REST API
```

con una abstracción:

```text
GitHubProvider
```

La API debe obtener como mínimo:

```text
repository
topics
languages
license
README
releases
```

Mantener API versioning y headers recomendados por GitHub.

Cuando sea posible utilizar requests autenticadas del backend para ampliar rate limits.

Nunca exponer tokens GitHub al cliente.

---

### 11. GITHUB AUTH NO ES OBLIGATORIO PARA MVP

No hacer obligatorio enlazar una cuenta GitHub.

RepoGitHubMind debe funcionar solamente con su propia cuenta.

Posteriormente GitHub OAuth puede agregar:

- import stars;
- navegación personalizada;
- perfiles GitHub.

Pero NO forma parte del alcance obligatorio MVP-R1.

---

### 12. DATOS VISIBLES DE CADA REPOSITORIO

El card de cada repositorio debe ser compacto.

Debe mostrar aproximadamente:

```text
┌─────────────────────────────────────────┐
│ pgvector / pgvector                     │
│                                         │
│ ⭐ 19.4k     MIT     PostgreSQL          │
│                                         │
│ Vector similarity search for Postgres   │
│                                         │
│ AI · Database · Vector Search           │
│                                         │
│ Updated: 2 days ago                     │
│                                         │
│ ★ Favorite                REVIEWED      │
└─────────────────────────────────────────┘
```

Prioridad visual:

1. nombre;
2. descripción/resumen;
3. estrellas;
4. licencia;
5. lenguaje;
6. categorías;
7. última actualización;
8. estado personal.

La licencia debe aparecer siempre junto con las métricas principales cuando GitHub pueda identificarla.

Ejemplo:

```text
⭐ 24.3k • MIT • TypeScript
```

---

### 13. DIFERENCIAR FECHAS

Guardar por separado:

```text
githubCreatedAt
githubUpdatedAt
githubPushedAt
latestReleaseAt
metadataRefreshedAt
aiAnalyzedAt
```

En UI mostrar principalmente:

```text
Última actividad
```

basada prioritariamente en `pushedAt`.

Opcionalmente tooltip:

```text
Código: 10 Sep 2026
Metadata: 11 Sep 2026
Release: 7 Sep 2026
```

---

### 14. ESTADOS PERSONALES

Usar:

```text
NEW
TO_REVIEW
REVIEWED
TESTING
INSTALLED
USING
FAVORITE
REJECTED
ARCHIVED
```

Un favorito puede adicionalmente representarse con:

```text
favorite boolean
```

para evitar acoplarlo exclusivamente al status.

---

### 15. TAXONOMÍA

Usar:

> Controlled hierarchical taxonomy + AI recommendations.

NO permitir que la IA cree indiscriminadamente categorías raíz.

Ejemplo:

```text
Artificial Intelligence
├── Agents
│   ├── Agent Frameworks
│   ├── Multi-Agent
│   ├── Agent Orchestration
│   ├── Agent Memory
│   └── Agent Tools
│
├── LLM
│   ├── Inference
│   ├── RAG
│   ├── Embeddings
│   └── Evaluation
│
Media
├── Image
│   ├── Generation
│   ├── Editing
│   └── Computer Vision
│
├── Audio
│   ├── Voice
│   ├── Speech-to-Text
│   ├── Text-to-Speech
│   └── Audio Editing
│
Developer Tools
├── IDE
├── CLI
├── Testing
├── Documentation
├── Code Analysis
└── DevOps
```

Debe ser modificable por administradores.

La IA podrá sugerir:

```text
categorySuggestion
subcategorySuggestion
tags
```

pero las categorías oficiales se deberán mapear al catálogo existente.

---

### 16. TAGS

Separar:

```text
controlled categories
```

de:

```text
AI tags
user tags
GitHub topics
```

Los GitHub topics no deben convertirse automáticamente en categorías.

---

### 17. ANÁLISIS AI

El análisis MVP debe ser ECONÓMICO.

No enviar todo el repositorio.

No clonar código.

Contexto principal:

```text
GitHub metadata
README
topics
languages
license
release metadata
```

Generar salida estructurada JSON.

Ejemplo:

```json
{
  "summary": "",
  "purpose": "",
  "mainUseCases": [],
  "categories": [],
  "tags": [],
  "installationSummary": "",
  "deploymentType": [],
  "frameworks": [],
  "maturity": "",
  "advantages": [],
  "limitations": [],
  "targetUsers": [],
  "activityAssessment": "",
  "abandonmentRisk": "",
  "aiConfidence": 0
}
```

Mantener resultados muy resumidos.

Ejemplo summary:

máximo aproximadamente 200 caracteres.

Advantages:

máximo 3.

Limitations:

máximo 3.

Use cases:

máximo 5.

---

### 18. AI PROVIDER ABSTRACTION

No acoplar RepoGitHubMind a Claude/OpenAI.

Crear:

```typescript
interface AIProvider {
  analyzeRepository(input): Promise<RepositoryAnalysis>
  createEmbedding(input): Promise<number[]>
}
```

Crear una capa:

```text
AIProviderRegistry
```

La configuración deberá permitir cambiar proveedor vía variables de entorno/database.

---

### 19. PROVEEDORES AI

Evaluar principalmente APIs cloud económicas.

Soportar progresivamente:

```text
OpenRouter
Groq
OpenAI
Anthropic
Google
Moonshot/Kimi
Qwen-compatible APIs
```

ACLARACIÓN:

Herramientas como:

```text
Claude Code
Codex
Cline
```

son herramientas/agentes de desarrollo y NO deberán confundirse con los proveedores runtime de AI de RepoGitHubMind.

---

### 20. ESTRATEGIA AI DE COSTO

Implementar:

```text
AI_PROVIDER
AI_MODEL_ANALYSIS
AI_MODEL_EMBEDDING
```

mediante `.env`.

Ejemplo conceptual:

```env
AI_PROVIDER=openrouter
AI_MODEL_ANALYSIS=...
AI_EMBEDDING_PROVIDER=...
AI_MODEL_EMBEDDING=...
```

Nunca hardcodear modelos específicos.

Implementar fallback:

```text
Primary Provider
        ↓ failure
Secondary Provider
```

pero en MVP puede existir solamente un proveedor configurado.

---

### 21. CACHE DE ANÁLISIS AI

La IA debe operar sobre Repository global.

NO ejecutar nuevamente el análisis por cada usuario.

Ejemplo:

Usuario A guarda LangGraph.

Se analiza.

Usuario B guarda LangGraph.

Debe reutilizar el análisis existente salvo que:

```text
repository cambió significativamente
OR
analysis expired
OR
force analysis
```

Esto es crítico para costos.

---

### 22. EMBEDDINGS

No utilizar embeddings locales.

Generarlos mediante API.

Guardar:

```text
pgvector
```

Utilizar inicialmente una única representación semántica construida a partir de:

```text
name
description
AI summary
purpose
use cases
categories
tags
topics
```

No vectorizar repositorio completo en MVP.

---

### 23. HYBRID SEARCH

Implementar búsqueda híbrida usando:

```text
PostgreSQL Full Text Search
+
pgvector cosine similarity
```

Fusionar resultados.

Preferentemente:

```text
Reciprocal Rank Fusion
```

Arquitectura conceptual:

```text
Query
 ├── lexical search
 └── semantic embedding search
          ↓
        RRF
          ↓
      filters
          ↓
      ranking
```

No introducir:

```text
Elasticsearch
OpenSearch
Pinecone
Weaviate
Qdrant
```

en MVP.

---

### 24. BÚSQUEDA NATURAL

El usuario podrá preguntar:

```text
herramienta para diseño agéntico
```

o:

```text
edición open source de audio
```

o:

```text
framework multiagente compatible con Python
```

o:

```text
editor de imágenes self hosted
```

El sistema debe recuperar los repositorios relevantes aunque las palabras exactas no aparezcan.

---

### 25. FILTROS

MVP debe permitir combinar:

```text
search
category
subcategory
language
license
minimum stars
status
favorite
activity
tags
```

Ejemplo:

```text
Agent Memory
MIT or Apache-2.0
>1000 stars
active
```

---

### 26. SIMILAR REPOSITORIES

Implementar en MVP inicialmente:

##### Source A

Repositorios similares guardados por el mismo usuario.

##### Source B

Repositorios globales ya conocidos por RepoGitHubMind porque otros usuarios los han guardado.

Calcular principalmente mediante:

```text
embedding similarity
+
categories
+
topics
```

No revelar identidad de usuarios.

---

### 27. GITHUB DISCOVERY

Investigar durante implementación la forma más sencilla y económica de sugerir repositorios externos usando GitHub Search API.

No asumir que existe un endpoint oficial llamado:

```text
similar repositories
```

Cuando no exista información suficientemente confiable:

usar búsquedas GitHub construidas desde:

```text
topics
keywords
language
categories
stars
```

Por TIME TO MARKET:

la recomendación de repositorios nuevos externos puede trasladarse a:

```text
R2
```

si complica significativamente MVP.

Prioridad:

```text
MVP = similares dentro del corpus RepoGitHubMind.
```

---

### 28. REFRESH

Cada Repository deberá tener:

```text
metadataRefreshedAt
```

Agregar acción individual:

```text
Refresh
```

y global para usuario:

```text
Update All
```

IMPORTANTE:

`Update All` NO deberá disparar simultáneamente cientos de requests.

Debe utilizar una cola.

Estados:

```text
QUEUED
PROCESSING
COMPLETED
FAILED
```

Implementar rate limiting y backoff.

---

### 29. ASYNC JOBS

Para MVP utilizar la solución más simple compatible con:

```text
PostgreSQL
Node
Docker
```

Evitar agregar Redis si no es realmente necesario.

Evaluar:

```text
pg-boss
```

o una implementación PostgreSQL job queue equivalente.

Preferred:

```text
PostgreSQL-backed jobs
```

Esto mantiene infraestructura mínima.

Jobs:

```text
IMPORT_REPOSITORY
REFRESH_REPOSITORY
ANALYZE_REPOSITORY
GENERATE_EMBEDDING
BULK_IMPORT
UPDATE_ALL
```

---

### 30. IDEMPOTENCIA

Todos los jobs deberán poder repetirse de forma segura.

La URL:

```text
https://github.com/owner/repo
```

debe normalizarse.

Variantes:

```text
github.com/owner/repo
github.com/owner/repo/
github.com/owner/repo.git
https://github.com/owner/repo?x=y
```

deben terminar en la misma Repository.

Preferir GitHub repository ID como identificador externo estable.

---

### 31. UX PRINCIPAL

Crear navegación sencilla:

```text
Home
Explore
My Library
Categories
Import
Favorites
Settings
```

Mobile:

Bottom navigation si mejora experiencia.

Desktop:

Sidebar.

---

### 32. HOME

Mostrar:

```text
Search bar
Recently saved
Favorites
Recently updated
Suggested
Categories
```

El buscador debe ser protagonista.

Ejemplo placeholder:

```text
¿Qué tipo de herramienta necesitas?
```

---

### 33. MY LIBRARY

Debe soportar:

```text
Grid
List
Filters
Sort
Search
```

Sort:

```text
Recently saved
Recently updated
Most starred
Name
Rating
```

---

### 34. EXPLORE

Aquí aparecerán:

- repositorios públicos conocidos por RepoGitHubMind;
- repositorios similares;
- recomendaciones.

Un repositorio puede estar en Explore sin estar en `My Library`.

Botón:

```text
+ Save
```

lo agrega al usuario.

---

### 35. REPOSITORY DETAIL

Diseñar página:

```text
Repository Header
Repository Summary
Why / What it does
Use Cases
Tech
Installation
Metrics
Activity
License
Personal status
Personal notes
Tags
Similar repositories
```

Mantener información compacta.

No generar páginas interminables.

---

### 36. MÉTRICAS DERIVADAS

Puede existir:

```text
Activity Score
Maturity Score
Community Score
```

pero NO dedicar tiempo excesivo al algoritmo MVP.

Preferir heurísticas simples transparentes.

Ejemplo Activity:

```text
lastPush
lastRelease
archived
```

Maturity:

```text
stars
age
releases
license
README
```

Nunca mostrar una precisión falsa.

---

### 37. ABANDONMENT RISK

Categorías simples:

```text
LOW
MEDIUM
HIGH
UNKNOWN
```

Basadas principalmente en actividad.

No presentar esta clasificación como hecho.

Mostrar:

```text
AI / heuristic assessment
```

---

### 38. MODELO DE DATOS PROPUESTO

Diseñar inicialmente entidades similares a:

```text
User
Account
Session

Repository
RepositoryAnalysis
RepositorySnapshot
RepositoryEmbedding

UserRepository

Category
RepositoryCategory

Tag
RepositoryTag

UserTag
UserRepositoryTag

Collection
CollectionRepository

ImportJob
ImportItem

BackgroundJob

AIUsage
```

No crear tablas innecesarias.

---

### 39. RepositorySnapshot

Guardar snapshots livianos para poder saber cambios.

Ejemplo:

```text
repositoryId
stars
forks
issues
updatedAt
pushedAt
latestRelease
capturedAt
```

No crear snapshot con cada request.

Crear solamente durante refresh significativo o una periodicidad razonable.

---

### 40. AIUsage

Registrar:

```text
provider
model
operation
inputTokens
outputTokens
estimatedCost
repositoryId
createdAt
success
```

Esto es importante para controlar costos.

---

### 41. SEGURIDAD

Implementar mínimo:

```text
secure cookies
CSRF protections
server-side authorization
input validation
rate limiting
safe file uploads
SSRF protections
SQL injection protections
XSS protections
security headers
secrets only server-side
```

Todas las queries `UserRepository` deberán comprobar owner.

Nunca confiar en:

```text
userId
```

proporcionado por frontend.

Obtener usuario desde sesión.

---

### 42. IMPORT SECURITY

Archivos permitidos MVP:

```text
.txt
```

Configurar:

- límite razonable;
- MIME validation;
- size validation;
- procesamiento seguro.

No ejecutar contenido.

No renderizar HTML procedente del archivo.

---

### 43. README SECURITY

GitHub README puede incluir contenido no confiable.

Sanitizar cualquier HTML.

Preferir rendering Markdown seguro.

No ejecutar:

```text
script
iframe
unsafe HTML
```

---

### 44. ARQUITECTURA OBJETIVO MVP

Usar arquitectura modular monolith:

```text
Browser / PWA
       │
       ▼
Next.js
 ├── UI
 ├── Auth
 ├── Repository Module
 ├── Library Module
 ├── Import Module
 ├── Search Module
 ├── Recommendation Module
 ├── AI Module
 ├── GitHub Module
 └── Jobs Module
       │
       ▼
PostgreSQL + pgvector
```

Background worker:

```text
Worker
 ├── GitHub Fetch
 ├── AI Analysis
 ├── Embeddings
 └── Refresh
```

Puede vivir en el mismo monorepo.

NO microservicios.

---

### 45. MONOREPO

Utilizar estructura pragmática.

Ejemplo:

```text
repogithubmind/

apps/
  web/
  worker/

packages/
  db/
  github/
  ai/
  search/
  shared/
  config/

docs/

docker/
```

Si TurboRepo agrega complejidad innecesaria durante MVP, utilizar workspace simple con:

```text
pnpm workspaces
```

Preferred package manager:

```text
pnpm
```

---

### 46. DOCKER

Desarrollo deberá poder levantarse con:

```bash
docker compose up -d
```

Contenedores mínimos:

```text
postgres
web
worker
```

Durante desarrollo web/worker pueden ejecutarse directamente fuera de Docker si mejora DX.

---

### 47. DESPLIEGUE R1

Primera etapa:

```text
localhost
+
Cloudflare Tunnel
```

Crear documentación para exponer ambiente de pruebas usando Cloudflare Tunnel sin abrir puertos directamente.

Posteriormente:

```text
Hostinger VPS
```

---

### 48. HOSTINGER TARGET

Preparar producción para un VPS convencional mediante:

```text
Ubuntu
Docker
Docker Compose
Cloudflare
PostgreSQL
automatic backups
```

Opcional posteriormente:

```text
Dokploy
```

No hacer arquitectura dependiente de Vercel.

---

### 49. CLOUDFLARE

Preparar para:

```text
DNS
HTTPS
Tunnel inicialmente
reverse proxy/CDN posteriormente
basic security/rate controls
```

No hacer Cloudflare Workers requisito para funcionamiento.

---

### 50. OBSERVABILITY

MVP:

```text
structured logs
request IDs
job logs
AI usage
GitHub errors
```

Evitar infraestructura de observabilidad pesada.

Posteriormente evaluar OpenTelemetry.

---

### 51. TESTING

Implementar:

```text
unit tests
integration tests
E2E
```

Herramientas recomendadas:

```text
Vitest
Playwright
```

Especialmente pruebas sobre:

```text
URL normalization
import parser
authorization
repository deduplication
search
AI structured response validation
Update All
```

---

### 52. VALIDACIÓN

Usar:

```text
Zod
```

para:

- forms;
- APIs;
- AI structured outputs;
- env vars.

---

### 53. OFFLINE

Utilizar IndexedDB cuando sea necesario para:

```text
cached repositories
offline pending actions
```

No duplicar base completa.

Guardar solamente lo necesario.

Al reconectar:

```text
local queue
   ↓
sync
   ↓
server
```

Resolver conflictos simple:

para status/rating/note inicialmente:

```text
last-write-wins
```

registrando `updatedAt`.

---

### 54. MVP-R1 — ALCANCE EXACTO

MVP-R1 DEBE incluir:

##### Accounts

- register
- login
- logout
- session
- user settings

##### Repository ingestion

- paste GitHub URL
- paste arbitrary text
- upload TXT
- extract URLs
- preview
- import
- deduplication

##### GitHub

- public repositories only
- metadata
- README
- topics
- languages
- license
- releases
- stars
- forks
- activity dates

##### AI

- summary
- purpose
- use cases
- categories
- tags
- installation summary
- maturity brief
- advantages
- limitations
- activity/abandonment assessment
- embeddings

##### Personal

- status
- favorite
- rating
- notes
- user tags
- collections

##### Search

- text search
- semantic search
- hybrid search
- filters

##### Discovery

- similar from My Library
- similar from global RepoGitHubMind corpus

##### Maintenance

- Refresh repository
- Update All
- queued jobs

##### PWA

- installable
- responsive
- offline shell
- cached repo viewing
- offline personal changes/sync

##### Deployment

- localhost
- Docker
- Cloudflare Tunnel
- Hostinger-ready

---

### 55. R2 — DISCOVERY

NO implementar hasta terminar MVP-R1.

Planificar:

```text
GitHub OAuth
Import GitHub Stars
External GitHub recommendations
GitHub Search discovery
smart collections
automatic periodic refresh
trending repositories
advanced recommendation ranking
PWA share integrations where supported
```

---

### 56. R3 — DEEP REPOSITORY INTELLIGENCE

Planificar:

```text
selective clone
repository tree analysis
package manifests
dependencies
architecture detection
framework detection
Docker analysis
CI/CD analysis
security indicators
documentation quality
installation validation
code language breakdown
repo health
```

NO clonar repositorios MVP.

---

### 57. R4 — KNOWLEDGE GRAPH

Evolución:

```text
repository relationships
alternatives
depends-on
similar-to
integrates-with
replaces
complements
```

Permitir consultas:

```text
¿Qué alternativas tengo a LangGraph?
```

```text
¿Qué herramientas tengo de agent memory?
```

```text
¿Cuáles funcionan con Claude Code?
```

---

### 58. R5 — TEAMS / ENTERPRISE

Posteriormente:

```text
organizations
shared libraries
teams
shared collections
comments
admin policies
SSO
API
MCP Server
webhooks
GALIX integration
```

---

### 59. LICENCIA DEL PROYECTO

RepoGitHubMind deberá publicarse inicialmente bajo:

```text
Apache License 2.0
```

Crear:

```text
LICENSE
NOTICE
```

NOTICE deberá indicar apropiadamente:

```text
RepoGitHubMind
Copyright 2026 2BCORE
```

Usar:

```text
SPDX-License-Identifier: Apache-2.0
```

cuando corresponda.

IMPORTANTE:

No afirmar en documentación que Apache-2.0 impide comercialización.

Apache-2.0 permite uso comercial.

La autoría/copyright deberá mantenerse correctamente.

No inventar restricciones incompatibles con Apache-2.0.

La marca:

```text
RepoGitHubMind
2BCORE
```

puede tratarse separadamente del copyright/software.

Agregar sección en documentación:

```text
Trademark and Branding
```

indicando que nombres/logos de 2BCORE no se transfieren automáticamente mediante la licencia del código, sujeto a revisión jurídica posterior.

---

### 60. REPOSITORIO PRINCIPAL

El desarrollo real de RepoGitHubMind debe existir primero en un repositorio propiedad del autor/2BCORE.

Ejemplo conceptual:

```text
rene/RepoGitHubMind
```

o

```text
2bcore/RepoGitHubMind
```

Preferentemente:

```text
2BCORE/RepoGitHubMind
```

si la organización está disponible.

Este debe ser considerado:

> SOURCE OF TRUTH.

---

### 61. PROYECTO ACADÉMICO AI4Devs

Existe adicionalmente este requerimiento académico:

Repositorio oficial:

```text
https://github.com/LIDR-academy/AI4Devs-finalproject
```

Se requiere hacer:

```text
fork
```

del repositorio oficial.

Las entregas usan ramas:

```text
feature/entrega-1-RLL
feature/entrega-2-RLL
final-project-RLL
```

Usaremos provisionalmente las iniciales:

```text
RLL
```

para René López López.

---

### 62. ESTRATEGIA DE REPOSITORIOS

NO desarrollar el producto únicamente dentro del fork académico.

Arquitectura de repos:

```text
2BCORE/RepoGitHubMind
        │
        │ source of truth
        │
        └────────────► integración académica
                         │
                         ▼
LIDR-academy/AI4Devs-finalproject
             ↓
           FORK
             ↓
feature/entrega-1-RLL
feature/entrega-2-RLL
final-project-RLL
```

La intención es:

1. mantener RepoGitHubMind como proyecto independiente;
2. conservar propiedad/autoria 2BCORE;
3. poder continuar el desarrollo después del curso;
4. utilizar el fork académico únicamente para realizar las entregas solicitadas.

---

### 63. NO MODIFICAR HISTORIA SIN NECESIDAD

Antes de ejecutar acciones Git:

1. inspeccionar repositorio actual;
2. identificar remotes;
3. identificar branch;
4. identificar estructura requerida por proyecto académico.

Nunca:

```text
force push
```

sin autorización explícita.

Nunca borrar branches.

Nunca modificar upstream.

---

### 64. DOCUMENTACIÓN

Crear:

```text
README.md
CONTRIBUTING.md
LICENSE
NOTICE
SECURITY.md
CODE_OF_CONDUCT.md
CHANGELOG.md
```

Y:

```text
docs/
  architecture.md
  data-model.md
  taxonomy.md
  ai-architecture.md
  deployment-local.md
  deployment-hostinger.md
  roadmap.md
  ADR/
```

---

### 65. ADRs

Crear Architecture Decision Records únicamente para decisiones importantes.

Inicialmente:

```text
ADR-001 modular-monolith
ADR-002 postgres-pgvector
ADR-003 global-repository-userrepository
ADR-004-ai-provider-abstraction
ADR-005-postgres-job-queue
ADR-006-apache-license
```

Mantenerlos breves.

---

### 66. UI STYLE

Diseño:

```text
modern
minimal
clean
developer-oriented
information dense
fast
```

Inspiraciones conceptuales:

```text
GitHub
Linear
Raycast
Vercel
Arc
```

NO copiar diseños.

Debe soportar:

```text
dark mode
light mode
system
```

---

### 67. MOBILE

El producto deberá diseñarse desde mobile, no adaptar desktop al final.

Priorizar:

```text
Search
Save repo
Library
Repository detail
Status
Favorite
```

Buttons touch-friendly.

---

### 68. PERFORMANCE

Objetivos:

- evitar N+1;
- pagination;
- lazy loading;
- indexes;
- caching;
- background AI;
- optimistic UI cuando corresponda.

No bloquear:

```text
Save Repository
```

esperando 30 segundos al análisis AI.

Flujo:

```text
SAVE
 ↓
metadata
 ↓
repository visible
 ↓
AI ANALYZING...
 ↓
analysis appears
```

---

### 69. DATABASE INDEXES

Analizar índices para:

```text
githubRepositoryId
fullName
userId + repositoryId
status
favorite
category
createdAt
pushedAt
fts
embedding
```

Usar índice pgvector apropiado solamente cuando volumen lo justifique.

No optimizar prematuramente.

---

### 70. SEARCH UX

La búsqueda debe devolver algo del tipo:

```text
Search:
"memoria para agentes"

Results

1. Hindsight
   Agent Memory
   ⭐ ...
   MIT
   Active

   Why:
   Memoria de largo plazo diseñada para agentes...

2. Mem0
   ...

3. Letta
   ...
```

La explicación debe ser corta.

---

### 71. SEARCH PRIVACY

Global search puede buscar:

```text
Repository
```

My Library search:

```text
Repository + UserRepository
```

Nunca incluir notas de otros usuarios.

---

### 72. DUPLICADOS

Si usuario intenta guardar repo existente:

mostrar:

```text
Already in your library
```

No crear registro duplicado.

Si global Repository existe pero usuario no lo tiene:

crear solamente:

```text
UserRepository
```

---

### 73. DELETED / RENAMED REPOSITORIES

Durante Refresh:

detectar:

```text
404
redirect
rename
archive
```

No borrar automáticamente.

Marcar estados apropiados.

---

### 74. UPDATE ALL

UX:

```text
Update All
```

Mostrar:

```text
Updating 486 repositories

Completed 127
Queued 331
Failed 2
```

Debe poder cerrarse pantalla sin cancelar jobs.

---

### 75. RATE LIMITS

Implementar respeto a GitHub API rate limits.

Capturar headers correspondientes.

Hacer:

```text
retry
backoff
queue throttling
```

No lanzar cientos de requests simultáneamente.

---

### 76. AI FAILURE

Si falla AI:

Repository sigue siendo utilizable.

Mostrar:

```text
Analysis unavailable
Retry
```

Nunca impedir guardar repositorio por falla de AI.

---

### 77. COST CONTROL

AI debe ser opcional configurable.

Crear:

```env
AI_ANALYSIS_ENABLED=true
```

Y límites:

```text
max README characters
max tokens
analysis TTL
```

No mandar README gigante completo.

Aplicar truncation inteligente.

---

### 78. ADMIN

Crear role mínimo:

```text
USER
ADMIN
```

ADMIN podrá:

```text
manage taxonomy
inspect failed jobs
inspect AI usage
```

No construir panel administrativo complejo MVP.

---

### 79. API

Aunque frontend use Server Actions, diseñar dominio desacoplado.

No meter lógica de negocio dentro de componentes React.

Estructura conceptual:

```text
UI
 ↓
Application Services
 ↓
Domain
 ↓
Infrastructure
```

Sin caer en Clean Architecture ceremonial excesiva.

---

### 80. CODING RULES

Usar:

```text
TypeScript strict
ESLint
Prettier
Zod
typed DB queries
```

No utilizar:

```text
any
```

salvo justificación.

---

### 81. ERROR HANDLING

Crear errores tipados:

```text
RepositoryNotFoundError
InvalidGitHubUrlError
GitHubRateLimitError
AIProviderError
AuthorizationError
```

UI debe mostrar errores humanos.

---

### 82. DATABASE MIGRATIONS

Todas las modificaciones mediante migrations.

Nunca depender de:

```text
manual SQL production changes
```

---

### 83. SEED DATA

Crear seeds para:

```text
taxonomy
demo repositories
development user
```

Nunca usar passwords reales.

---

### 84. ENV

Crear:

```text
.env.example
```

Nunca incluir secrets.

---

### 85. BACKUPS

Para Hostinger documentar:

```text
daily PostgreSQL backups
retention
restore procedure
```

El backup es obligatorio antes de considerar producción real.

---

### 86. GITHUB ACTIONS

Crear CI sencilla:

```text
install
lint
typecheck
test
build
```

Posteriormente:

```text
Playwright
Docker build
```

Evitar pipelines excesivamente complejos.

---

### 87. DEFINITION OF DONE MVP-R1

MVP estará terminado solamente cuando un usuario nuevo pueda:

1. crear cuenta;
2. iniciar sesión;
3. pegar URL GitHub;
4. verla guardada;
5. observar metadata;
6. observar estrellas;
7. observar licencia;
8. observar última actividad;
9. recibir resumen AI;
10. recibir categorías;
11. cambiar estado;
12. marcar favorito;
13. poner rating;
14. agregar nota;
15. importar `.txt`;
16. importar cientos de URLs;
17. buscar repositorios;
18. usar búsqueda semántica;
19. filtrar resultados;
20. abrir repositorios similares;
21. descubrir repositorios del corpus global;
22. actualizar un repositorio;
23. ejecutar Update All;
24. instalar PWA;
25. visualizar repositorios cacheados offline;
26. operar correctamente desde iPhone;
27. operar correctamente desde Android;
28. levantar entorno mediante documentación;
29. ejecutar tests;
30. desplegar posteriormente en Hostinger sin rediseñar arquitectura.

---

### 88. FUERA DE ALCANCE MVP

NO implementar:

```text
private GitHub repositories
GitLab
Bitbucket
full repository cloning
AST analysis
GraphRAG
knowledge graph
local LLM
local embedding models
direct WhatsApp API
browser extension
native iOS app
native Android app
Kubernetes
microservices
Kafka
Elasticsearch
external vector database
enterprise SSO
team collaboration
```

---

### 89. IMPLEMENTATION STRATEGY

No intentes construir todo simultáneamente.

Trabaja verticalmente.

Orden recomendado:

##### Phase 0

Repository audit + bootstrap.

##### Phase 1

Auth + database.

##### Phase 2

Repository ingestion.

##### Phase 3

GitHub metadata.

##### Phase 4

My Library.

##### Phase 5

AI analysis.

##### Phase 6

Taxonomy.

##### Phase 7

Search.

##### Phase 8

Similar repositories.

##### Phase 9

Bulk TXT import.

##### Phase 10

Jobs + Update All.

##### Phase 11

PWA/offline.

##### Phase 12

Polish/testing/security.

##### Phase 13

Docker + Cloudflare documentation.

---

### 90. IMPORTANTE: TRABAJA AUTÓNOMAMENTE

Antes de preguntarme algo:

1. revisa este documento;
2. revisa el código existente;
3. revisa README;
4. revisa package.json;
5. revisa Git history;
6. revisa decisiones existentes.

Si puedes tomar una decisión segura utilizando estándares modernos, tómala.

No interrumpas continuamente para preguntar decisiones triviales.

Documenta las decisiones importantes.

---

### 91. NO SOBREDISEÑAR

Ante dos soluciones técnicamente correctas:

elige la que tenga:

```text
menos infraestructura
menos dependencia
menor costo
menor mantenimiento
mejor DX
```

siempre que no comprometa la arquitectura fundamental.

---

### 92. COSTO COMO REQUERIMIENTO

El producto debe poder ejecutarse inicialmente con costos muy bajos.

Objetivo:

```text
Development:
≈ $0 adicional aparte de APIs consumidas.

Production inicial:
1 VPS económico Hostinger
+
AI/API usage
+
domain opcional
```

PostgreSQL y pgvector deberán convivir en el mismo VPS inicialmente.

---

### 93. EVOLUCIÓN

La arquitectura debe permitir eventualmente:

```text
10 repos
100 repos
1,000 repos
10,000 repos
100,000 repos
```

sin asumir desde MVP que ya tenemos el volumen máximo.

Optimizar cuando métricas reales lo requieran.

---

### 94. PRODUCT PHILOSOPHY

RepoGitHubMind debe lograr que una persona que haya guardado 2,000 repositorios pueda preguntar:

```text
"Necesito una herramienta para memoria compartida
entre agentes que pueda integrar con Claude Code."
```

y recuperar inmediatamente:

- lo que ya conoce;
- lo que guardó;
- alternativas;
- repositorios parecidos;
- cuáles continúan activos;
- cuáles tienen licencia apropiada;
- cuáles parecen más maduros.

Ese es el verdadero producto.

---

### 95. PRIMERA TAREA PARA CLAUDE CODE

Ahora comienza.

NO intentes implementar todo antes de inspeccionar el entorno.

Ejecuta primero:

```text
1. Inspect repository.
2. Inspect git status.
3. Inspect remotes.
4. Inspect branches.
5. Inspect existing files.
6. Identify whether this is:
   a) RepoGitHubMind source repository
   b) AI4Devs academic fork
7. Do not destroy existing work.
```

Después crea:

```text
docs/PRODUCT.md
docs/ARCHITECTURE.md
docs/ROADMAP.md
docs/DATA_MODEL.md
docs/TAXONOMY.md
```

concisos y derivados de este prompt.

Después genera el backlog MVP-R1.

Después implementa Phase 0 y Phase 1.

Continúa iterativamente hasta conseguir MVP-R1, validando cada vertical slice con tests antes de avanzar.

---

### 96. REGLA FINAL

Cuando encuentres tensión entre:

```text
perfección arquitectónica
```

y:

```text
liberar un MVP funcional rápidamente
```

elige la segunda siempre que:

- no comprometa seguridad;
- no comprometa privacidad;
- no provoque una reescritura estructural obvia.

El objetivo es:

> **RepoGitHubMind MVP-R1 funcional, pequeño, económico, mantenible y liberable lo antes posible.**
