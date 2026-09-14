> Detalla en esta sección los prompts principales utilizados durante la creación del proyecto, que justifiquen el uso de asistentes de código en todas las fases del ciclo de vida del desarrollo. Esperamos un máximo de 3 por sección, principalmente los de creación inicial o  los de corrección o adición de funcionalidades que consideres más relevantes.
Puedes añadir adicionalmente la conversación completa como link o archivo adjunto si así lo consideras

> **Dónde está el registro completo.** Cada prompt de abajo tiene su entrada en [`producto/prompts.md`](producto/prompts.md) con herramienta, modelo, fecha, resultado y **ajuste humano** (qué se validó, corrigió o descartó de lo que propuso la IA). Los dos prompts fundacionales están íntegros: el prompt maestro del producto en [`producto/docs/prompts/00-prompt-maestro.md`](producto/docs/prompts/00-prompt-maestro.md) (96 secciones) y el prompt de setup, que vive en la herramienta local de configuración del autor y se transcribe en el registro. Herramientas: Claude Code (modelo claude-fable-5-1) en sesión interactiva; `claude -p` con Sonnet como revisor adversarial en CI; MCP de Atlassian para Jira. En la Entrega 1 no hay código, así que las secciones de implementación llevan los prompts que la prepararon y dicen qué queda para la Entrega 2.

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

**Prompt 3:** Pendiente: no ha hecho falta un tercer prompt de arquitectura en la Entrega 1.

### **2.2. Descripción de componentes principales:**

**Prompt 1:** P-01, Fase 3, apartado 6: «ADR, breves: los seis del maestro §65 (monolito modular; postgres + pgvector; Repository global / UserRepository privada; abstracción de proveedor de IA; cola de trabajos en PostgreSQL; Apache-2.0) y los cinco del harness adaptados al stack (contrato desde Zod; documentación verificada; aislamiento de la base de pruebas; volcado de depuración apagado y 5xx con forma cerrada; validar antes de resolver). Cada uno con las cinco secciones que el verificador exige.» Resultado: [`producto/docs/adr/`](producto/docs/adr/README.md), 12 ADR más plantilla.

**Prompt 2:** Pendiente: los componentes se describen desde el código en `docs/capabilities/` a partir de la Entrega 2.

