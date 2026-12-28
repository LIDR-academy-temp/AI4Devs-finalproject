# AGENTS.md — ScubaLog

Aplicación web para que los buceadores registren sus inmersiones, las compartan y descubran las de otros. Es el proyecto final de AI4Devs.

## Estado actual

- La **base técnica** está implementada y archivada (cambio `add-technical-foundation`): `frontend/` con una página provisional y `backend/` con la comprobación de estado. Sus especificaciones están en `openspec/specs/`.
- **Todavía no hay funcionalidad de negocio implementada** ni modelo de datos.
- El producto se construye en **dos fases** (§4.3 del PRD): el **MVP** y la **fase 2**, que recoge lo aplazado para ganar tiempo.
- **Todo está especificado** en 16 cambios de OpenSpec, en `openspec/changes/`. No están implementados ni archivados. Se implementan en este orden, porque cada uno depende de los anteriores:

  | Fase | Cambios, por orden |
  |---|---|
  | MVP | `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery`, `add-dive-sharing` |
  | Fase 2 | `add-google-sign-in`, `add-account-management`, `add-precise-country`, `add-heic-photos`, `add-dive-video`, `add-discovery-search`, `add-social-interactions`, `add-administration`, `add-language-preference`, `add-usage-metrics` |

- Los cambios de la fase 2 llevan la marca **Fase 2** en su propuesta y en sus tareas. No se implementan hasta terminar el MVP.

- Como ninguno está archivado, cada cambio añade sus requisitos en capacidades nuevas y deja dicho en su `proposal.md` qué amplía de los anteriores. Lo que una épica deja para otra está en la sección «Fuera de este cambio» de su propuesta.
- El stack está elegido (ver "Stack"). El despliegue está sin decidir.
- Falta decidir la dirección de contacto para pedir el borrado de una cuenta (`SUPPORT_EMAIL`, cambio `add-email-auth`), antes de publicar el MVP.

Actualiza esta sección cuando cambie.

## Fuentes de verdad

| Qué | Dónde |
|---|---|
| PRD del MVP (épicas `E1…`, requisitos `RF-…` y `RNF-…`, flujos de éxito `C-…`) | `docs/prd/scubalog-mvp.md` |
| Alcance y NO-alcance | `docs/prd/alcance-mvp.md` |
| Historias de usuario (`HU-…` en el MVP, `FA-…` fuera) | `docs/prd/historias-usuario.md` |
| Backlog, una carpeta por épica (si cambia una historia, actualízala también aquí) | `docs/backlog/` |
| Especificaciones y cambios | `openspec/` |
| Entregable del curso | `readme.md` y `prompts.md` |

- Lee el PRD antes de proponer o implementar una funcionalidad.
- Si cambia el alcance, actualiza **los tres** documentos de `docs/prd/` para que no se contradigan.
- Si algo contradice el PRD o no está definido en él, pregunta antes de seguir.

## Forma de trabajar

- Conversación y documentación en **español**.
- Identificadores del código en **inglés**.
- **No asumas: pregunta.** Si tienes que avanzar con una suposición, márcala como `[SUPUESTO]` y dilo en tu respuesta.
- No amplíes el alcance. Nada que no esté en el PRD entra sin que se confirme.
- El PRD se queda en **nivel de producto**: sin modelo de datos, endpoints, tipos de campo ni arquitectura. El diseño técnico va en OpenSpec.
- No inventes cifras ni datos de mercado.

## OpenSpec

Toda funcionalidad pasa por un cambio de OpenSpec antes de escribir código:

1. **Explorar** (opcional): skill `openspec-explore`.
2. **Proponer**: skill `openspec-propose` (propuesta, diseño, especificaciones y tareas).
3. **Revisar**: espera la aprobación de la propuesta antes de implementar.
4. **Implementar**: skill `openspec-apply-change`.
5. **Verificar**: skill `openspec-verify-change`.
6. **Archivar**: skill `openspec-archive-change`.

- Cita en cada cambio la épica y los `RF-…` que cubre.
- Comandos útiles: `openspec list`, `openspec list --specs`, `openspec status`, `openspec validate`.

