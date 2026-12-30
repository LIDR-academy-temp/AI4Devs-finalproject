# Modelo de datos · Reponé a tiempo (MVP)

> PostgreSQL 16. Las reglas que se pueden expresar dentro de una tabla son **restricciones de la base**; las que cruzan tablas (por ejemplo, que la mascota sea del cliente) se validan en la aplicación ([ADR-0003](adr/0003-reglas-como-restricciones-de-la-base.md)).
> Convenciones: claves `bigint` autogeneradas (`GENERATED ALWAYS AS IDENTITY`); momentos en `timestamptz` (UTC); **días de negocio en `date`, calculados en `America/Argentina/Buenos_Aires`**; montos en **centavos** (`bigint`); cantidades de alimento en **gramos enteros**; nombres de tablas y columnas en inglés.
> **"Hoy" nunca sale de `CURRENT_DATE`:** la aplicación lo calcula en hora argentina y lo pasa como parámetro a todas las consultas (entre las 21 y las 24 h de Argentina, la base en UTC ya está en el día siguiente).

## 1. Diagrama

```mermaid
erDiagram
    users ||--o{ sessions : "tiene"
    users ||--o{ notices : "registra"
    users ||--o{ consent_events : "registra"
    customers ||--o{ consent_events : "da o retira"
    customers ||--o{ pets : "tiene"
    customers ||--o{ sales : "compra"
    products ||--o{ feeding_ranges : "define"
    products ||--o{ sales : "se vende en"
    pets ||--o{ pet_overrides : "ajusta"
    products ||--o{ pet_overrides : "para"
    sales ||--|{ sale_pets : "alimenta a"
    pets ||--o{ sale_pets : "come de"
    sales ||--o{ sale_recalcs : "se recalcula"
    sales ||--o{ notices : "genera"

    users {
        bigint id PK
        text email UK "NOT NULL"
        text password_hash "NOT NULL · argon2id"
        text role "NOT NULL · owner | staff"
        timestamptz disabled_at "NULL"
        timestamptz created_at "NOT NULL"
    }
    sessions {
        text token_hash PK "SHA-256 del token"
        bigint user_id FK "NOT NULL · CASCADE"
        timestamptz expires_at "NOT NULL"
        timestamptz created_at "NOT NULL"
    }
    customers {
        bigint id PK
        text name "NOT NULL"
        text phone UK "NULL solo si borrado · E.164"
        timestamptz data_accepted_at "NOT NULL"
        timestamptz consent_at "NULL"
        timestamptz opted_out_at "NULL"
        boolean holdout "NULL hasta el primer consentimiento"
        timestamptz anonymized_at "NULL"
        timestamptz created_at "NOT NULL"
    }
    consent_events {
        bigint id PK
        bigint customer_id FK "NOT NULL · CASCADE"
        text kind "NOT NULL · data_accepted | notices_granted | notices_revoked"
        text method "NOT NULL · counter | whatsapp | form | imported"
        text text_version "NULL · solo aceptaciones"
        bigint user_id FK "NOT NULL"
        timestamptz created_at "NOT NULL"
    }
    pets {
        bigint id PK
        bigint customer_id FK "NOT NULL · RESTRICT"
        text name "NOT NULL"
        text species "NOT NULL · dog | cat"
        numeric weight_kg "NOT NULL · > 0"
        date inactive_on "NULL"
        text inactive_reason "NULL · deceased | stopped_buying"
        timestamptz created_at "NOT NULL"
    }
    pet_overrides {
        bigint pet_id PK,FK "CASCADE"
        bigint product_id PK,FK "CASCADE"
        integer daily_grams "NOT NULL · > 0"
    }
    products {
        bigint id PK
        text brand "NOT NULL"
        text name "NOT NULL"
        text species "NOT NULL · dog | cat"
        integer bag_grams "NOT NULL · > 0"
        bigint price_cents "NOT NULL · >= 0"
        text feeding_source "NOT NULL · manual | ai"
        timestamptz created_at "NOT NULL"
    }
    feeding_ranges {
        bigint id PK
        bigint product_id FK "NOT NULL · CASCADE"
        numrange weight_range "NOT NULL · sin superposición"
        integer daily_grams "NOT NULL · > 0"
    }
    sales {
        bigint id PK
        bigint customer_id FK "NOT NULL · RESTRICT"
        bigint product_id FK "NOT NULL · RESTRICT"
        integer bags "NOT NULL · > 0"
        bigint unit_price_cents "NOT NULL · >= 0"
        bigint total_cents "NOT NULL · >= 0"
        date sold_on "NOT NULL"
        integer carried_grams "NOT NULL · >= 0"
        date calc_from "NOT NULL"
        integer grams_at_calc "NOT NULL · >= 0"
        integer daily_grams_total "NOT NULL · > 0"
        date replenish_on "NOT NULL · >= calc_from"
        date target_on "NOT NULL · fija tras la ventana de aviso"
        integer coverage_version "NOT NULL · default 1"
        boolean is_initial "NOT NULL"
        uuid client_request_id UK "NULL"
        timestamptz created_at "NOT NULL"
    }
    sale_pets {
        bigint sale_id PK,FK "CASCADE"
        bigint pet_id PK,FK "RESTRICT"
        integer daily_grams "NOT NULL · > 0"
        date left_on "NULL"
        text left_reason "NULL · new_sale | pet_inactive"
        bigint left_by_sale_id FK "NULL · SET NULL"
    }
    sale_recalcs {
        bigint id PK
        bigint sale_id FK "NOT NULL · CASCADE"
        text cause "NOT NULL · new_sale | weight | override | pet_inactive"
        bigint cause_sale_id FK "NULL · CASCADE"
        date applied_on "NOT NULL"
        date prev_calc_from "NOT NULL"
        integer prev_grams_at_calc "NOT NULL"
        integer prev_daily_grams_total "NOT NULL"
        date prev_replenish_on "NOT NULL"
        integer prev_coverage_version "NOT NULL"
        timestamptz created_at "NOT NULL"
    }
    notices {
        bigint id PK
        bigint sale_id FK "NOT NULL · CASCADE"
        integer coverage_version "NOT NULL · UNIQUE con sale_id"
        bigint user_id FK "NOT NULL"
        text outcome "NOT NULL · sent | dismissed"
        text dismiss_reason "NULL · no_longer_comes | buys_elsewhere | other"
        timestamptz created_at "NOT NULL"
        date created_on "NOT NULL · hora argentina"
    }
    settings {
        integer id PK "siempre 1"
        text notice_template "NOT NULL"
        text overdue_template "NOT NULL"
        text consent_text "NOT NULL"
        text consent_text_version "NOT NULL"
        integer holdout_percent "NOT NULL · 0 a 50"
        integer margin_percent "NOT NULL · 0 a 100"
        bigint reference_price_cents "NULL"
        date pilot_ends_on "NULL"
        date holdout_released_on "NULL"
        date live_since "NULL · NULL = modo demo"
        date retention_last_run_on "NULL"
    }
```

