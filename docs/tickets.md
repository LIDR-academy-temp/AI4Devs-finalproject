# Tickets de trabajo · Reponé a tiempo (MVP)

> Tickets derivados de [`historias.md`](historias.md). Cada uno cuelga de una historia y trae lo necesario para hacerlo de punta a punta sin volver a preguntar.
> **Stack:** Go 1.24 · `net/http` + `chi` · PostgreSQL 16 · `pgx` + `sqlc` · migraciones con `goose` · React 19 + Vite + TypeScript en el front.
> **Estimación** en story points (Fibonacci). Referencia de calibración: **1 punto ≈ 1 hora** de trabajo de una persona con asistencia de IA, incluidos los tests. **Definition of Done común a todos:** código revisado en un PR, tests en verde en CI (uno por criterio, con el nombre de la historia), sin errores de lint, y documentación al día (OpenAPI, historias o ADR, según el caso).

## Backlog completo

| ID | Tipo | Título | Historia | Prioridad | Hito | Puntos (MVP completo) | Corte del máster (h) | Depende de |
|---|---|---|---|---|---|---|---|---|
| T-OPS-01 | Infra | Repo, Makefile, CI (incluye "toda ruta del router está en el contrato"), Dockerfile, Fly con `release_command` y `/healthz` | — | M | A | 5 | 2 | — |
| T-DB-01 | Base de datos | Esquema inicial | HU-02, HU-04, HU-05, HU-07, HU-08, HU-13 | M | A | 8 | 3 | T-OPS-01 |
| T-BE-00 | Backend | Entrar y salir, sesiones, límite de intentos, roles y comando de consola para cuentas | HU-01 | M | A | 3 | 2 | T-DB-01 |
| T-BE-03 | Backend | Clientes y mascotas: alta, edición, búsqueda (`/customers/search`), teléfono normalizado (`/phones/normalize`), aceptaciones con respaldo, alta y baja de avisos (`/consent-events`) y sorteo del grupo de control | HU-02, HU-13 | M | A | 5 | 3 | T-DB-01 |
| T-BE-04 | Backend | Productos y tabla de gramos (superposición, huecos, rango abierto) | HU-04 | M | A | 3 | 1 | T-DB-01 |
| T-BE-01 | Backend | Registrar una venta: cobertura por mascota, arrastre confirmado, orden de eventos, idempotencia | HU-05, HU-03 | M | A | 13 | 5 | T-BE-03, T-BE-04 |
| T-BE-02 | Backend | Avisos del día y registro de avisado o descartado | HU-07 | M | A | 3 | 2 | T-BE-01 |
| T-BE-06 | Backend | Panel de efecto: cohorte, bootstrap por cliente, tres estados, plata solo confirmada, riesgo | HU-08 | M | A | 8 | 2 | T-BE-02 |
| T-BE-12 | Full stack | Configuración del local (margen, precio de referencia, fecha de cierre, grupo de control y su liberación con `/settings/release-holdout`, texto de consentimiento) | HU-15 | M | B | 3 | — | T-BE-00 |
| T-FE-00 | Frontend | Base de la SPA: rutas, entrada, `lib/api.ts`, manejo de errores y roles | HU-01 | M | A | 3 | 1 | T-BE-00 |
| T-FE-02 | Frontend | Clientes y mascotas (aceptación del tratamiento y de avisos, con texto y medio) | HU-02, HU-03 | M | A | 5 | 2 | T-BE-03 |
| T-FE-03 | Frontend | Catálogo con carga manual de la tabla | HU-04 | M | A | 3 | 1 | T-BE-04 |
| T-FE-04 | Frontend | Nueva venta (peso editable, gramos en línea, pregunta de arrastre, desglose del total) | HU-05 | M | A | 5 | 2 | T-BE-01 |
| T-FE-01 | Frontend | Pantalla "Avisos del día" con botón de WhatsApp | HU-07 | M | A | 5 | 2 | T-BE-02 |
| T-FE-05 | Frontend | Panel de efecto y clientes en riesgo | HU-08 | M | A | 3 | 1 | T-BE-06 |
| T-DATA-01 | Datos | Datos de ejemplo **inventados**, con un piloto simulado para que el panel muestre los tres estados | — | M | A | 2 | 1 | T-BE-01 |
| T-BE-05 | Full stack | Recalcular desde hoy: ajuste de gramos, cambio de peso y baja de mascota (back y pantallas), con `sale_recalcs` | HU-06, HU-02 | M | B | 5 | — | T-BE-01 |
| T-BE-10 | Full stack | Corregir y borrar la última venta, restaurando desde `sale_recalcs` | HU-12 | M | B | 5 | — | T-BE-05 |
| T-BE-07 | Full stack | Privacidad: pantalla de baja y nuevo consentimiento, exportar, borrar datos, comando de retención y aviso si deja de correr | HU-13 | M | B | 5 | — | T-BE-03 |
| T-BE-08 | Full stack | Demanda prevista | HU-09 | M | B | 3 | — | T-BE-01 |
| T-OPS-02 | Infra | Restauración de la base probada (con los borrados vueltos a aplicar), máquina programada de retención, modo demo con `server go-live` y checklist legal visible en el sistema | HU-13, HU-15 | M | B | 2 | — | T-BE-07 |
| T-BE-11 | Full stack | Importación CSV con vista previa y declaración de respaldo | HU-14 | S | — | 5 | — | T-BE-03 |
| T-BE-09 | Full stack | Tabla con foto: extracción, controles y pantalla de revisión, más el eval | HU-10 | S | — | 8 | — | T-BE-04 |
| T-QA-01 | QA | E2E del flujo principal (Playwright) | HU-01, HU-05, HU-07 | S | A | 3 | 1 | T-FE-01 |
| T-FE-06 | Full stack | Editar la plantilla del mensaje | HU-11 | C | — | 2 | — | T-BE-02 |