## Estructura del repositorio

```
docs/                 Producto y backlog
openspec/             Especificaciones y cambios
frontend/             Aplicación web
  src/app/            Pantallas (App Router)
  src/components/ui/  Componentes de shadcn/ui
  src/i18n/           Idioma de la interfaz
  messages/           Textos en español (es.json) e inglés (en.json)
  e2e/                Pruebas en navegador (Playwright y axe)
  eslint-rules/       Reglas de lint propias
backend/              Servidor, con la API bajo /api
  src/                Módulos de NestJS
  prisma/             Esquema de la base de datos
  test/               Pruebas de extremo a extremo de la API
docker-compose.yml    Base de datos local
```

El frontend y el backend van **separados, cada uno en su carpeta**, como paquetes de un mismo **workspace de pnpm**.

## Stack

| Capa | Elección |
|---|---|
| Lenguaje | TypeScript en frontend y backend |
| Frontend | Next.js (React), solo como frontend; Tailwind CSS, shadcn/ui y next-intl |
| Backend | NestJS, API REST |
| Datos | PostgreSQL con Prisma. En el MVP, el país de cada inmersión lo propone Photon y lo puede elegir el buceador (RF-64). En la fase 2, PostGIS lo calcula (RF-14), con los países de Natural Earth ajustados a ISO 3166-1 |
| Autenticación | Propia: contraseñas con argon2 y sesiones guardadas en la base de datos. En la fase 2, Passport para Google |
| Correo | Fase 2, para recuperar la contraseña: SMTP gratuito de Gmail, con contraseña de aplicación, mediante Nodemailer. En desarrollo y en las pruebas, el correo se escribe en el log |
| Imágenes | **Disco local del backend**, de momento; sharp para procesarlas. En la fase 2, una librería aparte para convertir HEIC |
| Mapas y vídeo | MapLibre GL JS con los mapas de OpenFreeMap y la búsqueda de lugares de Photon, los dos sobre OpenStreetMap y sin clave. En la fase 2, reproductor incrustado de YouTube y Vimeo |
| Pruebas | Jest (backend), Vitest (frontend), Playwright (flujos `C-…`) y axe (accesibilidad) |
| Herramientas | pnpm, ESLint, Prettier y Docker Compose para la base de datos local |

- La lógica de negocio y las comprobaciones de permisos viven en el backend.
- El acceso a las imágenes pasa por una capa propia, para poder cambiar de almacenamiento sin tocar el resto.
- Las imágenes **no se sirven desde una carpeta pública**: el backend comprueba los permisos. Sin sesión solo se entrega la primera imagen de una inmersión disponible para su vista previa.
- La carpeta de imágenes subidas no se versiona.
- Cambiar o añadir una pieza relevante del stack requiere confirmación.

### Versiones fijadas

| Pieza | Versión | Observación |
|---|---|---|
| Node | 24.9 o posterior | |
| pnpm | 11 | Fijada en `packageManager` |
| TypeScript | 6.0 | La 7 aún no la admiten las herramientas |
| Next.js / React | 16 / 19 | |
| NestJS | 12 | Aplicación en CommonJS. Jest necesita `--experimental-vm-modules` (ya está en los comandos) |
| Prisma | 7.10 | El cliente se genera en `backend/src/generated/`, que no se versiona |
| ESLint | 9 | Ya sin soporte; la 10 aún no la admiten los complementos de React |
| PostgreSQL | 18 | Con PostGIS 3.5 (imagen `postgis/postgis:18-3.5`) desde el cambio `add-precise-country`, en la fase 2 |

## Requisitos previos

- Node 24.9 o posterior.
- pnpm, activado con `corepack enable pnpm`. Si Node está en `Program Files` y no se quiere usar una consola de administrador, en PowerShell: `corepack enable pnpm --install-directory "$env:APPDATA\npm"`.
- Docker con Compose.

## Puesta en marcha

Desde la raíz del repositorio:

