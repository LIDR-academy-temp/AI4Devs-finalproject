# Design

## Context

- No hay código: solo `docs/`, `openspec/`, los ficheros de instrucciones y el entregable del curso.
- Stack y decisiones de organización ya tomadas en `AGENTS.md`: identificadores en inglés, workspace de pnpm y sin porcentaje mínimo de cobertura.
- Equipo de desarrollo: Windows 11, Node v24.21.0, sin pnpm. Docker 29 y Compose v5 funcionan dentro de WSL (Ubuntu), no desde el PATH de Windows.
- Las versiones de abajo se consultaron en npm el 2026-12-03.

## Goals / Non-Goals

**Goals:**
- Una estructura en la que E1 pueda empezar sin volver a configurar herramientas.
- Un ejemplo que funcione en cada nivel de prueba.

**Non-Goals:**
- Paquete compartido de tipos entre frontend y backend, y orquestadores de monorepo. Se valorarán si hacen falta.
- Contenedores para el frontend o el backend: Docker solo levanta la base de datos.

## Decisions

### 1. Estructura

```
package.json            comandos comunes y versión de pnpm
pnpm-workspace.yaml     paquetes: frontend, backend
tsconfig.base.json      opciones estrictas comunes
docker-compose.yml      PostgreSQL
.env.example            valores a configurar, sin secretos
.gitignore  .gitattributes  .prettierrc  .prettierignore
frontend/
  src/app/  src/components/  src/i18n/
  messages/{es,en}.json
  e2e/                  Playwright y axe
  eslint-rules/         reglas de lint propias
backend/
  src/                  módulos de NestJS (health, prisma, config)
  prisma/schema.prisma
  test/                 pruebas de extremo a extremo de la API
```

Playwright va en `frontend/e2e/` para no añadir una tercera carpeta de código. Alternativa descartada: un paquete `e2e/` en la raíz.

### 2. Versiones

| Pieza | Versión | Motivo |
|---|---|---|
| Node | 24 (mínimo 24.9) | La instalada; Jest necesita al menos esa para cargar NestJS 12 |
| pnpm | 11.x, fijada en `packageManager` y activada con corepack | La 12 cambia a un ejecutable nativo; no está comprobado que corepack la active |
| TypeScript | 6.0.x | La 7.0 queda fuera de los rangos admitidos por `typescript-eslint`, `ts-jest` y los generadores de NestJS |
| Next.js / React | 16 / 19 | Estables actuales |
| next-intl / Tailwind CSS | 4 / 4 | Estables actuales |
| NestJS | 12 | Estable actual |
| Prisma | 7.10.x, fijada | La etiqueta `latest` de la CLI apunta a una candidata de la 8 |
| ESLint | 9, configuración plana | Los complementos de React que usa Next.js aún no admiten la 10 |
| Jest / Vitest / Playwright | 30 / 5 / 1.65 | Estables actuales |
| PostgreSQL | 18 | Versión mayor fijada en la imagen |

Piezas auxiliares que acompañan a las del stack:

- **Raíz:** `typescript-eslint`, `@eslint/js`, `globals` y los tipos de Node.
- **Backend:** `@nestjs/config` para leer la configuración, `@nestjs/cli`, `@nestjs/testing`, `@prisma/adapter-pg`, `ts-jest`, `supertest` y sus tipos.
- **Frontend:** lo que traen los componentes de shadcn/ui (`shadcn`, `cn`, `@base-ui/react`, `class-variance-authority` y `tw-animate-css`), `@tailwindcss/postcss`, `eslint-config-next`, `@vitejs/plugin-react`, Testing Library, `jsdom`, `@axe-core/playwright` y los tipos de React.

### 3. Backend

- Aplicación NestJS en **CommonJS** sobre los paquetes ESM de NestJS 12, que Node 24 permite cargar. Así se mantiene Jest, como fija el stack. Alternativa: aplicación en ESM, que complica las pruebas con Jest.
- Todas las rutas bajo el prefijo `/api`, en el puerto 3001.
- `GET /api/health`: 200 `{"status":"ok","database":"up"}` o 503 `{"status":"error","database":"down"}`. Ejecuta una consulta trivial con tiempo límite. El detalle del error solo va al registro del servidor.
- Prisma con el generador `prisma-client` en formato CommonJS, salida en `backend/src/generated/` (no versionada), `prisma.config.ts` y el adaptador de PostgreSQL. El esquema no tiene modelos ni migraciones: llegan con E1.
- La configuración se valida al arrancar con una función propia, sin añadir una librería de validación.

### 4. Frontend e idiomas