`settings` (una sola fila, [ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md): una instalación por local) guarda las plantillas del mensaje, el texto de consentimiento vigente, el porcentaje del grupo de control, el margen del local, el precio de referencia del producto (para el efecto mínimo que paga) y la fecha de cierre del piloto. La fecha de cierre no se puede adelantar una vez que empezó la medición ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md) punto 10b). También guarda tres fechas de operación: `holdout_released_on` (cuándo se liberó el grupo de control; no se puede deshacer), `live_since` (`NULL` mientras la instalación está en **modo demo**, con datos inventados; la activa `server go-live`) y `retention_last_run_on` (última corrida de la retención, para avisar si dejó de correr).

## 2. Entidades

### `users` · personas del local
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `email` | `text` | NOT NULL, UNIQUE (sin distinguir mayúsculas) | Email de acceso |
| `password_hash` | `text` | NOT NULL | Hash `argon2id`; la contraseña nunca se guarda |
| `role` | `text` | NOT NULL, `owner` \| `staff` | Solo `owner` exporta, borra datos de clientes, importa y cambia la configuración |
| `disabled_at` | `timestamptz` | NULL | Cuenta desactivada: no puede entrar y sus sesiones se borran |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |

Las cuentas se crean **solo por consola** (`server user create`); no hay registro público ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)).

### `sessions` · sesiones abiertas
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `token_hash` | `text` | PK | Hash SHA-256 del token de la cookie. Si se filtra la base, los tokens no sirven |
| `user_id` | `bigint` | FK → `users`, NOT NULL, `ON DELETE CASCADE` | |
| `expires_at` | `timestamptz` | NOT NULL | 30 días después del login |
| `created_at` | `timestamptz` | NOT NULL | |