**Totales del MVP completo:** Must **97 puntos (≈ 97 h)** · Should 16 · Could 2. Es lo que hace falta para el **piloto con datos reales** del PRD §4, no para el máster.

## Corte del máster (≈ 30 h)

El proyecto final del máster estima **unas 30 horas** de dedicación. El backlog completo no entra, así que la entrega del máster es un **corte de ≈ 31 h** (columna "Corte del máster"): el flujo principal de punta a punta, **solo con datos inventados**, con tests unitarios, de integración y un E2E, desplegado en Fly.io. Todo lo demás es el **Hito B** y se construye después del máster, antes de cargar datos reales.

**Dos hitos:**
- **Hito A · entrega del máster (≈ 31 h):** cargar clientes y productos, vender, avisar por WhatsApp y ver el panel de efecto en versión simplificada, sobre un piloto simulado con datos inventados.
- **Hito B · antes del piloto con datos reales:** el resto de los tickets Must (recálculos, corrección de ventas, privacidad completa, roles, configuración, demanda prevista, operación) y lo que se recortó dentro de los tickets del Hito A. **Sin el Hito B no se cargan datos reales de clientes**: la compuerta es la tabla de verificación de privacidad de [`arquitectura.md`](arquitectura.md) §6, con todos sus tests en verde, y el paso se hace con `server go-live`. Hasta entonces la instalación muestra el cartel de modo demo.

**Qué se recorta dentro de cada ticket del Hito A** (va al Hito B):

