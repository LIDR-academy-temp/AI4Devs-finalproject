# Proposal

## Why

El repositorio solo tiene documentación de producto: no hay código, ni comandos, ni forma de probar nada. Antes de implementar la primera épica hace falta una base común sobre la que cada cambio posterior añada funcionalidad ya con idiomas, accesibilidad y pruebas.

## Trazabilidad

- **Épicas:** ninguna se implementa. Se prepara la infraestructura de idiomas que usará **E8**.
- **Historias de usuario:** ninguna.
- **Requisitos funcionales (`RF-…`):** ninguno. Es una **excepción** a la regla de citarlos, aceptada expresamente para este cambio.
- **Requisitos no funcionales que la base empieza a cubrir y a comprobar:** RNF-1, RNF-2, RNF-10, RNF-11 y RNF-12. Se verifican solo sobre la página provisional; cada cambio posterior debe cumplirlos en sus pantallas.

## What Changes

- Workspace de pnpm con dos paquetes, `frontend/` (Next.js) y `backend/` (NestJS), en TypeScript.
- PostgreSQL local con Docker Compose y Prisma conectado a él, **sin modelo de datos de negocio**.
- Una comprobación de estado del servidor, que indica si puede usar la base de datos.
- Una página provisional de inicio, en español e inglés, mobile first, construida con Tailwind CSS, shadcn/ui y next-intl.
- Comandos comunes desde la raíz para arrancar, construir, comprobar tipos, lint, formato y pruebas.
- Pruebas preparadas con un ejemplo real en cada nivel: Jest (backend), Vitest (frontend), Playwright y axe.
- `.gitignore`, `.gitattributes` y un fichero de ejemplo de variables de entorno, sin secretos.
- Actualización de `AGENTS.md`: estado actual, estructura, comandos y versiones fijadas.

### Fuera del cambio

- Cualquier funcionalidad de negocio: cuentas, sesiones, inmersiones, feed, favoritos, compartir, administración y medición.
- Modelo de datos y migraciones de negocio.
- La capa de imágenes, el envío de correo, Google OAuth, Google Maps y los reproductores de vídeo.
- De E8: el selector de idioma, la elección según el navegador y el idioma guardado en la cuenta (RF-55 a RF-58, HU-68 a HU-71).
- Cómo llama el frontend al backend con sesión; se decide con E1.
- Despliegue, alojamiento e integración continua.
- `readme.md` y `prompts.md`.

## Capabilities

### New Capabilities
- `development-environment`: puesta en marcha local reproducible, comprobaciones de calidad y protección de secretos.
- `service-health`: estado del servidor y de su conexión con la base de datos.
- `web-interface`: reglas comunes de toda la interfaz web: dos idiomas, adaptación a cada pantalla, accesibilidad y navegadores.

### Modified Capabilities

Ninguna. Todavía no hay especificaciones.

## Impact

- **Código:** se crean `frontend/`, `backend/` y los ficheros de configuración en la raíz. No hay código previo que modificar.
- **API:** un único punto de comprobación de estado, sin datos de usuarios.
- **Dependencias:** las del stack de `AGENTS.md`, con versiones fijadas en `design.md`.
- **Entorno de desarrollo:** requiere activar pnpm, que no está instalado, y usar Docker, que en este equipo funciona desde WSL (Ubuntu) y no desde el PATH de Windows.