### `customers` · clientes del pet shop
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `name` | `text` | NOT NULL, no vacío | Nombre o apodo con el que se le habla |
| `phone` | `text` | UNIQUE, E.164 móvil (`+549…`); `CHECK (phone IS NOT NULL OR anonymized_at IS NOT NULL)` | WhatsApp normalizado ([ADR-0012](adr/0012-telefonos-normalizados-con-libphonenumber.md)) |
| `data_accepted_at` | `timestamptz` | NOT NULL | Cuándo aceptó el tratamiento de sus datos (con la transferencia informada). Sin esto no se registra al cliente |
| `consent_at` | `timestamptz` | NULL | Fecha del **primer** consentimiento de **avisos**; no cambia (la usa la cohorte del piloto) |
| `opted_out_at` | `timestamptz` | NULL | Baja vigente (RF-21). Un consentimiento nuevo la vuelve a `NULL` |
| `holdout` | `boolean` | NULL hasta el primer consentimiento | **Grupo de control**, sorteado una sola vez ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)) |
| `anonymized_at` | `timestamptz` | NULL | Datos borrados a pedido o por retención (RF-22, RF-24) |
| `created_at` | `timestamptz` | NOT NULL | |

**Consentimiento vigente** = `consent_at IS NOT NULL AND opted_out_at IS NULL AND anonymized_at IS NULL`.

**Borrar los datos** ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)) es una actualización, no un borrado físico: `name = 'Cliente eliminado'`, `phone = NULL`, nombres de sus mascotas en `'—'`, se borran sus `pet_overrides` y sus `consent_events`, y `anonymized_at = now()`. Se conservan `consent_at` y `holdout` para que la medición del piloto no cambie. Es **seudonimización**: quedan fechas, montos, especie y peso atados a un id interno.

### `consent_events` · respaldo del consentimiento
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `customer_id` | `bigint` | FK → `customers`, NOT NULL, `ON DELETE CASCADE` | |
| `kind` | `text` | NOT NULL, `data_accepted` \| `notices_granted` \| `notices_revoked` | Aceptación del tratamiento, alta o baja de avisos |
| `method` | `text` | NOT NULL, `counter` \| `whatsapp` \| `form` \| `imported` | Por qué medio se obtuvo |
| `text_version` | `text` | NULL; obligatorio salvo en `notices_revoked` | Qué texto se informó |
| `user_id` | `bigint` | FK → `users`, NOT NULL | Quién lo registró |
| `created_at` | `timestamptz` | NOT NULL | |

### `pets` · mascotas de cada cliente
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `customer_id` | `bigint` | FK → `customers`, NOT NULL, `ON DELETE RESTRICT` | Los clientes no se borran físicamente |
| `name` | `text` | NOT NULL | |
| `species` | `text` | NOT NULL, `CHECK (species IN ('dog','cat'))` | Tiene que coincidir con la del producto que come |
| `weight_kg` | `numeric(5,2)` | NOT NULL, `> 0` | Para buscar el rango en la tabla; se confirma en cada venta |
| `inactive_on` | `date` | NULL | Baja de la mascota (RF-03) |
| `inactive_reason` | `text` | NULL, `deceased` \| `stopped_buying`; `CHECK ((inactive_on IS NULL) = (inactive_reason IS NULL))` | |
| `created_at` | `timestamptz` | NOT NULL | |

### `pet_overrides` · ajuste de gramos por mascota y producto
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `pet_id` | `bigint` | PK (compuesta), FK → `pets`, `ON DELETE CASCADE` | |
| `product_id` | `bigint` | PK (compuesta), FK → `products`, `ON DELETE CASCADE` | |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Gana sobre la tabla (RF-08). Se borra al cambiar el peso, salvo que el dueño lo mantenga |

### `products` · catálogo de alimentos
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `brand`, `name` | `text` | NOT NULL | Marca y variedad |
| `species` | `text` | NOT NULL, `dog` \| `cat` | |
| `bag_grams` | `integer` | NOT NULL, `> 0` | Tamaño de la bolsa **en gramos** (15 kg → `15000`); la pantalla lo muestra en kg |
| `price_cents` | `bigint` | NOT NULL, `>= 0` | Precio **actual** por bolsa; las ventas copian el valor ([ADR-0005](adr/0005-precio-copiado-y-total-en-la-venta.md)) |
| `feeding_source` | `text` | NOT NULL, `manual` \| `ai`, default `manual` | De dónde salió la tabla ([ADR-0013](adr/0013-controles-sobre-la-tabla-leida-por-ia.md)) |
| `created_at` | `timestamptz` | NOT NULL | |

### `feeding_ranges` · tabla de gramos diarios por peso
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `product_id` | `bigint` | FK → `products`, NOT NULL, `ON DELETE CASCADE` | |
| `weight_range` | `numrange` | NOT NULL, límites `[)`, `CHECK (NOT lower_inf(weight_range))` | `[5,10)`; el último puede ser abierto: `[40,)` |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Si la bolsa da un rango ("90–110 g"), el mayor |
| | | `EXCLUDE USING gist (product_id WITH =, weight_range WITH &&)` | **Sin superposiciones** (requiere `btree_gist`). Los **huecos** se rechazan en la aplicación |