| Ticket | En el máster | Queda para el Hito B |
|---|---|---|
| T-OPS-01 | Repo, Makefile, CI con lint y tests, Dockerfile y despliegue en Fly con `/healthz` | El chequeo de CI "toda ruta del router está en el contrato" |
| T-DB-01 | Las 13 tablas y sus restricciones, con los tests de las restricciones que usa el Hito A | Tests de las restricciones de funciones del Hito B (baja de mascotas, `sale_recalcs`) |
| T-BE-00 | Entrar y salir, sesiones, límite de intentos y `server user create` | Roles (dueño y empleado), reset y desactivación de cuentas |
| T-BE-03 | Alta, edición y búsqueda; teléfono normalizado; aceptación del tratamiento y de avisos con medio y versión; baja de avisos; sorteo del grupo de control | Edición de mascotas fuera del alta (cambio de peso y baja: T-BE-05) |
| T-BE-04 | Productos y tabla de gramos manual con sus validaciones | — |
| T-BE-01 | Venta con cálculo, cobertura por mascota, gramos en línea (`grams_required`), última compra inicial, orden de eventos e idempotencia | La **pregunta de arrastre**: en el máster nunca se arrastra (es la respuesta por defecto, "No, se le terminó", del [ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)); los tests de propiedades y de concurrencia |
| T-BE-02 | Avisos del día, avisado y descartado | — |
| T-BE-06 | Panel **simplificado**: bolsas y tasa de venta no perdida de cada grupo, la diferencia en puntos marcada siempre como **"provisorio"**, y clientes en riesgo | Bootstrap por cliente, intervalo del 95 %, tres estados, efecto mínimo y plata atribuible ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)) |
| T-FE-00, T-FE-02, T-FE-03, T-FE-04, T-FE-01, T-FE-05 | Las pantallas de lo anterior, pensadas para celular | Pantallas de roles y de la pregunta de arrastre |
| T-DATA-01 | Datos inventados con un piloto simulado | — |
| T-QA-01 | Un E2E del flujo principal: entrar → cargar cliente → vender → ver el aviso → marcar avisado | — |

**Por qué este corte y no otro:**
- **Mantiene la propuesta de valor visible:** se vende, se avisa y se ve el efecto contra el grupo de control (aunque sin intervalo).
- **Lo que se recorta es seguro de recortar con datos inventados:** los derechos del cliente (exportar, borrar, retención), los roles y la restauración solo importan con datos reales, y el paso a datos reales está bloqueado hasta el Hito B.
- **No obliga a cambiar el diseño:** el esquema se crea completo, y lo que se agrega en el Hito B se suma sin migraciones que rompan nada.

**Orden de construcción del Hito A (esqueleto que camina primero):** T-OPS-01 → T-DB-01 → T-BE-00 → T-FE-00 → T-BE-03 → T-FE-02 → T-BE-04 → T-FE-03 → T-BE-01 → T-FE-04 → T-BE-02 → T-FE-01 → T-DATA-01 → T-BE-06 → T-FE-05 → T-QA-01.

**Si el tiempo no alcanza ni para el corte:** se recorta en este orden T-QA-01 (se reemplaza por una prueba manual documentada), T-FE-05 y T-BE-06 (el panel se muestra solo con los datos simulados por consulta) y la normalización del teléfono queda con los casos básicos. Nunca se recortan los filtros de consentimiento y grupo de control de Avisos del día.

**Relación con H0:** el Hito A se construye igual, porque es la entrega académica con datos inventados. El **piloto con datos reales** (Hito B y fase 1 del PRD §4) solo arranca si las entrevistas de H0 dan el resultado esperado.

**Definition of Ready:** los 4 tickets detallados abajo son los del esqueleto principal, y cada uno indica qué entra en el corte del máster. Cada uno de los demás se detalla con el mismo formato (contexto, alcance, errores, criterios, tests) **antes de empezarlo**; la historia y el modelo de datos ya fijan sus reglas.

---

## T-DB-01 · Esquema inicial

**Tipo:** base de datos · **Historias:** HU-02, HU-04, HU-05, HU-07, HU-08, HU-13 · **Prioridad:** Must · **Estimación:** 8 puntos · **Depende de:** T-OPS-01
> **Corte del máster (3 h):** se crean las 13 tablas completas; se testean las restricciones que usa el Hito A. Las de funciones del Hito B (baja de mascotas, `sale_recalcs`) se testean en el Hito B.


### Contexto
Todas las funcionalidades del MVP se apoyan en estas tablas. Cuatro decisiones de producto tienen que quedar en el esquema: **una venta puede ser para varias mascotas** y la cobertura se lleva **por mascota**, con una sola bolsa activa por mascota ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)); **cada producto tiene una tabla de gramos por rango de peso**; cada cliente se sortea **una vez** al grupo de control y cada venta guarda su **fecha de medición inmutable** ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)); y los clientes tienen **consentimiento con respaldo, baja y borrado** ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)).

