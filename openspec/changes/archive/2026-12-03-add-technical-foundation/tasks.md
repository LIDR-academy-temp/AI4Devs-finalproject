# Tasks

## 1. Raíz del repositorio

- [x] 1.1 Activar pnpm 11 con corepack (si pide permisos de administrador, pedírselo al usuario) y fijarlo en `packageManager`; verificar que `pnpm --version` devuelve una 11.x
- [x] 1.2 Crear `package.json`, `pnpm-workspace.yaml` y `tsconfig.base.json` con las versiones del diseño; verificar que `pnpm install` termina sin errores
- [x] 1.3 Crear `.gitignore` y `.gitattributes`; verificar con `git check-ignore` que se excluyen `.env`, `node_modules`, salidas generadas, informes de pruebas y `backend/uploads/`, que `.env.example` no se excluye y que los ficheros ya versionados no aparecen modificados
- [x] 1.4 Configurar Prettier con `.prettierignore` y la base de ESLint; verificar que `pnpm format` no modifica `docs/`, `openspec/`, `readme.md`, `prompts.md`, `AGENTS.md`, `CLAUDE.md` ni `.claude/`

## 2. Base de datos local

- [x] 2.1 Crear `docker-compose.yml` con PostgreSQL 18, volumen con nombre, comprobación de salud y puerto solo en `127.0.0.1`, y `.env.example` sin secretos; verificar que arranca desde WSL y que el puerto responde desde Windows
- [x] 2.2 Verificar la persistencia: crear un dato de prueba, detener y arrancar el contenedor, comprobar que sigue y borrarlo

## 3. Backend

- [x] 3.1 Crear la aplicación NestJS 12 en CommonJS con Jest y TypeScript estricto; verificar que una prueba que carga el módulo principal pasa. Si Jest no puede cargar NestJS 12, parar y consultar
- [x] 3.2 Añadir la lectura y validación de la configuración; verificar con pruebas que sin la dirección de la base de datos, o con una no válida, el arranque falla nombrando el valor
- [x] 3.3 Configurar Prisma 7.10 sin modelos, con salida generada no versionada; verificar que el cliente se genera y el backend compila
- [x] 3.4 Implementar `GET /api/health`; verificar con pruebas unitarias los casos disponible, base de datos caída o sin respuesta a tiempo, recuperación y ausencia de información interna
- [x] 3.5 Añadir la prueba de extremo a extremo de la API con la base de datos local; verificar que pasa con ella arrancada y que, detenida, el servidor sigue en marcha y responde 503
- [x] 3.6 Configurar ESLint del backend y sus comandos; verificar que `typecheck`, `lint`, `test` y `build` pasan en `backend/`

## 4. Frontend

- [x] 4.1 Crear la aplicación Next.js 16 con App Router, TypeScript estricto, Tailwind CSS 4 y shadcn/ui; verificar que `build` pasa
- [x] 4.2 Configurar next-intl sin idioma en la URL, con la cookie `NEXT_LOCALE` e inglés por defecto, y los mensajes `es` y `en`; verificar con pruebas de Vitest los casos español, inglés, sin cookie y valor no admitido
- [x] 4.3 Crear la página provisional de inicio, mobile first, con título y atributo de idioma traducidos; verificar con una prueba de componente en los dos idiomas
- [x] 4.4 Añadir la prueba de claves de traducción y la regla contra texto suelto en JSX; verificar que ambas fallan al provocar cada caso y pasan al deshacerlo
- [x] 4.5 Configurar ESLint del frontend y sus comandos; verificar que `typecheck`, `lint`, `test` y `build` pasan en `frontend/`

## 5. Pruebas en navegador

- [x] 5.1 Configurar Playwright con Chromium, Firefox y WebKit en escritorio y móvil; verificar que las pruebas de la página en los dos idiomas pasan en todos
- [x] 5.2 Añadir las pruebas a 360, 768 y 1280 px sin desplazamiento horizontal ni contenido cortado; verificar que pasan y que fallan con un elemento más ancho que la pantalla
- [x] 5.3 Añadir el análisis con axe de niveles A y AA (2.0 y 2.1); verificar que pasa en los dos idiomas y que falla con un incumplimiento provocado
- [x] 5.4 Revisar a mano la página con teclado a 360 px y anotar el resultado en el resumen de la implementación

## 6. Comandos comunes y documentación

- [x] 6.1 Definir en la raíz los comandos de la tabla del diseño; verificar que `pnpm verify` termina sin errores y que `pnpm dev` levanta frontend y backend
- [x] 6.2 Actualizar `AGENTS.md` (estado actual, estructura, versiones fijadas, requisitos previos, puesta en marcha y comandos, y quitar «comandos» de lo pendiente); verificar que cada comando documentado funciona tal como está escrito

## 7. Comprobación final

- [x] 7.1 Copiar a un directorio temporal limpio solo los ficheros versionables, seguir los pasos de `AGENTS.md` y verificar que se instala, arranca y pasa `pnpm verify`
- [x] 7.2 Verificar que `git status` no muestra secretos, dependencias ni salidas generadas, y que `openspec validate add-technical-foundation --strict` pasa

## 8. Correcciones tras la verificación

- [x] 8.1 Crear las páginas de dirección inexistente y de error inesperado (incluido el fallo de la estructura común) con textos en los dos idiomas; verificar con pruebas de componente y, para la dirección inexistente, en navegador (idioma, título, vuelta al inicio, anchos y axe)
- [x] 8.2 Comprobar el error inesperado con la aplicación construida, provocándolo en una copia temporal; verificar que el aviso sale en el idioma guardado
- [x] 8.3 Declarar a next-intl el tipo de los mensajes; verificar que pedir un texto inexistente hace fallar `typecheck` y lo nombra
- [x] 8.4 Ampliar el lint al texto dentro de condiciones y en atributos de texto, con una prueba de los casos que debe y no debe señalar; verificar que `pnpm lint` y la prueba pasan
- [x] 8.5 Actualizar `design.md` (comprobaciones de textos, páginas de aviso y piezas auxiliares); verificar que `pnpm verify` y `openspec validate add-technical-foundation --strict` pasan

## Workflow follow-up

- El usuario revisa los cambios y crea el commit con `/commit`.
- Verificar el cambio con `openspec-verify-change` y archivarlo.