### `sales` · cada venta de alimento
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `customer_id` | `bigint` | FK → `customers`, NOT NULL, `ON DELETE RESTRICT` | |
| `product_id` | `bigint` | FK → `products`, NOT NULL, `ON DELETE RESTRICT` | |
| `bags` | `integer` | NOT NULL, `> 0` | |
| `unit_price_cents` | `bigint` | NOT NULL, `>= 0` | Precio por bolsa **copiado** del producto al vender |
| `total_cents` | `bigint` | NOT NULL, `>= 0` | Total cobrado; por defecto `bags × unit_price_cents` |
| `sold_on` | `date` | NOT NULL | Fecha de la venta (hora de Argentina); no anterior al último evento de sus mascotas ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)) |
| `carried_grams` | `integer` | NOT NULL, `>= 0`, default `0` | Gramos arrastrados de la bolsa anterior, **solo si el dueño confirmó que le quedaba** |
| `calc_from` | `date` | NOT NULL | Desde cuándo corre el último cálculo |
| `grams_at_calc` | `integer` | NOT NULL, `>= 0` | Gramos que quedaban en `calc_from`. Al vender: `bags × bag_grams + carried_grams` |
| `daily_grams_total` | `integer` | NOT NULL, `> 0` | Consumo de las mascotas que siguen comiendo; en una bolsa cerrada queda el último valor |
| `replenish_on` | `date` | NOT NULL, `>= calc_from` | `calc_from + ⌊grams_at_calc ÷ daily_grams_total⌋`; es la que usa Avisos del día |
| `target_on` | `date` | NOT NULL | **Fecha de medición:** `replenish_on` al registrar la venta. Los recálculos no la tocan; una corrección de la venta la vuelve a calcular solo si todavía no entró en la ventana de aviso (`hoy < target_on − 3`) ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)) |
| `coverage_version` | `integer` | NOT NULL, default `1` | Sube cuando una mascota deja la bolsa; un aviso vale para una versión |
| `is_initial` | `boolean` | NOT NULL, default `false` | "Última compra" del alta (RF-15): no suma montos ni entra en la medición |
| `client_request_id` | `uuid` | NULL, UNIQUE | Un reintento con el mismo id y los mismos datos devuelve la venta existente; con otros datos, `409`. Es **obligatorio en `POST /sales`** (lo genera la pantalla en cada intento); admite `NULL` solo para la "última compra" inicial (`is_initial`), que se crea junto con la mascota y no pasa por ese endpoint |
| `created_at` | `timestamptz` | NOT NULL | |

Índices: `(replenish_on)`, `(target_on)`, `(customer_id, sold_on)`.

### `sale_pets` · qué mascotas comen de cada venta
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `sale_id` | `bigint` | PK (compuesta), FK → `sales`, `ON DELETE CASCADE` | |
| `pet_id` | `bigint` | PK (compuesta), FK → `pets`, `ON DELETE RESTRICT` | Las mascotas no se borran: se dan de baja |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Consumo de esta mascota en el último cálculo |
| `left_on` | `date` | NULL | Fecha en que dejó de comer de esta bolsa |
| `left_reason` | `text` | NULL, `new_sale` \| `pet_inactive`; `CHECK ((left_on IS NULL) = (left_reason IS NULL))` | |
| `left_by_sale_id` | `bigint` | NULL, FK → `sales`, `ON DELETE SET NULL` | La venta que provocó la salida |
| | | `CREATE UNIQUE INDEX … ON sale_pets (pet_id) WHERE left_on IS NULL` | **Una sola bolsa activa por mascota**, también ante ventas simultáneas |

### `sale_recalcs` · historial de recálculos (para deshacer)
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `sale_id` | `bigint` | FK → `sales`, NOT NULL, `ON DELETE CASCADE` | La bolsa recalculada |
| `cause` | `text` | NOT NULL, `new_sale` \| `weight` \| `override` \| `pet_inactive` | |
| `cause_sale_id` | `bigint` | NULL, FK → `sales`, `ON DELETE CASCADE` | Si la causa fue otra venta |
| `applied_on` | `date` | NOT NULL | Fecha del evento (el nuevo `calc_from`) |
| `prev_calc_from`, `prev_grams_at_calc`, `prev_daily_grams_total`, `prev_replenish_on`, `prev_coverage_version` | | NOT NULL | Estado anterior, para restaurarlo si se deshace la venta que lo causó (con la versión de cobertura: una bolsa ya avisada no vuelve a aparecer en Avisos del día) |
| `created_at` | `timestamptz` | NOT NULL | |