### Alcance
Migraciones `goose` en `backend/db/migrations/`, con `-- +goose Up` y `-- +goose Down` reversibles, para `users`, `sessions`, `customers`, `consent_events`, `pets`, `pet_overrides`, `products`, `feeding_ranges`, `sales`, `sale_pets`, `sale_recalcs`, `notices` y `settings` (con su fila inicial: plantillas y texto de consentimiento por defecto, `holdout_percent = 50`, `margin_percent = 25`). El detalle de cada columna y restricción está en [`modelo-datos.md`](modelo-datos.md).

Índices: `sales(replenish_on)`, `sales(target_on)`, `sales(customer_id, sold_on)`, `pets(customer_id)`, **`UNIQUE sale_pets(pet_id) WHERE left_on IS NULL`** y `UNIQUE notices(sale_id, coverage_version)`.

### Fuera de alcance
- Las reglas que cruzan tablas (mascota del cliente, especie del producto, aviso solo sobre bolsas pendientes, huecos en la tabla, orden de los eventos): van en la aplicación.
- Datos de ejemplo (T-DATA-01).

### Detalle técnico
- Plata en **centavos** (`bigint`) y alimento en **gramos** (`integer`), nunca `float`.
- `numrange` con límites `[)`; el superior puede ser infinito (`[40,)`); `CHECK (NOT lower_inf(weight_range))`.
- La restricción de exclusión necesita `CREATE EXTENSION IF NOT EXISTS btree_gist;`.
- `customers.phone`: `UNIQUE` y `CHECK (phone IS NOT NULL OR anonymized_at IS NOT NULL)`.
- `consent_events`: `CHECK (kind = 'notices_revoked' OR text_version IS NOT NULL)`.
- `notices`: `CHECK ((outcome = 'dismissed') = (dismiss_reason IS NOT NULL))`.
- `settings`: `CHECK (id = 1)`, `CHECK (holdout_percent BETWEEN 0 AND 50)`, `CHECK (margin_percent BETWEEN 0 AND 100)`.
- Después de migrar, `make sqlc` regenera `backend/internal/db/`.

### Criterios de aceptación
- **Given** una base vacía, **When** corro `goose up`, **Then** se crean todas las tablas; **And** `goose down` hasta cero las borra sin errores.
- **Given** un producto con un rango `[1, 5)`, **When** inserto `[4, 10)` para el mismo producto, **Then** la base lo rechaza; **And** `[10,)` se acepta.
- **Given** una mascota, **When** intento guardarla con peso `0`, **Then** la base lo rechaza.
- **Given** un cliente sin teléfono y sin `anonymized_at`, **When** lo inserto, **Then** la base lo rechaza; **And** dos clientes borrados sin teléfono conviven.
- **Given** una mascota con ventas, **When** intento borrarla, **Then** la base lo rechaza (se da de baja, no se borra).
- **Given** una mascota con una bolsa activa, **When** inserto otra fila activa de `sale_pets` para ella, **Then** la base lo rechaza.
- **Given** un aviso para una venta y una versión de cobertura, **When** registro otro para la misma venta y la misma versión, **Then** la base lo rechaza; **And** para la misma venta con otra versión, lo acepta.
- **Given** un descarte sin motivo, o un motivo fuera de la lista, **When** lo inserto, **Then** la base lo rechaza.
- **Given** dos ventas con el mismo `client_request_id`, **When** inserto la segunda, **Then** la base la rechaza.

### Tests
Integración en Go contra PostgreSQL real (`testcontainers-go`): uno por criterio, cada restricción vista fallar con un dato inválido.

---

## T-BE-01 · Registrar una venta: cobertura por mascota, arrastre confirmado, orden de eventos, idempotencia

**Tipo:** backend · **Historias:** HU-05, HU-03 · **Prioridad:** Must · **Estimación:** 13 puntos · **Depende de:** T-BE-03, T-BE-04
> **Corte del máster (5 h):** cálculo, cobertura por mascota, gramos en línea, última compra inicial, orden de eventos e idempotencia. **Sin pregunta de arrastre:** la vista previa no devuelve `carry_question` y `carry_confirmed` se ignora (nunca se arrastra, que es la respuesta por defecto del [ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)). Los tests de propiedades y de concurrencia pasan al Hito B; se mantienen los unitarios de `replenish` y los de integración de la tabla de errores.