- App Router, puerto 3000. Página provisional con el nombre ScubaLog y un aviso de que está en construcción. No llama al backend.
- next-intl **sin idioma en la URL**: se lee de la cookie `NEXT_LOCALE` y, si falta o no es `es` ni `en`, se usa `en`. La base no escribe la cookie; E8 añadirá el selector, la detección por navegador y la preferencia de la cuenta sobre este mismo punto. Alternativa: prefijo `/es` y `/en`, que duplica rutas y complica que mande el idioma de la cuenta (RF-56).
- Textos, con tres comprobaciones: una prueba compara las claves y los valores vacíos de `es.json` y `en.json`; el tipo de los mensajes se declara a next-intl, así que pedir un texto que no existe falla en `typecheck`; y dos reglas de lint impiden el texto escrito a mano. `react/jsx-no-literals` cubre el contenido directo y una regla propia, el texto dentro de condiciones y concatenaciones y en atributos de texto (`alt`, `title`, `placeholder`, `aria-label` y similares, y las propiedades de texto de los componentes propios). Alternativa descartada: señalar cualquier cadena en cualquier atributo, que obligaría a exceptuar `className`, `href` y muchos más.
- Una dirección que no existe y un error inesperado tienen su propia pantalla traducida (`not-found`, `error` y `global-error`). La última sustituye a la estructura común cuando esta falla, así que lee el idioma de la cookie en el navegador y lleva sus propios textos.
- shadcn/ui se inicializa (estilo `base-nova`) y solo se añaden los componentes que use la página. Sus componentes usan el paquete `cn`, del propio shadcn. La fuente de Google que añade su inicialización se retira: se usa la del sistema.
- Se desactiva en Next.js la generación automática de ficheros de instrucciones para agentes (`agentRules` y `experimental.agentUpgrade`): las del proyecto están en el `AGENTS.md` de la raíz.

### 5. Base de datos y configuración

- Un único `.env` en la raíz, no versionado, que leen Compose y el backend. `.env.example` lleva valores de relleno.
- El puerto de PostgreSQL se publica solo en `127.0.0.1`, con un volumen con nombre y comprobación de salud.
- Los comandos de base de datos se documentan como `docker compose …`, y para este equipo como `wsl docker compose …`. Alternativa descartada: un script que detecte WSL, que ata el repositorio a un equipo. Instalar Docker Desktop también es válido.

### 6. Pruebas y comandos

| Comando en la raíz | Qué hace |
|---|---|
| `pnpm dev` | Arranca frontend y backend |
| `pnpm build` | Construye los dos |
| `pnpm typecheck` / `pnpm lint` | Tipos / ESLint |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm test` | Jest y Vitest, sin base de datos |
| `pnpm test:e2e` | API contra la base de datos local, y Playwright con axe |
| `pnpm verify` | Todo lo anterior salvo `dev` y `format` |

- Playwright usa Chromium, Firefox y WebKit, en tamaño de escritorio y de móvil, y recorre los anchos 360, 768 y 1280. Arranca él mismo el frontend construido.
- `.prettierignore` excluye `docs/`, `openspec/`, `readme.md`, `prompts.md`, `AGENTS.md`, `CLAUDE.md` y `.claude/`.
- `.gitattributes` fija finales de línea LF, que es lo que ya tienen los ficheros versionados.

## Risks / Trade-offs

- Jest solo carga los paquetes ESM de NestJS 12 desde CommonJS con la opción `--experimental-vm-modules` de Node (comprobado al implementar; sin ella falla) → la opción va en los comandos de prueba del backend. Al ser una función experimental, una actualización de Node o de Jest puede romperla; la alternativa sería NestJS 11 o cambiar de ejecutor de pruebas.
- WSL detiene la distribución a los pocos segundos de quedar sin procesos y con ella la base de datos (comprobado al implementar) → en este equipo la base de datos se arranca con `wsl docker compose up`, en primer plano y en su propia terminal, que mantiene WSL activo. No se cambia la configuración de WSL del equipo. La conexión desde Windows por `127.0.0.1` funciona.
- Las comprobaciones de axe no demuestran todo WCAG 2.1 AA → cada pantalla necesita además revisión manual con teclado y lector de pantalla.
- Los motores de Playwright no equivalen a las dos últimas versiones de cada navegador; Edge se cubre solo a través de Chromium → recorrido manual antes de la demo (M-5).
- Fijar versiones anteriores a las más nuevas obligará a actualizar más adelante → se acepta a cambio de compatibilidad.
- El lint no sigue el texto guardado antes en una variable ni conoce las propiedades de texto de componentes nuevos → al crear uno, se añaden a la regla; el resto queda para la revisión.
- ESLint 9 ya no tiene soporte → pasar a la 10 cuando la admitan los complementos de React.
- Playwright no emula un móvil con Firefox → ese caso solo reproduce el tamaño de pantalla y el uso táctil.

## Open Questions

- Cómo llegan al backend las peticiones del frontend con sesión (mismo origen mediante reenvío, o CORS). Se decide en E1.
- Cómo transporta un enlace compartido el idioma del autor, al no ir el idioma en la URL (RF-45). Se decide en E6.