Borrar o corregir una venta B solo se permite si es la **última** de sus mascotas, si no hubo eventos posteriores sobre ellas y si su ventana de medición sigue abierta; deshacerla restaura los estados guardados en `sale_recalcs` y limpia los `left_on` que provocó.

### `notices` · avisos enviados o descartados
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `sale_id` | `bigint` | FK → `sales`, NOT NULL, `ON DELETE CASCADE` | |
| `coverage_version` | `integer` | NOT NULL; **UNIQUE `(sale_id, coverage_version)`** | La cobertura avisada. Si después una mascota deja la bolsa (queda solo Luna), la bolsa vuelve a aparecer en Avisos; un cambio de peso o de ajuste no |
| `user_id` | `bigint` | FK → `users`, NOT NULL | Quién lo registró |
| `outcome` | `text` | NOT NULL, `sent` \| `dismissed` | |
| `dismiss_reason` | `text` | NULL, `no_longer_comes` \| `buys_elsewhere` \| `other`; solo con `dismissed` | Lista fija: **sin texto libre** |
| `created_at` | `timestamptz` | NOT NULL | |
| `created_on` | `date` | NOT NULL | El mismo momento como fecha argentina |

## 3. Reglas que salen de consultas

Todas reciben `today` (fecha argentina) como parámetro.

- **Venta activa:** tiene alguna fila en `sale_pets` con `left_on IS NULL`.
- **Cliente avisable:** consentimiento vigente y (`holdout = false` **o** el grupo de control ya se liberó: `settings.holdout_released_on ≤ today`). `customers.holdout` no se modifica nunca después del sorteo: liberar el grupo de control no lo pisa, así el reporte del piloto conserva los dos grupos.
- **Avisos del día (RF-09):** ventas activas de clientes avisables, con `replenish_on` entre `today − 7` y `today + 3` y sin fila en `notices` con su `coverage_version` actual. Orden: `replenish_on` ascendente.
- **Cliente en riesgo (RF-13):** venta activa de un cliente avisable con `replenish_on < today − 7`.
- **Venta no perdida / a tiempo (RF-12):** la venta `A` (no inicial) tiene retorno si existe una venta `B` del mismo cliente, con alguna mascota en común, posterior (`B.sold_on > A.sold_on`, o mismo día y `B.id > A.id`) y `B.sold_on ≤ A.target_on + 30` (a tiempo: `+ 7`).
- **Cohorte del período (RF-13):** ventas no iniciales con `target_on` en el período, `target_on + 30 < today`, de clientes con `consent_at ≤ target_on − 3`. Se separan por `customers.holdout` en **control** y **avisables** (estas últimas, avisadas o no: intención de tratar). Por defecto el período es todo el piloto. Si el grupo de control se liberó, entran solo las bolsas con `target_on + 30 < holdout_released_on`: después de esa fecha los clientes de control ya pudieron recibir avisos.
- **Efecto:** `p_avisables − p_control`, con intervalo del 95 % por **bootstrap remuestreando clientes** (1.000 réplicas, semilla fija para que el reporte sea reproducible). Estado (solo si `today ≥ pilot_ends_on`; antes, "provisorio"): confirmado si el límite inferior > 0; descartado si el superior < **efecto mínimo** = `reference_price_cents ÷ (bolsas avisables por mes × precio promedio por bolsa × margin_percent ÷ 100)`; si no, no concluyente. Con menos de 30 clientes con bolsas en alguno de los dos grupos: **datos insuficientes** (estado aparte, también después del cierre).
- **Monto atribuible (solo confirmado):** `efecto × n_avisables × precio promedio por bolsa (total_cents ÷ bags)` de las ventas de retorno de las avisables, también con los límites del intervalo; **ganancia** = monto × `margin_percent` ÷ 100.
- **Precisión de la fecha (H2):** en el grupo de control, mediana de `|B.sold_on − A.target_on|` con `B` la primera compra posterior para esas mascotas, hasta `target_on + 60`.
- **Cobertura del consentimiento:** clientes con consentimiento vigente ÷ clientes no borrados.
- **Demanda prevista (RF-14):** ventas activas con `replenish_on` entre `today − 7` y `today + 14`, agrupadas por `product_id`, sumando `bags`.
- **Uso diario (H3):** días del mes con al menos una venta no inicial o una fila en `notices` (`created_on`).
- **Retención (RF-24):** clientes no borrados, creados hace más de 24 meses y sin ventas en los últimos 24 meses.