### Contexto
Es el corazón del producto: cada venta deja calculada la fecha en que se termina la bolsa y su fecha de medición, y puede cambiar las bolsas anteriores de esas mascotas ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)). De esas fechas dependen los avisos, el panel y la demanda prevista.

### Alcance
Endpoint **`POST /api/v1/sales`**, con sesión. Además, **`POST /api/v1/sales/preview`** con el mismo cuerpo: no guarda nada y devuelve el cálculo, si corresponde preguntar por el arrastre (`carry_question` con el remanente y el consumo observado) y qué mascotas necesitan gramos. La pantalla llama primero a la vista previa y después registra.

Pedido:
```json
{
  "client_request_id": "6f1c2a7e-3b0d-4c1e-9a55-0c2f4b8e9d10",
  "customer_id": 12,
  "product_id": 4,
  "bags": 1,
  "pet_ids": [31, 32],
  "pet_weights_kg": { "31": 21.5 },
  "pet_grams": { "32": 150 },
  "carry_confirmed": false,
  "sold_on": "2026-12-05",
  "total_cents": 4590000,
  "is_initial": false
}
```
- `client_request_id` (obligatorio): lo genera la pantalla por cada intento. Si ya existe con los mismos datos, `200` con la venta existente; con otros datos, `409`.
- `pet_weights_kg` (opcional): pesos corregidos en el mostrador; se guardan antes de calcular. No hace falta recalcular otra bolsa: la bolsa activa de esa mascota es justamente la que esta venta reemplaza.
- `pet_grams` (opcional): gramos para mascotas sin rango ni ajuste; se guardan en `pet_overrides`.
- `carry_confirmed` (opcional, `false`): `true` solo si el dueño respondió "Sí, le queda".
- `sold_on` y `total_cents` (opcionales): por defecto, hoy en `America/Argentina/Buenos_Aires` y `bags × precio actual`.
- `is_initial` (opcional, `false`): `true` para la última compra de HU-03.

Respuesta `201 Created`:
```json
{
  "id": 87, "customer_id": 12, "product_id": 4, "bags": 1, "pet_ids": [31, 32],
  "sold_on": "2026-12-05", "unit_price_cents": 4590000, "total_cents": 4590000,
  "carried_grams": 0, "daily_grams_total": 400, "days": 37, "replenish_on": "2027-01-11",
  "updated_sales": [ { "id": 61, "replenish_on": "2027-02-02", "active": true } ]
}
```
La respuesta no expone `target_on` ni si el cliente está en el grupo de control.

### Regla de cálculo
La **planificación** (qué bolsas se tocan y cómo) y el **cálculo** viven en el paquete puro `replenish`, sin base ni HTTP:
1. Gramos por mascota: ajuste de `pet_overrides` para (mascota, producto); si no, el rango de `feeding_ranges` que contiene su peso; si no hay y no vino en `pet_grams` → `grams_required`.
2. **Orden de eventos:** `sold_on` ≥ la última venta de cada mascota y ≥ el `calc_from` de sus bolsas activas; si no, error `sold_on`.
3. Para cada bolsa activa A que comparte mascotas con B (todo en enteros):
   - `remanente = max(0, A.grams_at_calc − (B.sold_on − A.calc_from) × A.daily_grams_total)`;
   - se guarda el estado de A en `sale_recalcs` (`cause = new_sale`, `cause_sale_id = B`, incluido su `coverage_version`);
   - las mascotas en común reciben `left_on = B.sold_on`, `left_reason = new_sale`, `left_by_sale_id = B`, y `A.coverage_version` sube en 1;
   - si a A le quedan mascotas: `A.calc_from = B.sold_on`, `A.grams_at_calc = remanente`, nuevo `daily_grams_total` y `replenish_on`;
   - si A queda cerrada, mismo producto y `remanente > 20 % de los gramos de A`: hay pregunta de arrastre; solo con `carry_confirmed = true`, `B.carried_grams += remanente`.
4. `B.grams_at_calc = bags × bag_grams + carried_grams`; `days = ⌊grams_at_calc ÷ daily_grams_total⌋`; `replenish_on = sold_on + days`; **`target_on = replenish_on`**.