1. Copiar `.env.example` a `.env` y, si se quiere, cambiar la contraseña en `POSTGRES_PASSWORD` y en `DATABASE_URL`. Hay que hacerlo antes de arrancar la base de datos por primera vez: después la contraseña ya está creada.
2. `pnpm install` (genera también el cliente de Prisma).
3. `docker compose up -d --wait` arranca la base de datos. En el equipo de desarrollo actual, ver "Entorno".
4. `pnpm dev`: la interfaz queda en <http://localhost:3000> y el estado del servidor en <http://localhost:3001/api/health>.
5. Solo la primera vez, para las pruebas en navegador: `pnpm --filter frontend exec playwright install chromium firefox webkit`.

La base de datos se detiene con `docker compose down`, que conserva los datos.

## Comandos

| Comando en la raíz | Qué hace |
|---|---|
| `pnpm dev` | Arranca frontend y backend |
| `pnpm build` | Construye los dos |
| `pnpm typecheck` | Comprueba los tipos |
| `pnpm lint` | ESLint |
| `pnpm format` / `pnpm format:check` | Formatea o comprueba el formato (no toca la documentación) |
| `pnpm test` | Jest y Vitest, sin base de datos |
| `pnpm test:e2e` | API contra la base de datos local, y Playwright con axe (puerto 3100) |
| `pnpm verify` | Formato, tipos, lint, construcción y todas las pruebas. Necesita la base de datos |

- Tras cambiar `backend/prisma/schema.prisma`: `pnpm --filter backend generate`.
- No ejecutes `pnpm build` ni `pnpm verify` con `pnpm dev` en marcha: la construcción del backend borra `backend/dist/`.
- El idioma de la interfaz se lee de la cookie `NEXT_LOCALE` (`es` o `en`); sin ella, inglés.
- Todo texto visible sale de `frontend/messages/`. Al crear un componente con propiedades que reciben texto, añádelas a `frontend/eslint-rules/no-untranslated-text.mjs`.

## Cobertura de pruebas

- No hay un porcentaje mínimo de cobertura.
- Cada criterio de aceptación importante tiene su prueba.
- Los flujos `C-…` se prueban con Playwright.

## Reglas de producto que no se pueden romper

- Una inmersión **privada** solo la ve su autor. **Tampoco el administrador.**
- Sin sesión solo se ve la **vista previa pública** de una inmersión compartida: título, primera imagen y país.
- Las inmersiones ocultas por moderación y las de usuarios bloqueados (fase 2) no se muestran a los demás, salvo al administrador desde las pantallas de administración, y nunca las privadas.
- Siempre tiene que haber una forma de borrar una cuenta y todos sus datos. En el MVP es el comando `account:delete`, a petición del usuario.
- La interfaz es **mobile first**, está en **español e inglés** (sin textos sin traducir) y cumple **WCAG 2.1 AA**.

El detalle y el resto de requisitos están en el PRD.

## Git

- **No hagas nunca commit ni push por tu cuenta.** Vale también dentro de cualquier skill o flujo, incluido OpenSpec.
- La única excepción es que el usuario lance la skill `/commit` (`.claude/skills/commit/`), que crea el commit sin hacer push.
- Todo mensaje de commit sigue **Conventional Commits**.
- Al terminar una tarea, indica qué ficheros has cambiado para que el usuario los revise.
- Rama principal: `main`.
- No escribas secretos en ficheros del repositorio.

## Entregable del curso

- `readme.md` sigue la plantilla del curso: conserva sus secciones y su numeración.
- `prompts.md` recoge los prompts principales, con un **máximo de 3 por sección**.
- Edita estos dos ficheros solo cuando se pida.

## Entorno

- Windows 11 con PowerShell 7 y Git Bash.
- OpenSpec se usa desde su CLI (`openspec`); sus skills están instaladas a nivel de usuario, no en el repositorio.
- Docker funciona dentro de WSL (Ubuntu), no desde el PATH de Windows. WSL se apaga a los pocos segundos de quedar sin procesos y con él la base de datos, así que se arranca en primer plano, en su propia terminal: `wsl docker compose up`. Se detiene con `Ctrl+C`.

## Pendiente de definir

- Despliegue y alojamiento. Con las imágenes en local hará falta disco persistente.
- Resto de convenciones de código.
