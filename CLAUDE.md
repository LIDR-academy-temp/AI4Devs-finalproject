# CLAUDE.md

Guía para agentes de código (Claude Code, Cursor y otros vía `AGENTS.md`) que trabajan en este repositorio.

## Qué es este repo

**Reponé a tiempo**: sistema para pet shops que calcula cuándo se le termina el alimento a cada mascota, arma la lista de clientes con consentimiento a los que avisar por WhatsApp, mide el efecto de esos avisos contra un grupo de control y muestra la demanda prevista. Es el proyecto final del máster AI4Devs.

Antes de tocar código, la fuente de verdad del producto está en `docs/`:
- `docs/prd.md`: qué se construye y qué **no** (sección de no-alcance).
- `docs/historias.md`: historias con criterios Given/When/Then.
- `docs/tickets.md`: tickets con el detalle técnico.
- `docs/arquitectura.md`, `docs/modelo-datos.md` y `docs/adr/`: cómo está hecho y por qué.

## Stack

- **Backend:** Go 1.24, `net/http` + `chi`, `pgx` + `sqlc`, migraciones con `goose`. Sin framework ni ORM (ADR-0001).
- **Base de datos:** PostgreSQL 16 (Neon en producción, Docker en local).
- **Frontend:** React 19 + Vite + TypeScript + React Router. Su build se embebe en el binario de Go y se sirve desde el mismo origen que la API (ADR-0002).
- **IA en el producto:** API de Anthropic, solo para leer la tabla de alimentación desde una foto de la bolsa (ADR-0006).
- **Despliegue:** un contenedor en Fly.io; CI y CD con GitHub Actions.

## Estructura

```
backend/
  cmd/server/          # main: config, base, router, SPA embebida
  internal/<dominio>/  # auth, clock, customers, products, replenish, sales, notices, reports, privacy, extraction
  internal/http/       # handlers, middleware, mapeo de errores
  internal/db/         # GENERADO por sqlc: no se edita a mano
  db/migrations/       # goose
  db/queries/          # SQL de entrada para sqlc
  web/                 # build de la SPA (generado)
frontend/src/
  pages/  components/  lib/api.ts   # api.ts es el único punto de contacto con la API
docs/                  # PRD, historias, tickets, arquitectura, modelo de datos, ADR, api/openapi.yaml
```

El backend se organiza **por funcionalidad**, no por capa técnica. La lógica de dominio no importa nada de `net/http` ni de la base: `replenish` (cálculo y planificación de qué bolsas se tocan) es puro.

## Comandos

> Se crean junto con los primeros tickets (T-DB-01 y T-BE-01). Si un comando todavía no existe, no lo inventes: avisá.

```bash
make setup        # dependencias de Go y npm, PostgreSQL en Docker, migraciones
make dev          # back con recarga + Vite con proxy a la API
make test         # go test ./... (con testcontainers) + vitest
make lint         # golangci-lint + eslint
make build        # build del front, embebido en el binario de Go
make sqlc         # regenera internal/db después de cambiar db/queries o migraciones
make migrate-new name=<nombre>   # nueva migración de goose
go run ./backend/cmd/server user create <email>   # cuentas: no hay registro público (ADR-0009)
```

## Convenciones

- **Ramas:**
  - `main` siempre desplegable.
  - Trabajo en `feat/<ticket>-<slug>` (por ejemplo `feat/T-BE-01-registrar-venta`) o `fix/<slug>`, creadas desde `main`.
  - Las entregas del curso van en `feature/entrega-<N>-IAZ` y `final-project-IAZ`: **no commitear trabajo diario ahí**.
- **Commits:** Conventional Commits en español, en imperativo, con la primera línea de 72 caracteres o menos y el ticket en el scope cuando aplique: `feat(T-BE-01): registrar venta con fecha de reposición`. Un commit por cambio coherente; nunca mezclar refactor con funcionalidad.
- **Dinero:** siempre en centavos (`int64`), nunca `float`.
- **Fechas:** `date` para días de negocio, calculados en `America/Argentina/Buenos_Aires`; `timestamptz` en UTC para momentos. "Hoy" sale del reloj inyectable (`internal/clock`) y se pasa como parámetro: nunca `CURRENT_DATE` ni `time.Now()` en el dominio.
- **Alimento:** siempre en gramos enteros (`int`), nunca `float`.
- **Migraciones:** una vez mergeadas a `main` no se editan; se agrega una nueva.
- **SQL:** solo en `db/queries/`, siempre parametrizado. Después de cambiarlo, `make sqlc`.
- **Errores de la API:** `422` con el campo que falla para validación, `404` si no existe, `401` sin sesión, `403` si la acción es solo del dueño y `409` si choca con el estado actual (teléfono repetido, venta que ya no se puede corregir). Mensajes para el usuario en español rioplatense.

## Reglas

1. **Los criterios de las historias se convierten en tests.** Cada criterio Given/When/Then de `docs/historias.md` que toques tiene que quedar cubierto por un test cuyo nombre cite la historia (`TestHU05_BolsaCompartidaSumaConsumos`). Antes de dar un cambio por terminado, verificá que el test **falla** sin tu cambio y **pasa** con él. Si un criterio no se puede testear, decilo en vez de saltearlo.
2. **A la IA nunca se le mandan datos de clientes.** Al servicio de IA (`internal/extraction`) solo llega la foto de la bolsa: nunca nombres, teléfonos, mascotas ni ventas, tampoco en prompts, logs o mensajes de error. Esto incluye usar datos reales de clientes como ejemplos en prompts de desarrollo o en tests: usá datos inventados. Los logs y los mensajes de error nunca registran nombres ni teléfonos.
3. **Privacidad de los clientes del local ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)).** Ningún cambio puede hacer aparecer en Avisos del día o en clientes en riesgo a un cliente sin consentimiento vigente, con baja, borrado o del grupo de control; ni guardar datos personales nuevos sin pasar por el PRD; ni guardar texto libre sobre un cliente; ni borrar físicamente a un cliente (se seudonimiza); ni registrar en logs URLs con parámetros. Ninguna respuesta de la API dice qué clientes están en el grupo de control ni expone `target_on`, y `target_on` nunca se modifica después de crear la venta, con una sola excepción: corregir la venta antes de que entre en la ventana de aviso (`hoy < target_on − 3`) la vuelve a calcular ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)).
4. **Cada decisión técnica importante se registra en un ADR.** Elegir o cambiar una librería, un patrón, un servicio externo o una regla de cálculo, o cualquier cosa que alguien pueda preguntar "¿por qué está así?", lleva un archivo nuevo en `docs/adr/` con el formato de los existentes (contexto, decisión, alternativas, consecuencias) y una fila en `docs/adr/README.md`. Si la decisión contradice un ADR existente, **no lo edites**: escribí uno nuevo que lo reemplace y proponelo antes de implementarlo.

## Antes de cerrar un cambio

- `make lint` y `make test` en verde.
- Si cambió un endpoint: `docs/api/openapi.yaml` al día en el mismo commit.
- Si cambió el comportamiento: `docs/historias.md` (y el PRD si cambia el alcance) al día en el mismo commit.
- Nada del **no-alcance** del PRD (pagos, API de WhatsApp, integración con el punto de venta, multi-local, stock, alimentación mixta) entra sin que el dueño del proyecto lo pida.