**Transacción:** bloquea las filas de `pets` involucradas **ordenadas por id** (`SELECT … FOR UPDATE`), después las bolsas activas; inserta todo; si choca con el índice único de bolsa activa o con `client_request_id`, hace rollback y responde según corresponda.

### Errores
| Caso | Respuesta |
|---|---|
| Falta un campo obligatorio, `bags ≤ 0` o `pet_ids` vacío | `422` con el campo que falla |
| Cliente, producto o mascota inexistente | `422` con el campo (es un dato del cuerpo, no la URL) |
| Una mascota no es del cliente, no es de la especie del producto o está dada de baja | `422` · `pet_ids` con el motivo |
| Una mascota sin ajuste ni rango, sin `pet_grams` | `422` · `code: grams_required` · `pets: [32]` |
| `sold_on` futura, o anterior al último evento de alguna mascota | `422` · `sold_on` ("primero corregí la venta del día …") |
| `total_cents` negativo, peso ≤ 0 | `422` |
| Cliente con los datos borrados | `422` · `customer_id` |
| `client_request_id` repetido con otros datos | `409` |
| Sin sesión | `401` |

### Fuera de alcance
Editar y borrar ventas (T-BE-10). El recálculo por cambio de peso fuera de una venta, por ajuste o por baja (T-BE-05).

### Criterios de aceptación
Los de HU-05 y HU-03, más:
- **Given** un pedido válido, **When** lo envío, **Then** recibo `201` y la venta, sus filas en `sale_pets`, los `sale_recalcs` y los cambios en otras bolsas están en la base.
- **Given** un pedido con una mascota de otro cliente, **When** lo envío, **Then** recibo `422` y no se guarda nada.
- **Given** el mismo `client_request_id` dos veces con los mismos datos, **When** envío el segundo, **Then** recibo `200` con la misma venta y en la base hay una sola; **And** con otros datos, `409`.
- **Given** dos pedidos simultáneos para la misma mascota sin bolsa activa, **When** se procesan, **Then** uno se guarda y el otro recibe un error, y la mascota queda con una sola bolsa activa.

### Tests
- **Unitarios de `replenish`** (tabla de casos): 50 días; 37 días; 2 bolsas → el doble; arrastre confirmado (día 35 → día 100) y no confirmado (día 85 y consumo observado 428 g); sin pregunta con remanente ≤ 20 %; sin arrastre de otro producto; superación parcial (día 10 → día 83); remanente nunca negativo; borde de rango; rango abierto.
- **Propiedades de la planificación:** para secuencias de ventas generadas al azar, siempre una sola bolsa activa por mascota y el remanente nunca crece.
- **De integración** del handler con `httptest` y base real: cada fila de la tabla de errores, el caso feliz, la idempotencia, la concurrencia (dos goroutines) y la transacción que no deja nada a medias.

### Documentación
Endpoint al día en `docs/api/openapi.yaml`.

---

## T-BE-02 · Avisos del día y registro de avisado o descartado

**Tipo:** backend · **Historia:** HU-07 · **Prioridad:** Must · **Estimación:** 3 puntos · **Depende de:** T-BE-01
> **Corte del máster (2 h):** completo.


### Contexto
Es lo que el dueño abre todos los días. Tiene que respetar el consentimiento, el grupo de control y la zona horaria, y no dejar registrar avisos sobre bolsas que no corresponden.

### Alcance
- **`GET /api/v1/notices/pending`**: bolsas según la regla de "Avisos del día" de [`modelo-datos.md`](modelo-datos.md) §3, con `today` de un reloj inyectable. Cada ítem trae `sale_id`, `coverage_version`, `replenish_on`, cliente (id, nombre, teléfono), mascotas **activas** de la bolsa, producto, `days_left` y `message` armado con la plantilla que corresponde (`notice_template` u `overdue_template`). Además `holdout_customers`: cuántos clientes están en el grupo de control.
- **`POST /api/v1/notices`**: `{ "sale_id": 87, "coverage_version": 1, "outcome": "sent" }` o `{ …, "outcome": "dismissed", "dismiss_reason": "no_longer_comes" }`. Guarda `coverage_version`, `user_id`, `created_at` y `created_on` (fecha argentina). Bloquea la venta (`FOR UPDATE`) mientras valida.