**Prompt 3:** Pendiente.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:** P-01, Fase 2, apartado 3: «Rellena todos los placeholders `[PON AQUÍ: ...]` con los datos fijos y las decisiones de la fase 1. Localízalos con `grep -rn "PON AQUÍ"`. Lo que no aplica al monorepo se borra. Comandos: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm audit --audit-level=high`, `pnpm test`, `pnpm test:e2e`, `pnpm openapi:generate`, `pnpm openapi:check`. Los `package.json` no existen todavía: deja los comandos escritos y una nota en `docs/hallazgos.md` (H-01).» Resultado: 514 placeholders rellenos o borrados; estructura del monorepo en `CLAUDE.md` y `architecture.md`; H-01 registrado.

**Prompt 2:** Pendiente: la estructura se materializa con RGM-9.

**Prompt 3:** Pendiente.

### **2.4. Infraestructura y despliegue**

**Prompt 1:** P-01, Fase 3, apartado 4: «`docs/deployment-local.md` (Docker Compose, Cloudflare Tunnel) y `docs/deployment-hostinger.md` (VPS, backups diarios, restore), ambos marcados “no ejecutado nunca” hasta que lo estén.» Resultado: los dos documentos, con checklist del primer despliegue y restauración de backup como requisito antes de producción.

**Prompt 2:** Del prompt de setup, sección «Cómo trabajas»: «Un rojo por algo que todavía no existe enseña a ignorar el rojo.» Aplicado al CI: el job `codigo` detecta si hay `package.json` y omite en verde, con aviso en el resumen, los jobs de lint, tipos, pruebas y contrato hasta la Entrega 2. Resultado: `verificacion.yml` en verde en el primer push con documentación y mutaciones ejecutadas.

**Prompt 3:** Pendiente: el despliegue real, Entrega final.

### **2.5. Seguridad**

**Prompt 1:** P-01, Fase 3, apartado 1, sobre los requisitos no funcionales: «incluidos los del §41: sesión desde el servidor, nunca `userId` del cliente; README de GitHub saneado; uploads `.txt` validados». Resultado: tabla de seguridad en `docs/prd.md` §7, [`producto/SECURITY.md`](producto/SECURITY.md) con qué prueba cubrirá cada práctica, y ADR-0004, ADR-0005 y ADR-0008.

**Prompt 2:** Del `.github/calibracion-revision.md` del harness, el hueco que la IA no puede rellenar sola: «Aquí, con bibliotecas privadas por usuario, una fuga de datos personales de otra cuenta va antes que una caída, y una caída va antes que un coste de IA disparado.» *Ajuste humano:* es el criterio de negocio que ordena los hallazgos del revisor; lo escribe la persona, no el modelo.

**Prompt 3:** Pendiente: las pruebas de seguridad con dos cuentas, RGM-10.

### **2.6. Tests**

**Prompt 1:** Regla del prompt de setup, heredada del harness: «Una comprobación cuenta cuando se la ha visto fallar: cada una que añadas la demuestras mutando el código y viendo el rojo por su motivo, y la registras en `scripts/mutaciones.mjs`.» Resultado: 6 mutaciones en el catálogo desde el primer push, dos nuevas de este proyecto (`rutas-documentadas`, `ruta-protegida-publica`), todas vistas morder. *Ajuste humano:* durante el setup una de las pruebas del harness (`probar-fix-con-prueba`) cazó un patrón de ficheros de prueba mal escrito para Python; se corrigió antes de commitear.

**Prompt 2:** P-01, Fase 3: «`docs/estrategia-de-pruebas.md`: qué capa cubre qué, dónde va una prueba nueva, qué no se mide.» Resultado: [`producto/docs/estrategia-de-pruebas.md`](producto/docs/estrategia-de-pruebas.md), con la regla de que toda ruta privada se prueba con dos cuentas y ninguna prueba llama a GitHub ni a la IA.

**Prompt 3:** Pendiente: las pruebas de código, Entrega 2.

---

### 3. Modelo de Datos

**Prompt 1:** P-01, Fase 3, apartado 3: «`docs/data-model.md` con el ER del §38 reducido a lo que la vertical necesita (User, Account, Session, Repository, RepositoryAnalysis, RepositoryEmbedding, UserRepository, Category, RepositoryCategory, Tag, RepositoryTag, AIUsage, BackgroundJob), las fechas separadas del §13, los índices del §69 que apliquen, la regla de normalización de URL del §30 como regla de dominio con prueba unitaria, y el aislamiento de la base de pruebas.» Resultado: [`producto/docs/data-model.md`](producto/docs/data-model.md) con ER en Mermaid, restricciones, índices y seis reglas de negocio con su prueba y su escenario.

**Prompt 2:** Del maestro §3 y §4, la decisión que organiza el modelo: «Repository es una entidad GLOBAL; UserRepository es PRIVADA. Los datos personales NUNCA deberán ser visibles a otros usuarios. La inteligencia colectiva deberá funcionar a nivel Repository, NO UserRepository.» Resultado: ADR-0008 y la invariante de seguridad número uno del producto.

**Prompt 3:** Pendiente: las migraciones reales, RGM-9.

---

### 4. Especificación de la API

**Prompt 1:** De la tabla de tensiones del prompt de setup: «El harness vigila la deriva de un contrato OpenAPI generado; el producto usa Server Actions y Route Handlers de Next.js. El contrato se genera desde los esquemas Zod de los Route Handlers con `@asteasolutions/zod-to-openapi` y se versiona en `docs/api/openapi.json`; la comparación en CI se conserva. Las Server Actions no van al contrato.» Resultado: ADR-0001 adaptado y [`producto/docs/api/openapi.json`](producto/docs/api/openapi.json) con seis rutas, escrito a mano como objetivo hasta que exista código.

**Prompt 2:** P-01, Fase 3, apartado 7: «`CLAUDE.md` con la tabla de rutas de los Route Handlers.» Y la comprobación del harness que la contrasta contra el contrato. Resultado: tabla de seis rutas en `CLAUDE.md`, y dos mutaciones que demuestran que borrar una fila o declarar pública una ruta protegida pone CI en rojo.

**Prompt 3:** Pendiente: generación desde Zod, RGM-10.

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

**Prompt 3:** Pendiente: el PR de H1 en la Entrega 2, con el informe del revisor adversarial de CI leído y contestado.
