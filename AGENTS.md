# AGENTS.md — ScubaLog

Aplicación web para que los buceadores registren sus inmersiones, las compartan y descubran las de otros. Es el proyecto final de AI4Devs.

## Estado actual

- Solo hay documentación de producto. **Todavía no hay código.**
- El stack está elegido (ver "Stack"). El despliegue está sin decidir.
- OpenSpec está inicializado, sin especificaciones ni cambios activos.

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
docs/prd/    Producto
openspec/    Especificaciones y cambios
frontend/    (por crear) Aplicación web
backend/     (por crear) Servidor
```

El frontend y el backend van **separados, cada uno en su carpeta**.

## Stack

| Capa | Elección |
|---|---|
| Lenguaje | TypeScript en frontend y backend |
| Frontend | Next.js (React), solo como frontend; Tailwind CSS, shadcn/ui y next-intl |
| Backend | NestJS, API REST |
| Datos | PostgreSQL con Prisma |
| Autenticación | Propia: Passport para Google, contraseñas con argon2 y sesiones guardadas en la base de datos |
| Correo | Envío por SMTP (proveedor por decidir) |
| Imágenes | **Disco local del backend**, de momento; sharp para procesarlas y una librería aparte para convertir HEIC |
| Mapas y vídeo | Google Maps (búsqueda y geocodificación); reproductor incrustado de YouTube y Vimeo |
| Pruebas | Jest (backend), Vitest (frontend), Playwright (flujos `C-…`) y axe (accesibilidad) |
| Herramientas | pnpm, ESLint, Prettier y Docker Compose para la base de datos local |

- La lógica de negocio y las comprobaciones de permisos viven en el backend.
- El acceso a las imágenes pasa por una capa propia, para poder cambiar de almacenamiento sin tocar el resto.
- Las imágenes **no se sirven desde una carpeta pública**: el backend comprueba los permisos. Sin sesión solo se entrega la primera imagen de una inmersión disponible para su vista previa.
- La carpeta de imágenes subidas no se versiona.
- Cambiar o añadir una pieza relevante del stack requiere confirmación.

## Reglas de producto que no se pueden romper

- Una inmersión **privada** solo la ve su autor. **Tampoco el administrador.**
- Sin sesión solo se ve la **vista previa pública** de una inmersión compartida: título, primera imagen y país.
- Las inmersiones ocultas por moderación y las de usuarios bloqueados no se muestran a los demás, salvo al administrador desde las pantallas de administración, y nunca las privadas.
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

## Pendiente de definir

- Despliegue y alojamiento. Con las imágenes en local hará falta disco persistente.
- Proveedor de correo.
- Origen de los datos geográficos para asignar el país a puntos en el mar (RF-14).
- Comandos de instalación, arranque, pruebas y lint.
- Convenciones de código, idioma de los identificadores y cobertura de tests.