### Errores
| Caso | Respuesta |
|---|---|
| La venta no existe | `404` |
| Ya hay aviso o descarte para esa venta y esa versión de cobertura | `409` |
| La venta no está pendiente (cliente de control, sin consentimiento vigente o borrado; venta no activa; fuera de la ventana), o `coverage_version` no es la actual de la bolsa | `422` · `sale_id`: "esta bolsa no está en los avisos del día" |
| `outcome` inválido, o `dismiss_reason` faltante o fuera de la lista | `422` |
| Sin sesión | `401` |

### Criterios de aceptación
Los de HU-07, más:
- **Given** un reloj fijado a las 23:30 del día 9 en Argentina (02:30 del día 10 en UTC), **When** pido los avisos, **Then** "hoy" es el día 9; **And** un aviso registrado en ese momento queda con `created_on` = día 9.

### Tests
Integración con base real y reloj inyectado: cada borde de la ventana (−8, −7, +3, +4), consentimiento, baja, borrado, grupo de control, venta superada y superada en parte (vuelve a aparecer por la mascota que queda), cambio de peso después del aviso (no vuelve a aparecer), y cada fila de la tabla de errores. Unitarios del armado del mensaje (una, dos y tres mascotas; vencida y no vencida; tildes y ñ).

---

## T-FE-01 · Pantalla "Avisos del día" con botón de WhatsApp

**Tipo:** frontend · **Historia:** HU-07 · **Prioridad:** Must · **Estimación:** 5 puntos · **Depende de:** T-BE-02
> **Corte del máster (2 h):** completo.


### Contexto
Es la pantalla que el dueño abre todos los días: si no es rápida y clara en el celular, el producto no se usa (métrica de uso diario del PRD). Es la pantalla de inicio después de entrar.

### Alcance
Ruta **`/avisos`** en `frontend/src/pages/avisos/`, que consume `GET /api/v1/notices/pending` y `POST /api/v1/notices` a través de `lib/api.ts`.

Cada fila muestra: nombre del cliente, mascotas, producto y **cuándo se termina** ("se terminó hace 2 días", "hoy", "en 3 días"). Las vencidas se distinguen visualmente. Arriba, una línea discreta: "48 clientes en el grupo de control".

### Botones
- **WhatsApp:** abre `https://wa.me/<teléfono sin +>?text=<message codificado con encodeURIComponent>` en una pestaña nueva. **No** marca el aviso como enviado.
- **Avisado:** registra `outcome: sent` con el `coverage_version` de la fila.
- **Descartar:** muestra la lista fija de motivos ("ya no viene", "compra en otro lado", "otro") y registra `outcome: dismissed`. No hay campo de texto.

### Estados
- **Cargando:** esqueleto de filas.
- **Vacío:** "No hay avisos para hoy 🎉".
- **Error de red:** mensaje y botón "Reintentar".
- Al tocar "Avisado" o "Descartar", la fila sale de la lista enseguida. Si el `POST` falla, vuelve a aparecer con un mensaje de error.

### Diseño
- Pensado para celular: funciona en **375 px** de ancho sin scroll horizontal (RNF-01).
- Botones de al menos 44 × 44 px.

### Fuera de alcance
Editar la plantilla (HU-11) y el envío automático por la API de WhatsApp (no-alcance del PRD).

### Criterios de aceptación
Los de HU-07, más:
- **Given** una lista con un aviso vencido y uno que vence en 2 días, **When** abro la pantalla, **Then** el vencido aparece primero.
- **Given** un mensaje "Hola Ana, a Toby y Luna les queda poco…", **When** toco WhatsApp, **Then** el link lleva ese texto correctamente codificado (tildes, ñ, signos de pregunta).

### Tests
Vitest + Testing Library + MSW: armado del link; estado vacío; error con reintento; orden por urgencia; "Avisado" y "Descartar" sacan la fila y la restauran si el `POST` falla; el descarte no ofrece texto libre.
