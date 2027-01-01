## Índice

0. [Ficha del proyecto](#0-ficha-del-proyecto)
1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

> **Entrega 1 · documentación técnica.** Todavía no hay código: la arquitectura, el modelo de datos y la API son el **diseño** que se implementa en la entrega 2.
> Este README resume; el detalle completo vive en [`docs/`](docs/): [PRD](docs/prd.md), [backlog](docs/historias.md), [tickets](docs/tickets.md), [arquitectura](docs/arquitectura.md), [modelo de datos](docs/modelo-datos.md), [decisiones (ADR)](docs/adr/README.md) y [contrato OpenAPI](docs/api/openapi.yaml). El uso de IA está en [`prompts.md`](prompts.md).

---

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

Israel Axel Zeromski

### **0.2. Nombre del proyecto:**

Reponé a tiempo

### **0.3. Descripción breve del proyecto:**

Sistema para pet shops que calcula cuándo se le termina el alimento a cada mascota, arma la lista diaria de clientes a los que avisar por WhatsApp (solo si aceptaron), mide cuántas ventas de más trajeron esos avisos comparando contra un grupo de control, y muestra la demanda prevista de cada producto. Con consentimiento con respaldo, borrado a pedido y sin datos de clientes en la IA. **Avisá a tiempo, medí cuánto te rinde y anticipá lo que te van a pedir.**

### **0.4. URL del proyecto:**

Pendiente: se publica en Fly.io en la entrega final.

### 0.5. URL o archivo comprimido del repositorio

https://github.com/IsraelZeromski/AI4Devs-finalproject-IAZ (rama `feature/entrega-1-IAZ`)

---

## 1. Descripción general del producto

### **1.1. Objetivo:**

El alimento para mascotas es una **compra que se repite**: cada cliente vuelve cuando se le termina la bolsa. La **hipótesis** del proyecto (todavía no medida) es que en un pet shop de barrio nadie lleva la cuenta de cuándo le toca a cada uno, y que si el cliente se queda sin alimento lo compra en el súper o por internet y **esa venta se pierde sin que el dueño se entere**.

**Para quién:** el dueño o encargado de un pet shop chico (un local, de una a tres personas atendiendo), que es quien lo usa y quien lo pagaría. El cliente del local no usa la app: recibe el aviso por WhatsApp, **solo si aceptó recibirlo**.

**Qué valor aporta, y cómo se demuestra:** avisar a tiempo para recuperar ventas que hoy se pierden, y mostrar **cuántas ventas de más trajeron los avisos** comparando contra un **grupo de control**: la mitad de los clientes, sorteados una vez, que durante el piloto no recibe avisos (lo mismo que recibe hoy) ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)). La fecha de medición queda congelada y la plata solo se muestra si el efecto está **confirmado**: el número mide el efecto del sistema y no la lealtad de clientes que habrían vuelto igual. El PRD define un piloto de 24 semanas con tres salidas explícitas (confirmado, descartado o no concluyente), con fecha de cierre fija, lo que puede detectar un solo local (con un 80 % de probabilidad, efectos de unos 20 puntos o más, casi el techo de 25 que permite un retorno base del 75 %; lo esperable es un resultado no concluyente, y no alcanza para descartar el producto) y una fase 2 con varios locales y final definido. Detalle en el [PRD](docs/prd.md#4-hipótesis-y-plan-de-validación).

**Privacidad desde el diseño:** sin registro público y con roles; avisos solo con consentimiento con respaldo (medio y versión del texto); baja de avisos; exportación y borrado a pedido (seudonimización, con su alcance declarado); retención de 24 meses; logs sin datos personales; ningún dato de clientes va a la IA. Se dice con claridad adónde viajan los datos: a la infraestructura que los aloja (Brasil) y al WhatsApp del local al enviar cada aviso ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)).

### **1.2. Características y funcionalidades principales:**

- **Clientes y mascotas:** cada cliente con su WhatsApp (normalizado para que el link funcione), su **consentimiento con respaldo** y sus mascotas (especie, nombre y peso). Importación desde CSV y carga de la última compra para que el sistema sirva desde el primer día.
- **Catálogo de alimentos** con tamaño de bolsa, precio y tabla de gramos diarios por peso. La tabla se carga a mano o **con IA a partir de una foto de la bolsa**: valores dudosos marcados, revisión con la foto al lado y confirmación obligatoria; la foto sale sin metadatos y es lo único que recibe la IA.
- **Ventas con fecha de reposición:** al registrar una venta, el sistema calcula cuándo se termina la bolsa. Una bolsa puede ser **compartida**; la cobertura se lleva **por mascota** (nunca dos bolsas activas para la misma), lo que quedaba de la bolsa anterior se arrastra solo si el dueño lo confirma, la fecha se recalcula si cambia el peso o el consumo, y una venta mal cargada se deshace exactamente ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)). La venta no se bloquea si falta un dato: se piden los gramos en el momento.
- **Avisos del día:** clientes con consentimiento (fuera del grupo de control) a los que se les termina el alimento en los próximos 3 días o se les terminó hace 7 días o menos, con un botón que abre WhatsApp con el mensaje armado (distinto si ya venció, y con pie para darse de baja), y botones **Avisado** y **Descartar**.
- **Efecto de los avisos:** ventas no perdidas de los avisables contra las del grupo de control, el **efecto con su intervalo de confianza** y su estado (confirmado, descartado o no concluyente); el monto y la ganancia atribuibles **solo si está confirmado**; y los clientes en riesgo. Si no hay datos suficientes, lo dice.
- **Demanda prevista:** cuántas bolsas de cada producto van a pedir los clientes registrados en los próximos 14 días (sin descontar el stock).
- **Privacidad y configuración:** baja y nuevo consentimiento con historial, exportación y borrado de los datos de un cliente, retención automática, roles (dueño y empleado), margen del local y grupo de control configurables.

**Qué entra en la entrega del máster (≈ 30 h).** Lo anterior es el MVP completo para un piloto con datos reales (Must ≈ 97 h). La entrega del máster es un **corte de ≈ 31 h**, siempre con **datos inventados**: clientes y mascotas con consentimiento y grupo de control, catálogo con tabla manual, ventas con cobertura por mascota (sin la pregunta de arrastre), Avisos del día con WhatsApp, y el panel de efecto **simplificado** (tasas por grupo y diferencia marcada como "provisorio", sin intervalo ni plata). La carga con foto e IA, la importación CSV, la demanda prevista, los recálculos, la corrección de ventas, los roles, la configuración y los derechos de privacidad quedan para después, antes de cargar datos reales. Detalle y motivos en [`docs/tickets.md`](docs/tickets.md#corte-del-máster--30-h).

**Fuera del MVP, a propósito:** pagos y facturación, envío automático por la API de WhatsApp, integración con el punto de venta, app nativa, varios locales por instalación, control de stock, alimentación mixta y tablas por edad, y recordatorios de salud. Cada exclusión tiene su motivo en el [PRD](docs/prd.md#6-no-alcance-y-por-qué).

### **1.3. Diseño y experiencia de usuario:**

Las capturas y el video del recorrido se agregan en la entrega 2, con la aplicación funcionando. El recorrido previsto, pensado para usarse desde el celular en el mostrador:

1. **Entrada** con email y contraseña (cada persona del local con su cuenta, creada por consola) → se abre **Avisos del día**.
2. **Avisos del día:** tarjetas con cliente, mascotas, producto y "se terminó hace 2 días" / "en 3 días"; botón **WhatsApp** que abre el chat con el mensaje armado y botones **Avisado** y **Descartar**.
3. **Nueva venta** (pocos toques): buscar al cliente, elegir el producto y las mascotas, confirmar el peso, ver el total con su desglose y la fecha de reposición calculada.
4. **Clientes:** alta con el texto para pedir consentimiento, mascotas y última compra; importación CSV; baja de avisos, exportación y borrado de datos.
5. **Catálogo:** alta de un producto con su tabla de gramos, a mano o con una foto.
6. **Panel:** efecto de los avisos (todo el piloto o un rango de meses) contra el grupo de control, y clientes en riesgo.
7. **Demanda prevista:** bolsas por producto para las próximas dos semanas.

### **1.4. Instrucciones de instalación:**

El código se escribe en la entrega 2; estos son los pasos previstos, que se confirman cuando existan.

Requisitos: Go 1.24, Node 24, Docker y `make`.

```bash
git clone -b feature/entrega-1-IAZ https://github.com/IsraelZeromski/AI4Devs-finalproject-IAZ.git
cd AI4Devs-finalproject-IAZ
cp .env.example .env      # DATABASE_URL y, opcional, ANTHROPIC_API_KEY
make setup                # dependencias de Go y npm, PostgreSQL en Docker, migraciones y datos de ejemplo inventados
go run ./backend/cmd/server user create dueno@ejemplo.com --role owner   # primera cuenta (no hay registro público)
make dev                  # back en http://localhost:8080 y front con Vite y proxy a la API
make test                 # tests de Go (con PostgreSQL real) y del front
```

Sin `ANTHROPIC_API_KEY` todo funciona, salvo la carga de tablas con foto (la carga manual sigue disponible). **Antes de cargar datos reales de clientes**, tiene que estar terminado el Hito B de los [tickets](docs/tickets.md) y completo el checklist legal del [ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md).

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

```mermaid
flowchart LR
    subgraph Usuario["Personas del local (celular o PC)"]
        B["Navegador<br/>SPA React"]
        WA["WhatsApp<br/>(app o web)"]
    end

    subgraph App["Contenedor único · Fly.io (gru, São Paulo)"]
        direction TB
        SPA["Archivos estáticos de la SPA<br/>(embebidos en el binario)"]
        API["API REST /api/v1<br/>Go · net/http + chi"]
        DOM["Dominio<br/>replenish · sales · notices · reports · privacy"]
        EXT["Extracción de tablas<br/>(interfaz + adaptador)"]
        API --> DOM
        API --> EXT
    end

    CLI["Consola del servidor<br/>server user · server retention"]
    DB[("PostgreSQL 16<br/>Neon · São Paulo")]
    AI["API de Anthropic<br/>modelo con visión"]

    B -- "HTTPS · mismo origen<br/>cookie de sesión" --> SPA
    B -- "HTTPS · JSON" --> API
    DOM -- "pgx + sqlc" --> DB
    CLI -- "pgx" --> DB
    EXT -- "HTTPS · solo la foto, sin metadatos" --> AI
    B -- "link wa.me con el mensaje armado" --> WA
```

**Patrón:** **monolito modular** con una **arquitectura en capas** (HTTP → dominio → datos). Un único proceso de Go sirve la API y los archivos de la SPA desde el mismo origen. El mismo binario expone subcomandos de consola para cuentas, retención y el paso a datos reales (`server go-live`).

**Por qué:**
- **Un solo binario y un solo despliegue.** Para un MVP de un solo desarrollador, cualquier pieza extra (otro servicio, una cola, un CDN) es tiempo que no va al producto ([ADR-0002](docs/adr/0002-spa-servida-por-el-binario.md)).
- **Mismo origen.** La sesión viaja en una cookie `HttpOnly` sin configurar CORS, y el token nunca queda expuesto a JavaScript.
- **El dominio está separado del HTTP y de la base.** La regla central, cuándo se termina la bolsa, es una función pura que se testea sola ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)).
- **Una instalación por local** ([ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md)): sin multi-tenant, sin registro público.

**Lo que se sacrifica:**
- **Escala horizontal fina:** la API y la web escalan juntas. Para un pet shop sobra.
- **Desplegar el front por separado:** un cambio visual implica volver a desplegar el binario (un par de minutos en CI).
- **Tareas en segundo plano dentro del proceso:** no hay cola ni *jobs*. Todo se calcula al guardar o al abrir una pantalla; la única tarea periódica (retención) corre como una máquina programada aparte.

### **2.2. Descripción de componentes principales:**

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| **SPA** | React 19 + Vite + TypeScript, React Router | Pantallas del local, pensadas para celular. Único punto de contacto con la API: `src/lib/api.ts`. Redimensiona la foto de la bolsa y le quita los metadatos antes de subirla. |
| **API HTTP** | Go 1.24, `net/http` + `chi` | Rutas `/api/v1/*`, sesión, validación de entrada y traducción de errores a `401`/`404`/`409`/`422`. |
| **Autenticación** | Contraseñas con `argon2id`, sesiones en PostgreSQL | Cookie `HttpOnly`, `Secure` y `SameSite=Lax`. Sin registro: las cuentas se crean con `server user create --role owner\|staff`. Middleware de rol para las rutas del dueño. |
| **Reloj** | Interfaz `clock.Clock` | Da "hoy" en `America/Argentina/Buenos_Aires`. Todas las consultas reciben la fecha como parámetro; en los tests se fija. |
| **Dominio** | Paquetes de Go sin dependencias de HTTP | `replenish` (cálculo y planificación puros: días, remanente, qué bolsas se tocan, arrastre), `sales` (venta, cobertura por mascota, `sale_recalcs`), `notices` (pendientes y resolución), `reports` (efecto, riesgo, demanda), `privacy` (consentimiento, baja, exportación, borrado, retención), `customers` (incluye `NormalizePhone`, [ADR-0012](docs/adr/0012-telefonos-normalizados-con-libphonenumber.md)). |
| **Acceso a datos** | `pgx` + `sqlc` | SQL escrito a mano en `db/queries/`; `sqlc` genera funciones tipadas. Sin ORM ([ADR-0001](docs/adr/0001-go-liviano-sin-orm.md)). |
| **Migraciones** | `goose` | Versionadas en `db/migrations/`; se ejecutan como `release_command` de Fly, antes de levantar la versión nueva. |
| **Extracción de tablas** | Interfaz `FeedingTableExtractor` + adaptador para la API de Anthropic | Recibe solo la foto y devuelve una tabla **propuesta** con marcas de duda ([ADR-0006](docs/adr/0006-ia-solo-para-leer-tablas.md), [ADR-0013](docs/adr/0013-controles-sobre-la-tabla-leida-por-ia.md)). Sin clave configurada, queda desactivada. |
| **Base de datos** | PostgreSQL 16 (Neon, AWS São Paulo) | Datos del local; las reglas de una tabla viven como restricciones ([ADR-0003](docs/adr/0003-reglas-como-restricciones-de-la-base.md)). |

**Rutas de la API**

Todas bajo `/api/v1` (salvo `/healthz`, en la raíz), con sesión salvo `auth/login` y `/healthz`. El contrato detallado de **todas** está en [`api/openapi.yaml`](docs/api/openapi.yaml).

| Método y ruta | Historia | Qué hace |
|---|---|---|
| `POST /auth/login` · `POST /auth/logout` | HU-01 | Entrar (crea la cookie) y salir |
| `POST /customers/search` · `POST /customers` · `GET/PATCH /customers/{id}` | HU-02 | Buscar (lo buscado va en el cuerpo, no en la URL), crear, ver y editar clientes |
| `POST /phones/normalize` | HU-02 | Muestra cómo va a quedar un teléfono antes de guardarlo y si hay que preguntar "¿es celular?" ([ADR-0012](docs/adr/0012-telefonos-normalizados-con-libphonenumber.md)); el número va en el cuerpo, nunca en la URL |
| `POST /customers/{id}/pets` · `PATCH /pets/{id}` | HU-02, HU-06 | Agregar y editar mascotas (peso, baja); recalcula su bolsa activa |
| `PUT /pets/{id}/overrides/{product_id}` · `DELETE …` | HU-06 | Ajuste de gramos por producto |
| `POST /customers/{id}/consent-events` | HU-02, HU-13 | Alta o baja de consentimiento con medio y versión del texto (el primero sortea el grupo de control) |
| `GET /customers/{id}/export` · `POST /customers/{id}/erase` | HU-13 | Exportar sus datos y borrarlos (seudonimización). Solo dueño |
| `POST /customers/import?dry_run=` | HU-14 | Importación CSV con vista previa. Solo dueño |
| `GET /products` · `POST /products` · `PATCH /products/{id}` · `PUT /products/{id}/feeding-ranges` | HU-04 | Catálogo y tabla de gramos completa |
| `POST /feeding-tables/extract` | HU-10 | Foto → tabla propuesta (no guarda nada) |
| `POST /sales/preview` · `POST /sales` · `PATCH /sales/{id}` · `DELETE /sales/{id}` | HU-05, HU-03, HU-12 | Calcular sin guardar (pregunta de arrastre, gramos faltantes), registrar, y corregir o borrar la última venta |
| `GET /notices/pending` · `POST /notices` | HU-07 | Avisos del día y avisado o descartado |
| `GET /reports/effect?from=&to=` | HU-08 | Efecto de los avisos (por defecto, todo el piloto) y clientes en riesgo |
| `GET /reports/demand` | HU-09 | Demanda prevista |
| `GET/PUT /settings` · `POST /settings/release-holdout` | HU-15, HU-11 | Margen, precio de referencia, fecha de cierre del piloto, grupo de control, texto de consentimiento y plantillas; liberar el grupo de control al terminar el piloto. Solo dueño |
| `GET /healthz` | — | Estado del proceso y de la conexión a la base (sin datos) |

**Convenciones:** cuerpo JSON; las rutas marcadas "solo dueño" responden `403` a un empleado; `422` con `fields` (y `code` cuando la pantalla tiene que reaccionar, como `grams_required`); un id inexistente **en la URL** da `404` y **en el cuerpo** da `422`; los mensajes para el usuario en español rioplatense; las ventas aceptan `client_request_id` para que un reintento no duplique.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

```
.
├── backend/
│   ├── cmd/server/main.go        # arranque y subcomandos: serve, user, retention, migrate
│   ├── internal/
│   │   ├── http/                 # handlers, middleware de sesión, Origin y errores
│   │   ├── auth/                 # login, sesiones, argon2id, límite de intentos
│   │   ├── clock/                # "hoy" en hora argentina, inyectable
│   │   ├── customers/            # clientes, mascotas, NormalizePhone, importación CSV
│   │   ├── products/             # catálogo y tablas de gramos (huecos, rango abierto)
│   │   ├── replenish/            # cálculo puro: días, remanente, arrastre
│   │   ├── sales/                # registrar, corregir y borrar ventas; grupo de control
│   │   ├── notices/              # qué avisar, mensajes y resolución
│   │   ├── reports/              # efecto, riesgo y demanda prevista
│   │   ├── privacy/              # consentimiento, baja, exportación, borrado y retención
│   │   ├── extraction/           # interfaz + adaptador de IA + controles
│   │   └── db/                   # código generado por sqlc (no se edita)
│   ├── db/
│   │   ├── migrations/           # goose
│   │   └── queries/              # SQL de entrada para sqlc
│   └── web/                      # build de la SPA, embebido con go:embed
├── frontend/
│   └── src/
│       ├── pages/                # avisos, ventas, clientes, catálogo, panel, demanda
│       ├── components/
│       └── lib/api.ts            # fetch, errores, tipos de la API
├── docs/                         # PRD, historias, tickets, arquitectura, ADR, OpenAPI
├── .github/workflows/ci.yml
├── Dockerfile                    # build multi-etapa: front → back → imagen mínima
├── fly.toml                      # release_command, health check, máquina programada
└── Makefile                      # setup, dev, test, lint, build, sqlc
```

**Organización:** convención estándar de Go (`cmd/` para el ejecutable, `internal/` para el código no importable desde afuera), **por funcionalidad** y no por capa técnica. Cada paquete de dominio tiene su lógica y sus tests; el HTTP y la base quedan en los bordes.

### **2.4. Infraestructura y despliegue**

```mermaid
flowchart LR
    Dev["Push / PR"] --> CI["GitHub Actions<br/>lint · tests · build · openapi check"]
    CI -- "merge a main" --> Img["Imagen Docker<br/>(front + back)"]
    Img --> Rel["release_command<br/>server migrate"]
    Rel --> Fly["Fly.io · 1 máquina · gru"]
    Fly --> Neon[("Neon PostgreSQL · São Paulo")]
    Sch["Máquina programada diaria<br/>server retention"] --> Neon
```

- **Desarrollo:** `make dev` levanta PostgreSQL en Docker, el back con recarga y Vite con proxy a la API. Los datos locales y de demo son **inventados** (T-DATA-01).
- **CI** (cada PR): `golangci-lint`, `go test` con PostgreSQL real (`testcontainers-go`), Vitest, build de la imagen y un test que recorre las rutas registradas en el router y **falla si alguna no está en `docs/api/openapi.yaml`**. El contrato ya describe todas las rutas; cada ticket lo ajusta en el mismo PR si cambia algo.
- **CD** (merge a `main`): `flyctl deploy`. Las migraciones corren como **`release_command`**: si fallan, la versión nueva no se publica y la anterior sigue atendiendo (en lugar de quedar reiniciándose).
- **Health check:** `GET /healthz` (proceso y conexión a la base, sin datos).
- **Retención:** una máquina programada de Fly corre `server retention` una vez por día ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)).
- **Secretos** en Fly (`DATABASE_URL`, `ANTHROPIC_API_KEY` opcional), nunca en el repo. No hace falta un secreto de sesión: los tokens son aleatorios y se guardan hasheados.
- **Región:** Fly en `gru` y Neon en AWS `sa-east-1`, ambos en São Paulo: la más cercana a Argentina y en el mismo lugar, para que la base no sume latencia.
- **Respaldo:** restauración a un punto en el tiempo de Neon con al menos 7 días; antes del piloto se prueba una restauración completa en una rama de Neon (RNF-07), incluido el paso de **volver a aplicar los borrados** posteriores al punto restaurado ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)).
- **Costo de referencia:** Fly ya no tiene plan gratis; una máquina chica más Neon en su plan inicial rondan unos pocos dólares por mes. La IA solo se paga al cargar productos.
- **Observabilidad:** logs estructurados (JSON) con id de pedido, **plantilla** de la ruta (`/api/v1/customers/{id}`, nunca la URL con parámetros), estado y duración; **sin nombres, teléfonos ni cuerpos de pedidos**.

### **2.5. Seguridad**

- **Sin registro público:** las cuentas se crean, resetean y desactivan por consola ([ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md)). No hay recuperación de contraseña por email.
- **Contraseñas** con `argon2id`; el login no revela si falló el email o la contraseña. **Límite de intentos:** 10 fallos en 15 minutos por IP y por email bloquean temporalmente.
- **Sesión** en cookie `HttpOnly`, `Secure` y `SameSite=Lax`; se invalida al salir, al desactivar la cuenta, y vence a los 30 días.
- **CSRF:** además de `SameSite=Lax`, todo pedido que modifica exige `Content-Type: application/json` y un `Origin` igual al del sitio. Las dos rutas que reciben archivos (importar el CSV y leer la foto, `multipart/form-data`) se protegen con el `Origin` y con `SameSite=Lax`.
- **Todo el tráfico por HTTPS** (terminado en Fly).
- **SQL sin concatenar:** consultas parametrizadas (`sqlc` + `pgx`).
- **Datos personales de los clientes** ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)):
  - minimización (nombre o apodo, teléfono, consentimiento; mascotas sin datos sensibles);
  - avisos y "clientes en riesgo" **solo con consentimiento vigente**, sin baja y fuera del grupo de control; consentimiento con respaldo (`consent_events`);
  - exportación, borrado a pedido (seudonimización) y retención de 24 meses; solo el dueño exporta o borra;
  - **adónde viajan:** Fly.io y Neon los alojan; al enviar un aviso, el teléfono y el mensaje pasan al WhatsApp del local; a la IA solo va la foto de la bolsa, redimensionada y sin metadatos ([ADR-0006](docs/adr/0006-ia-solo-para-leer-tablas.md), [ADR-0013](docs/adr/0013-controles-sobre-la-tabla-leida-por-ia.md));
  - los logs y los mensajes de error no registran nombres ni teléfonos;
  - el CSV importado se procesa en memoria y no se guarda.
- **Pendiente fuera del software:** revisión legal (inscripción de la base ante la AAIP, transferencia a servidores en Brasil, acuerdos de tratamiento con Fly.io y Neon) **antes de cargar datos reales**.

### Cómo se verifica cada garantía de privacidad

Cada garantía tiene un control concreto y un test que la prueba. **Compuerta para datos reales:** todos estos tests en verde en CI, el simulacro de restauración hecho y el checklist legal completo son condición para ejecutar `server go-live` (Hito B, [`tickets.md`](docs/tickets.md)). Hasta entonces la instalación está en **modo demo**, con un cartel fijo y solo datos inventados. Las filas de funciones Should que no se construyan (foto con IA, importación CSV) no aplican: en ese caso un test prueba que su ruta responde `404`.

**Acceso**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| Sin sesión no se recibe ningún dato | Middleware de sesión en todas las rutas salvo entrar y `/healthz` | `TestHU01_SinSesionNingunaRutaDevuelveDatos` (recorre las rutas del contrato) | T-BE-00 · A |
| No hay registro público; una cuenta desactivada no entra; 10 intentos fallidos bloquean | Cuentas por consola, `disabled_at`, límite de intentos | `TestHU01_NoExisteRegistro`, `TestHU01_CuentaDesactivadaNoEntra`, `TestHU01_LimiteDeIntentos` | T-BE-00 · A |
| Solo el dueño exporta, borra, importa y configura | Middleware de rol | `TestHU01_EmpleadoRecibe403EnRutasDeDueño` (recorre las rutas marcadas) | T-BE-00 · B |

**Consentimiento y avisos**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| No se registra a nadie que no aceptó el tratamiento de sus datos | `customers.data_accepted_at NOT NULL`; el alta y la importación lo exigen | `TestHU02_SinAceptacionNoSeRegistra`, `TestHU14_ImportExcluyeSinAceptacionDeDatos` | T-DB-01, T-BE-03 · A; T-BE-11 |
| Cada aceptación o baja queda con medio, versión del texto y quién la cargó | `consent_events` con sus `CHECK` | `TestHU02_ConsentimientoGuardaMedioYVersion` | T-DB-01, T-BE-03 · A |
| Las aceptaciones importadas exigen que el dueño declare tener respaldo | `has_consent_backup` | `TestHU14_ImportSinRespaldoNoRegistraConsentimiento` | T-BE-11 |
| Nadie sin consentimiento vigente, con baja, borrado o de control aparece en Avisos del día | Filtro en la consulta, con `today` como parámetro | `TestHU07_AvisosExcluyeSinConsentimientoBajaBorradoYControl` | T-BE-02 · A |
| Lo mismo en "clientes en riesgo" | Filtro en la consulta del reporte | `TestHU08_RiesgoExcluyeSinConsentimientoBajaYControl` | T-BE-06 · A |
| La baja de avisos corta los avisos y se revierte con un consentimiento nuevo | `opted_out_at` y evento nuevo | `TestHU13_BajaYNuevoConsentimiento` | T-BE-03 · A |
| El aviso va al número correcto | Normalización del teléfono y teléfono único | Tabla de casos de `TestNormalizePhone` ([ADR-0012](docs/adr/0012-telefonos-normalizados-con-libphonenumber.md)) y `TestHU02_TelefonoRepetidoNoDuplica` | T-BE-03 · A |
| El mensaje no nombra a una mascota dada de baja y siempre lleva el pie de baja | Armado del mensaje con las mascotas que siguen en la bolsa; la plantilla sin pie se rechaza | `TestHU07_MensajeNoNombraMascotaDadaDeBaja`, `TestHU07_MensajeSiempreLlevaPieDeBaja` | T-BE-02 · A |

**Medición**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| Ninguna respuesta tiene un campo de grupo de control ni de fecha de medición | Los tipos de respuesta no tienen esos campos | `TestPrivacidad_NingunaRespuestaTieneCamposDeMedicion` (recorre las rutas del contrato). **Límite declarado:** el dueño puede deducir quién está en control porque nunca aparece en Avisos ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)) | T-BE-06 · A |
| Una venta nueva o un recálculo no cambian la fecha de medición de ninguna bolsa | Solo dos consultas de `db/queries/` escriben `target_on`: el alta y la corrección temprana | `TestHU05_VentaNuevaNoCambiaFechaDeMedicionDeOtrasBolsas`, `TestHU06_RecalcularNoCambiaFechaDeMedicion`, `TestHU12_FechaDeMedicionFijaDesdeLaVentanaDeAviso` y un chequeo de CI sobre qué consultas nombran `target_on` | T-BE-01 · A; T-BE-05, T-BE-10 · B |
| Liberar el grupo de control no borra la asignación original | `holdout_released_on`; `customers.holdout` no se actualiza | `TestHU15_LiberarControlNoCambiaElReporteDelPiloto` | T-BE-12 · B |

**Datos del cliente**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| No se guardan datos personales nuevos ni texto libre sobre un cliente | Lista fija de columnas permitidas por tabla; `dismiss_reason` es una lista fija | `TestPrivacidad_EsquemaSoloTieneColumnasPermitidas` (compara el esquema real con la lista; agregar una columna obliga a tocar la lista y el PRD) y `TestHU07_MotivoDeDescarteEsListaFija` | T-DB-01, T-BE-02 · A |
| Ningún dato personal viaja en la URL, y los logs y errores no contienen nombres ni teléfonos | La búsqueda y el teléfono van en el cuerpo; el log registra la plantilla de la ruta; los errores no interpolan datos del cliente | `TestPrivacidad_LogsYErroresSinDatosPersonales` (ejecuta todas las rutas con datos de prueba marcados y busca esas marcas en la salida) y `TestPrivacidad_NingunaRutaLlevaDatosPersonalesEnLaURL` (sobre el contrato) | T-BE-00, T-BE-03 · A |
| El cliente puede pedir sus datos | `GET /customers/{id}/export`, solo dueño | `TestHU13_ExportIncluyeSusDatosPersonales` | T-BE-07 · B |
| Borrar a un cliente quita nombre, teléfono, nombres de mascotas e historial, sin cambiar los reportes, y recuerda borrar el chat | Seudonimización en una transacción; no hay `DELETE` de `customers` en `db/queries/` | `TestHU13_BorrarNoCambiaLosReportes`, `TestHU13_BorradoNoApareceEnBusqueda`, `TestHU13_BorrarDevuelveRecordatorioDelChat` y un chequeo de CI que falla si aparece `DELETE FROM customers` | T-BE-07 · B |
| Retención de 24 meses, y se nota si deja de correr | `server retention` en una máquina programada, con el reloj inyectado; `retention_last_run_on` | `TestHU13_RetencionSeudonimizaSinComprasEn24Meses`, `TestHU13_AvisaSiLaRetencionNoCorre` | T-BE-07, T-OPS-02 · B |
| Una restauración no revive datos borrados | Evento de log por cada borrado (id interno); el procedimiento vuelve a aplicarlos | `TestOPS_ReaplicarBorradosDespuesDeRestaurar` y un simulacro documentado antes del piloto, que incluye ese paso | T-OPS-02 · B |
| No se cargan datos reales antes de tiempo | Modo demo con cartel fijo; `server go-live` exige la base sin clientes de demo | `TestOPS_ModoDemoMuestraCartel`, `TestOPS_GoLiveExigeBaseSinClientesDeDemo` | T-OPS-02 · B |
| El CSV importado no queda guardado y los errores no repiten datos de la fila | Se procesa en memoria | `TestHU14_ImportNoGuardaElArchivoNiRepiteDatos` | T-BE-11 |

**IA**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| A la IA solo llega la foto de la bolsa | La interfaz del adaptador de `extraction` recibe solo bytes de imagen; el paquete no importa `customers`, `sales` ni `db` | `TestHU10_AdaptadorSoloRecibeImagen` y una regla de `golangci-lint` (`depguard`) sobre los imports del paquete | T-BE-09 |
| La foto llega a la IA sin ubicación ni metadatos, venga de donde venga | El servidor vuelve a codificar la imagen antes de enviarla | `TestHU10_ServidorQuitaMetadatosAntesDeEnviar` (una foto con GPS en el EXIF sale sin EXIF) | T-BE-09 |

**Qué queda sin probar en el Hito A** (la entrega del máster, ≈ 30 h, [`tickets.md`](docs/tickets.md#corte-del-máster--30-h)): roles, configuración del local, exportar, borrar, retención, restauración y el paso a datos reales son del Hito B. Por eso el Hito A corre solo en modo demo, con datos inventados. La baja de avisos sí está en el Hito A, porque el mensaje ya promete "respondé BAJA".

### **2.6. Tests**

| Nivel | Qué cubre | Herramienta |
|---|---|---|
| **Unitarios del dominio** | `replenish` con tabla de casos (una mascota, bolsa compartida, varias bolsas, arrastre confirmado y no confirmado, superación parcial, remanente cero, bordes de rango, rango abierto, redondeo hacia abajo) y **propiedades** de la planificación (una bolsa activa por mascota, el remanente nunca crece, deshacer restaura); `NormalizePhone`; armado del mensaje; efecto, bootstrap por cliente con semilla fija y los tres estados | `go test` |
| **Integración de la base** | Cada restricción vista fallar con un dato inválido | `testcontainers-go` + PostgreSQL |
| **Integración de la API** | Cada endpoint: caso feliz y cada error de la tabla del ticket, con **reloj y azar inyectados** (bordes de las ventanas, 21–24 h de Argentina, grupo de control) | `httptest` + base real |
| **Privacidad** | Que ningún log ni error contenga los nombres o teléfonos de los datos de prueba (incluida una búsqueda por teléfono); que borrar un cliente no cambie los reportes; que "clientes en riesgo" excluya a los sin consentimiento, con baja o de control; que el adaptador de IA solo reciba bytes de imagen | `go test` |
| **Front** | Armado del link de WhatsApp; pantallas con la API simulada; quitar metadatos de la foto | Vitest + Testing Library + MSW |
| **E2E** | Entrar → cargar cliente con consentimiento → vender → ver el aviso → marcar avisado | Playwright (Should) |
| **Evals de la extracción** | 20 fotos reales de bolsas: % de tablas correctas sin corregir y errores sin marcar. Se activa con ≥ 80 % y cero errores sin marcar | Script propio |

**Trazabilidad:** cada criterio de aceptación de las historias tiene su test, y el nombre del test cita la historia (por ejemplo, `TestHU05_SuperacionParcialMantieneActivaLaOtraMascota`).

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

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

`settings` (una sola fila, [ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md): una instalación por local) guarda las plantillas del mensaje, el texto de consentimiento vigente, el porcentaje del grupo de control, el margen del local, el precio de referencia del producto (para el efecto mínimo que paga) y la fecha de cierre del piloto. La fecha de cierre no se puede adelantar una vez que empezó la medición ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md) punto 10b). También guarda tres fechas de operación: `holdout_released_on` (cuándo se liberó el grupo de control; no se puede deshacer), `live_since` (`NULL` mientras la instalación está en **modo demo**, con datos inventados; la activa `server go-live`) y `retention_last_run_on` (última corrida de la retención, para avisar si dejó de correr).

### **3.2. Descripción de entidades principales:**

> PostgreSQL 16. Las reglas que se pueden expresar dentro de una tabla son **restricciones de la base**; las que cruzan tablas (por ejemplo, que la mascota sea del cliente) se validan en la aplicación ([ADR-0003](docs/adr/0003-reglas-como-restricciones-de-la-base.md)).
> Convenciones: claves `bigint` autogeneradas (`GENERATED ALWAYS AS IDENTITY`); momentos en `timestamptz` (UTC); **días de negocio en `date`, calculados en `America/Argentina/Buenos_Aires`**; montos en **centavos** (`bigint`); cantidades de alimento en **gramos enteros**; nombres de tablas y columnas en inglés.
> **"Hoy" nunca sale de `CURRENT_DATE`:** la aplicación lo calcula en hora argentina y lo pasa como parámetro a todas las consultas (entre las 21 y las 24 h de Argentina, la base en UTC ya está en el día siguiente).

#### `users` · personas del local
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `email` | `text` | NOT NULL, UNIQUE (sin distinguir mayúsculas) | Email de acceso |
| `password_hash` | `text` | NOT NULL | Hash `argon2id`; la contraseña nunca se guarda |
| `role` | `text` | NOT NULL, `owner` \| `staff` | Solo `owner` exporta, borra datos de clientes, importa y cambia la configuración |
| `disabled_at` | `timestamptz` | NULL | Cuenta desactivada: no puede entrar y sus sesiones se borran |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |

Las cuentas se crean **solo por consola** (`server user create`); no hay registro público ([ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md)).

#### `sessions` · sesiones abiertas
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `token_hash` | `text` | PK | Hash SHA-256 del token de la cookie. Si se filtra la base, los tokens no sirven |
| `user_id` | `bigint` | FK → `users`, NOT NULL, `ON DELETE CASCADE` | |
| `expires_at` | `timestamptz` | NOT NULL | 30 días después del login |
| `created_at` | `timestamptz` | NOT NULL | |

#### `customers` · clientes del pet shop
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `name` | `text` | NOT NULL, no vacío | Nombre o apodo con el que se le habla |
| `phone` | `text` | UNIQUE, E.164 móvil (`+549…`); `CHECK (phone IS NOT NULL OR anonymized_at IS NOT NULL)` | WhatsApp normalizado ([ADR-0012](docs/adr/0012-telefonos-normalizados-con-libphonenumber.md)) |
| `data_accepted_at` | `timestamptz` | NOT NULL | Cuándo aceptó el tratamiento de sus datos (con la transferencia informada). Sin esto no se registra al cliente |
| `consent_at` | `timestamptz` | NULL | Fecha del **primer** consentimiento de **avisos**; no cambia (la usa la cohorte del piloto) |
| `opted_out_at` | `timestamptz` | NULL | Baja vigente (RF-21). Un consentimiento nuevo la vuelve a `NULL` |
| `holdout` | `boolean` | NULL hasta el primer consentimiento | **Grupo de control**, sorteado una sola vez ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)) |
| `anonymized_at` | `timestamptz` | NULL | Datos borrados a pedido o por retención (RF-22, RF-24) |
| `created_at` | `timestamptz` | NOT NULL | |

**Consentimiento vigente** = `consent_at IS NOT NULL AND opted_out_at IS NULL AND anonymized_at IS NULL`.

**Borrar los datos** ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)) es una actualización, no un borrado físico: `name = 'Cliente eliminado'`, `phone = NULL`, nombres de sus mascotas en `'—'`, se borran sus `pet_overrides` y sus `consent_events`, y `anonymized_at = now()`. Se conservan `consent_at` y `holdout` para que la medición del piloto no cambie. Es **seudonimización**: quedan fechas, montos, especie y peso atados a un id interno.

#### `consent_events` · respaldo del consentimiento
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `customer_id` | `bigint` | FK → `customers`, NOT NULL, `ON DELETE CASCADE` | |
| `kind` | `text` | NOT NULL, `data_accepted` \| `notices_granted` \| `notices_revoked` | Aceptación del tratamiento, alta o baja de avisos |
| `method` | `text` | NOT NULL, `counter` \| `whatsapp` \| `form` \| `imported` | Por qué medio se obtuvo |
| `text_version` | `text` | NULL; obligatorio salvo en `notices_revoked` | Qué texto se informó |
| `user_id` | `bigint` | FK → `users`, NOT NULL | Quién lo registró |
| `created_at` | `timestamptz` | NOT NULL | |

#### `pets` · mascotas de cada cliente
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

#### `pet_overrides` · ajuste de gramos por mascota y producto
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `pet_id` | `bigint` | PK (compuesta), FK → `pets`, `ON DELETE CASCADE` | |
| `product_id` | `bigint` | PK (compuesta), FK → `products`, `ON DELETE CASCADE` | |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Gana sobre la tabla (RF-08). Se borra al cambiar el peso, salvo que el dueño lo mantenga |

#### `products` · catálogo de alimentos
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `brand`, `name` | `text` | NOT NULL | Marca y variedad |
| `species` | `text` | NOT NULL, `dog` \| `cat` | |
| `bag_grams` | `integer` | NOT NULL, `> 0` | Tamaño de la bolsa **en gramos** (15 kg → `15000`); la pantalla lo muestra en kg |
| `price_cents` | `bigint` | NOT NULL, `>= 0` | Precio **actual** por bolsa; las ventas copian el valor ([ADR-0005](docs/adr/0005-precio-copiado-y-total-en-la-venta.md)) |
| `feeding_source` | `text` | NOT NULL, `manual` \| `ai`, default `manual` | De dónde salió la tabla ([ADR-0013](docs/adr/0013-controles-sobre-la-tabla-leida-por-ia.md)) |
| `created_at` | `timestamptz` | NOT NULL | |

#### `feeding_ranges` · tabla de gramos diarios por peso
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `product_id` | `bigint` | FK → `products`, NOT NULL, `ON DELETE CASCADE` | |
| `weight_range` | `numrange` | NOT NULL, límites `[)`, `CHECK (NOT lower_inf(weight_range))` | `[5,10)`; el último puede ser abierto: `[40,)` |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Si la bolsa da un rango ("90–110 g"), el mayor |
| | | `EXCLUDE USING gist (product_id WITH =, weight_range WITH &&)` | **Sin superposiciones** (requiere `btree_gist`). Los **huecos** se rechazan en la aplicación |

#### `sales` · cada venta de alimento
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | `bigint` | PK | |
| `customer_id` | `bigint` | FK → `customers`, NOT NULL, `ON DELETE RESTRICT` | |
| `product_id` | `bigint` | FK → `products`, NOT NULL, `ON DELETE RESTRICT` | |
| `bags` | `integer` | NOT NULL, `> 0` | |
| `unit_price_cents` | `bigint` | NOT NULL, `>= 0` | Precio por bolsa **copiado** del producto al vender |
| `total_cents` | `bigint` | NOT NULL, `>= 0` | Total cobrado; por defecto `bags × unit_price_cents` |
| `sold_on` | `date` | NOT NULL | Fecha de la venta (hora de Argentina); no anterior al último evento de sus mascotas ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)) |
| `carried_grams` | `integer` | NOT NULL, `>= 0`, default `0` | Gramos arrastrados de la bolsa anterior, **solo si el dueño confirmó que le quedaba** |
| `calc_from` | `date` | NOT NULL | Desde cuándo corre el último cálculo |
| `grams_at_calc` | `integer` | NOT NULL, `>= 0` | Gramos que quedaban en `calc_from`. Al vender: `bags × bag_grams + carried_grams` |
| `daily_grams_total` | `integer` | NOT NULL, `> 0` | Consumo de las mascotas que siguen comiendo; en una bolsa cerrada queda el último valor |
| `replenish_on` | `date` | NOT NULL, `>= calc_from` | `calc_from + ⌊grams_at_calc ÷ daily_grams_total⌋`; es la que usa Avisos del día |
| `target_on` | `date` | NOT NULL | **Fecha de medición:** `replenish_on` al registrar la venta. Los recálculos no la tocan; una corrección de la venta la vuelve a calcular solo si todavía no entró en la ventana de aviso (`hoy < target_on − 3`) ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)) |
| `coverage_version` | `integer` | NOT NULL, default `1` | Sube cuando una mascota deja la bolsa; un aviso vale para una versión |
| `is_initial` | `boolean` | NOT NULL, default `false` | "Última compra" del alta (RF-15): no suma montos ni entra en la medición |
| `client_request_id` | `uuid` | NULL, UNIQUE | Un reintento con el mismo id y los mismos datos devuelve la venta existente; con otros datos, `409` |
| `created_at` | `timestamptz` | NOT NULL | |

Índices: `(replenish_on)`, `(target_on)`, `(customer_id, sold_on)`.

#### `sale_pets` · qué mascotas comen de cada venta
| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `sale_id` | `bigint` | PK (compuesta), FK → `sales`, `ON DELETE CASCADE` | |
| `pet_id` | `bigint` | PK (compuesta), FK → `pets`, `ON DELETE RESTRICT` | Las mascotas no se borran: se dan de baja |
| `daily_grams` | `integer` | NOT NULL, `> 0` | Consumo de esta mascota en el último cálculo |
| `left_on` | `date` | NULL | Fecha en que dejó de comer de esta bolsa |
| `left_reason` | `text` | NULL, `new_sale` \| `pet_inactive`; `CHECK ((left_on IS NULL) = (left_reason IS NULL))` | |
| `left_by_sale_id` | `bigint` | NULL, FK → `sales`, `ON DELETE SET NULL` | La venta que provocó la salida |
| | | `CREATE UNIQUE INDEX … ON sale_pets (pet_id) WHERE left_on IS NULL` | **Una sola bolsa activa por mascota**, también ante ventas simultáneas |

#### `sale_recalcs` · historial de recálculos (para deshacer)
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

#### `notices` · avisos enviados o descartados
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

#### Reglas que salen de consultas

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

---

## 4. Especificación de la API

Los tres endpoints principales, uno por cada historia principal, copiados del contrato. El contrato completo, con las 32 operaciones y los esquemas compartidos, está en [`docs/api/openapi.yaml`](docs/api/openapi.yaml), y la lista de todas las rutas en [`docs/arquitectura.md`](docs/arquitectura.md) §3. Todos exigen la cookie de sesión; los montos van en centavos y el alimento en gramos.

```yaml
paths:
  /api/v1/sales:
    post:
      operationId: createSale
      summary: Registrar una venta y calcular su fecha de reposición
      description: |
        HU-05, HU-03 · RF-06, RF-07, RF-19, RF-20. Registra la venta de una o más bolsas para una o varias
        mascotas del cliente (bolsa compartida). Calcula
        `replenish_on = sold_on + ⌊(bags × bag_grams + carried_grams) ÷ daily_grams_total⌋` y actualiza las
        bolsas anteriores de esas mascotas (cobertura por mascota, ADR-0011), todo en una transacción. Guarda además
        la fecha de medición (`target_on`), que no se expone. Antes, la pantalla llama a `POST /api/v1/sales/preview`
        con el mismo cuerpo para saber si tiene que preguntar por el arrastre o pedir gramos.
        Con un `client_request_id` ya usado y los mismos datos devuelve `200` con la venta existente; con otros datos, `409`.
      tags: [Ventas]
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/SaleCreate' }
            example:
              client_request_id: 6f1c2a7e-3b0d-4c1e-9a55-0c2f4b8e9d10
              customer_id: 12
              product_id: 4
              bags: 1
              pet_ids: [31, 32]
              pet_grams: { '32': 150 }
      responses:
        '201':
          description: Venta registrada.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Sale' }
              example:
                id: 87
                customer_id: 12
                product_id: 4
                bags: 1
                pet_ids: [31, 32]
                sold_on: '2026-12-05'
                unit_price_cents: 4590000
                total_cents: 4590000
                carried_grams: 0
                daily_grams_total: 400
                days: 37
                replenish_on: '2027-01-11'
                updated_sales:
                  - { id: 61, replenish_on: '2027-02-02', active: true }
        '200':
          description: Reintento con el mismo `client_request_id`; se devuelve la venta ya creada.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Sale' }
        '401': { $ref: '#/components/responses/Unauthorized' }
        '409':
          description: El `client_request_id` ya se usó con otros datos.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '422':
          description: |
            Datos inválidos. Con `code: grams_required`, `pets` indica qué mascotas no tienen gramos para ese
            producto: la pantalla los pide y reenvía el pedido con `pet_grams`.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/ValidationError' }
              examples:
                especie:
                  value:
                    message: Hay datos inválidos.
                    fields: { pet_ids: la especie no coincide con el producto }
                orden:
                  value:
                    message: Hay datos inválidos.
                    fields: { sold_on: primero corregí la venta del 2026-12-03 de Toby }
                gramos:
                  value:
                    message: Faltan los gramos diarios de una mascota para este producto.
                    code: grams_required
                    fields: { pet_grams: falta para Luna }
                    pets: [32]

  /api/v1/notices/pending:
    get:
      operationId: listPendingNotices
      summary: Avisos del día
      description: |
        HU-07 · RF-09, RF-10. Bolsas activas de clientes con consentimiento vigente y fuera del grupo de control,
        con fecha de reposición entre hoy − 7 y hoy + 3 y sin aviso registrado para su cobertura actual.
        Ordenadas por `replenish_on` (primero las vencidas). Cada ítem trae el mensaje ya armado.
      tags: [Avisos]
      responses:
        '200':
          description: Lista de avisos pendientes (puede estar vacía).
          content:
            application/json:
              schema:
                type: object
                required: [data, holdout_customers]
                properties:
                  data:
                    type: array
                    items: { $ref: '#/components/schemas/PendingNotice' }
                  holdout_customers:
                    type: integer
                    description: Clientes en el grupo de control (no se dice cuáles).
              example:
                holdout_customers: 48
                data:
                  - sale_id: 87
                    coverage_version: 1
                    customer: { id: 12, name: Ana, phone: '+5491100000000' }
                    pets: [{ id: 31, name: Toby }, { id: 32, name: Luna }]
                    product: { id: 4, brand: Marca Ejemplo, name: Adulto 15 kg }
                    replenish_on: '2027-01-11'
                    days_left: -2
                    message: Hola Ana, ¿cómo vienen Toby y Luna con el alimento? Si se les terminó el Adulto 15 kg, te reservo una bolsa. Si no querés recibir más avisos, respondé BAJA.
        '401': { $ref: '#/components/responses/Unauthorized' }

  /api/v1/reports/effect:
    get:
      operationId: getEffectReport
      summary: Efecto de los avisos
      description: |
        HU-08 · RF-12, RF-13 · ADR-0008. Cohorte: bolsas no iniciales de clientes que tenían consentimiento cuando la
        bolsa entró en la ventana de aviso, con fecha de medición en el período y ventana de 30 días ya cerrada.
        Compara las bolsas de clientes avisables (avisadas o no) contra las del grupo de control, con intervalo del
        95 % por bootstrap remuestreando clientes. Los montos solo vienen con efecto `confirmed`; si no, son `null`.
      tags: [Reportes]
      parameters:
        - name: from
          in: query
          required: false
          description: Primer mes (`YYYY-MM`). Sin `from` ni `to`, todo el piloto.
          schema: { type: string, pattern: '^\d{4}-(0[1-9]|1[0-2])$' }
        - name: to
          in: query
          required: false
          description: Último mes (`YYYY-MM`), inclusive.
          schema: { type: string, pattern: '^\d{4}-(0[1-9]|1[0-2])$' }
      responses:
        '200':
          description: Resumen del período. El ejemplo corresponde a un pedido hecho el 2027-04-01 (las 41 bolsas de marzo todavía no cerraron su ventana).
          content:
            application/json:
              schema: { $ref: '#/components/schemas/EffectReport' }
              example:
                from: 2026-12
                to: 2027-03
                pending_window: 41
                notifiable: { customers: 52, bags: 120, not_lost: 90, not_lost_rate: 0.75, on_time_rate: 0.58 }
                control: { customers: 48, bags: 90, not_lost: 54, not_lost_rate: 0.6, on_time_rate: 0.47 }
                status: confirmed
                effect: { points: 0.15, ci95_low: 0.01, ci95_high: 0.29 }
                break_even_points: 0.02
                attributable_total_cents: { estimate: 81000000, low: 5400000, high: 156600000 }
                attributable_profit_cents: { estimate: 20250000, low: 1350000, high: 39150000 }
                notices_sent: 97
                notices_dismissed: 8
                consent_coverage: 0.86
                at_risk:
                  - customer: { id: 20, name: Carlos, phone: '+5491100000001' }
                    pets: [{ id: 44, name: Michi }]
                    replenish_on: '2027-03-20'
                    days_overdue: 12
        '401': { $ref: '#/components/responses/Unauthorized' }
        '422': { $ref: '#/components/responses/ValidationError' }
```

**Ejemplo · registrar una bolsa de 15 kg para dos perros que comen 250 g y 150 g diarios:**

```http
POST /api/v1/sales
Content-Type: application/json
Cookie: session=…

{ "client_request_id": "6f1c2a7e-3b0d-4c1e-9a55-0c2f4b8e9d10", "customer_id": 12, "product_id": 4, "bags": 1, "pet_ids": [31, 32] }
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 87, "customer_id": 12, "product_id": 4, "bags": 1, "pet_ids": [31, 32],
  "sold_on": "2026-12-05", "unit_price_cents": 4590000, "total_cents": 4590000,
  "carried_grams": 0, "daily_grams_total": 400, "days": 37, "replenish_on": "2027-01-11",
  "updated_sales": []
}
```

15.000 g ÷ 400 g/día = 37,5 → **37 días** (redondeo hacia abajo): la reposición es el 11 de enero. La respuesta no dice si la venta quedó en el grupo de control.

---

## 5. Historias de Usuario

Las tres historias principales del MVP. El backlog completo (15 historias con prioridad MoSCoW) está en [`docs/historias.md`](docs/historias.md).

**Historia de Usuario 1**

**HU-05 ⭐ · Registrar una venta y obtener la fecha de reposición · E4, E5 · M**

**Como** dueño del local
**quiero** registrar en el mostrador qué alimento se llevó un cliente y para qué mascotas
**para** que el sistema calcule cuándo se le va a terminar la bolsa.

- **Given** un perro de 20 kg y un producto de 15 kg cuya tabla dice 300 g para ese peso, **When** registro 1 bolsa para ese perro el día 0, **Then** la fecha de reposición es el día 50.
- **Given** dos perros que comen 250 g y 150 g del mismo producto de 15 kg, **When** registro 1 bolsa para los dos, **Then** la fecha es la venta más 37 días (15.000 ÷ 400, redondeado hacia abajo).
- **Given** la venta del día 0 del primer ejemplo (fecha día 50), **When** el día 35 el cliente compra **otra bolsa del mismo producto** para el mismo perro (según el cálculo le quedaban 4.500 g, un 30 %), **Then** se me pregunta "¿Le queda alimento de la bolsa anterior?" con "No, se le terminó" marcado.
- **Given** esa pregunta, **When** dejo "No, se le terminó", **Then** la nueva fecha es el día 85 (15.000 ÷ 300 = 50 días) y se me ofrece ajustar el consumo del perro a 428 g (15.000 g en 35 días); **And** si elijo "Sí, le queda", se suman los 4.500 g y la fecha es el día 100 (19.500 ÷ 300 = 65 días).
- **Given** una compra anticipada en la que, según el cálculo, quedaba el 20 % o menos, **When** registro la venta, **Then** no se pregunta nada y no se arrastra nada.
- **Given** la bolsa compartida del segundo ejemplo vendida el día 0, **When** el día 10 registro una bolsa de **otro producto solo para el perro de 250 g**, **Then** la bolsa compartida **sigue activa para el otro perro** y su fecha pasa al día 83 (le quedaban 11.000 g ÷ 150 g = 73 días).
- **Given** una mascota cuya última venta fue el día 20, **When** intento registrar una venta para ella con fecha del día 18, **Then** se rechaza indicando que primero hay que corregir la venta del día 20; **And** si esa venta ya no se puede corregir (medición cerrada), se me sugiere cargar la olvidada con la fecha de hoy.
- **Given** la venta, **When** elijo las mascotas, **Then** veo el peso de cada una y lo puedo corregir en el mismo formulario; el cálculo usa el peso corregido.
- **Given** una mascota cuyo peso no cae en ningún rango del producto y sin ajuste, **When** registro la venta, **Then** no se bloquea: se me piden los gramos diarios de esa mascota y quedan guardados como su ajuste para ese producto.
- **Given** un producto para gatos, **When** intento asignarlo a un perro, **Then** se rechaza: solo se pueden elegir mascotas de la especie del producto.
- **Given** una venta sin ninguna mascota elegida, **When** guardo, **Then** se rechaza.
- **Given** un producto de $45.900 la bolsa, **When** cargo 2 bolsas, **Then** veo el total propuesto con su desglose: "2 × $45.900 = $91.800".
- **Given** el total propuesto, **When** no lo cambio y guardo, **Then** la venta queda con total $91.800; **And** si lo corrijo a $88.000, queda con $88.000 y se sigue viendo el precio por bolsa de $45.900.
- **Given** que toco "Registrar" dos veces seguidas, **When** se procesa, **Then** queda una sola venta.
- **Given** dos personas que registran al mismo tiempo una venta para la misma mascota, **When** se guardan, **Then** la mascota termina con una sola bolsa activa.
- **Given** un cliente que ya existe, **When** registro una venta de una bolsa para una mascota, **Then** lo hago con como máximo 4 toques más la cantidad (RNF-02).

**Historia de Usuario 2**

**HU-07 ⭐ · Ver a quién avisar hoy y mandarle el WhatsApp · E6 · M**

**Como** dueño del local
**quiero** ver cada día la lista de clientes a los que se les está por terminar el alimento, y avisarles con un toque
**para** que vuelvan a comprarme a mí antes de comprar en otro lado.

- **Given** una bolsa cuya fecha de reposición cae dentro de los próximos 3 días, de un cliente con consentimiento, **When** abro Avisos del día, **Then** aparece en la lista.
- **Given** una bolsa cuya fecha pasó hace 7 días o menos y el cliente no volvió, **When** abro Avisos del día, **Then** aparece, antes que las que todavía no vencieron.
- **Given** una bolsa cuya fecha pasó hace **8 días o más**, **When** abro Avisos del día, **Then** ya no aparece: pasa a "clientes en riesgo" del panel.
- **Given** una bolsa cuya fecha cae dentro de 4 días o más, **When** abro Avisos del día, **Then** no aparece.
- **Given** una bolsa de un cliente sin consentimiento, con baja de avisos o con sus datos borrados, **When** abro Avisos del día, **Then** no aparece.
- **Given** un cliente del grupo de control, **When** abro Avisos del día, **Then** sus bolsas no aparecen, y arriba veo "N clientes en el grupo de control" sin saber cuáles.
- **Given** una bolsa de Ana para Toby y Luna que **todavía no venció**, **When** toco WhatsApp, **Then** se abre una conversación con su teléfono y el mensaje "Hola Ana, a Toby y Luna les queda poco {producto}. ¿Te reservo una bolsa? Si no querés recibir más avisos, respondé BAJA."
- **Given** una bolsa que **ya venció**, **When** toco WhatsApp, **Then** el mensaje no dice "les queda poco" sino que pregunta cómo vienen con el alimento y ofrece reservar una bolsa, con el mismo pie de baja.
- **Given** que mandé el aviso, **When** toco "Avisado", **Then** sale de la lista y queda registrado con la fecha argentina (un aviso marcado a las 22:30 del día 9 queda como del día 9).
- **Given** un cliente que ya no viene, **When** toco "Descartar", **Then** elijo un motivo de una lista fija ("ya no viene", "compra en otro lado", "otro"), sin escribir texto, y sale de la lista sin contar como avisado.
- **Given** una bolsa compartida por Toby y Luna ya avisada, **When** después se vende otra bolsa solo para Toby y la bolsa queda para Luna con otra fecha, **Then** vuelve a aparecer en Avisos cuando le toque, nombrando solo a Luna.
- **Given** una bolsa ya avisada, **When** cambio el peso o el ajuste de su mascota y la fecha se mueve, **Then** no vuelve a aparecer en Avisos (no se manda un segundo WhatsApp).
- **Given** una bolsa que no está en la lista (de control, vencida hace más de 7 días o ya resuelta para esa fecha), **When** alguien intenta registrarle un aviso, **Then** se rechaza.
- **Given** un cliente que ya volvió a comprar para esas mascotas, **When** abro Avisos del día, **Then** esa bolsa vieja ya no aparece.

**Historia de Usuario 3**

**HU-08 ⭐ · Ver cuánto me rinden los avisos · E7 · M**

**Como** dueño del local
**quiero** ver cuántas ventas **de más** me trajeron los avisos y cuánta plata significan
**para** saber si avisar vale la pena y si el sistema se paga solo.

- **Given** una bolsa con fecha de medición el día 10, **When** el cliente compra alimento para alguna de esas mascotas (después de la venta) el día 40 o antes, **Then** esa bolsa fue **venta no perdida**; **And** si compra el día 17 o antes, además volvió **a tiempo**; **And** si compra recién el día 41, no cuenta.
- **Given** una bolsa con fecha de medición el día 10 que después se recalculó al día 15, **When** se mide, **Then** se usa el día 10.
- **Given** dos bolsas iguales, una de un cliente avisable y otra de un cliente del grupo de control, **When** los dos compran el día 12, **Then** las dos cuentan: la regla es la misma para los dos grupos.
- **Given** una bolsa avisable que el dueño descartó o se olvidó de avisar, o cuya mascota después falleció, **When** miro el panel, **Then** igual cuenta en el grupo de avisables (se mide la intención de avisar).
- **Given** un cliente que dio su consentimiento el día 20, **When** se mide una bolsa suya con fecha de medición el día 15, **Then** esa bolsa no entra (cuando se podía avisar, no había consentimiento).
- **Given** un período con 120 bolsas avisables (90 no perdidas, 75 %) y 90 de control (54, 60 %), **When** miro el panel, **Then** veo un efecto de **+15 puntos** con su intervalo del 95 %.
- **Given** una fecha antes del cierre del piloto, **When** miro el panel, **Then** veo el estimado y su intervalo marcados como **"provisorio"**, sin estado y sin plata.
- **Given** la fecha de cierre ya pasada y un intervalo de **+1 a +29** puntos, **When** miro el panel, **Then** el efecto figura **confirmado** y veo las ventas extra, el monto atribuible y la ganancia atribuible como rango: con precio promedio de $45.000 por bolsa y margen del 25 %, monto entre $54.000 y $1.566.000 (estimado $810.000) y ganancia entre $13.500 y $391.500.
- **Given** la fecha de cierre ya pasada y un intervalo de **−2 a +32** puntos, **When** miro el panel, **Then** el efecto figura **no concluyente** y en lugar de plata dice "todavía no se puede atribuir plata a los avisos".
- **Given** 100 bolsas avisables por mes, $45.000 por bolsa, margen del 25 % y precio de referencia de $20.000, **When** miro el panel, **Then** veo que el efecto mínimo que paga el producto es de **2 puntos**; **And** con un intervalo de **−12 a +1** puntos al cierre, el efecto figura **descartado**, sin plata.
- **Given** menos de 30 clientes con bolsas en algún grupo, **When** miro el panel, **Then** veo "todavía no hay datos suficientes"; la tasa bruta se ve igual, marcada como "no comparable".
- **Given** el panel sin elegir período, **When** lo abro, **Then** veo todo el piloto acumulado, y cuántas bolsas todavía no cerraron su ventana de 30 días.
- **Given** una bolsa activa de un cliente avisable cuya fecha pasó hace más de 7 días, **When** miro el panel, **Then** el cliente aparece en "clientes en riesgo"; **And** los clientes sin consentimiento, con baja o del grupo de control no aparecen ahí.

---

## 6. Tickets de Trabajo

Uno de base de datos, uno de backend y uno de frontend, copiados de [`docs/tickets.md`](docs/tickets.md), donde también está el backlog completo estimado (Must ≈ 97 puntos), el **corte del máster (≈ 31 h)** y el orden de construcción. Cada ticket indica qué parte entra en el corte.

> Tickets derivados de [`historias.md`](docs/historias.md). Cada uno cuelga de una historia y trae lo necesario para hacerlo de punta a punta sin volver a preguntar.
> **Stack:** Go 1.24 · `net/http` + `chi` · PostgreSQL 16 · `pgx` + `sqlc` · migraciones con `goose` · React 19 + Vite + TypeScript en el front.
> **Estimación** en story points (Fibonacci). Referencia de calibración: **1 punto ≈ 1 hora** de trabajo de una persona con asistencia de IA, incluidos los tests. **Definition of Done común a todos:** código revisado en un PR, tests en verde en CI (uno por criterio, con el nombre de la historia), sin errores de lint, y documentación al día (OpenAPI, historias o ADR, según el caso).

**Ticket 1**

#### T-DB-01 · Esquema inicial

**Tipo:** base de datos · **Historias:** HU-02, HU-04, HU-05, HU-07, HU-08, HU-13 · **Prioridad:** Must · **Estimación:** 8 puntos · **Depende de:** T-OPS-01
> **Corte del máster (3 h):** se crean las 13 tablas completas; se testean las restricciones que usa el Hito A. Las de funciones del Hito B (baja de mascotas, `sale_recalcs`) se testean en el Hito B.


##### Contexto
Todas las funcionalidades del MVP se apoyan en estas tablas. Cuatro decisiones de producto tienen que quedar en el esquema: **una venta puede ser para varias mascotas** y la cobertura se lleva **por mascota**, con una sola bolsa activa por mascota ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)); **cada producto tiene una tabla de gramos por rango de peso**; cada cliente se sortea **una vez** al grupo de control y cada venta guarda su **fecha de medición inmutable** ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)); y los clientes tienen **consentimiento con respaldo, baja y borrado** ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)).

##### Alcance
Migraciones `goose` en `backend/db/migrations/`, con `-- +goose Up` y `-- +goose Down` reversibles, para `users`, `sessions`, `customers`, `consent_events`, `pets`, `pet_overrides`, `products`, `feeding_ranges`, `sales`, `sale_pets`, `sale_recalcs`, `notices` y `settings` (con su fila inicial: plantillas y texto de consentimiento por defecto, `holdout_percent = 50`, `margin_percent = 25`). El detalle de cada columna y restricción está en [`modelo-datos.md`](docs/modelo-datos.md).

Índices: `sales(replenish_on)`, `sales(target_on)`, `sales(customer_id, sold_on)`, `pets(customer_id)`, **`UNIQUE sale_pets(pet_id) WHERE left_on IS NULL`** y `UNIQUE notices(sale_id, coverage_version)`.

##### Fuera de alcance
- Las reglas que cruzan tablas (mascota del cliente, especie del producto, aviso solo sobre bolsas pendientes, huecos en la tabla, orden de los eventos): van en la aplicación.
- Datos de ejemplo (T-DATA-01).

##### Detalle técnico
- Plata en **centavos** (`bigint`) y alimento en **gramos** (`integer`), nunca `float`.
- `numrange` con límites `[)`; el superior puede ser infinito (`[40,)`); `CHECK (NOT lower_inf(weight_range))`.
- La restricción de exclusión necesita `CREATE EXTENSION IF NOT EXISTS btree_gist;`.
- `customers.phone`: `UNIQUE` y `CHECK (phone IS NOT NULL OR anonymized_at IS NOT NULL)`.
- `consent_events`: `CHECK (kind = 'notices_revoked' OR text_version IS NOT NULL)`.
- `notices`: `CHECK ((outcome = 'dismissed') = (dismiss_reason IS NOT NULL))`.
- `settings`: `CHECK (id = 1)`, `CHECK (holdout_percent BETWEEN 0 AND 50)`, `CHECK (margin_percent BETWEEN 0 AND 100)`.
- Después de migrar, `make sqlc` regenera `backend/internal/db/`.

##### Criterios de aceptación
- **Given** una base vacía, **When** corro `goose up`, **Then** se crean todas las tablas; **And** `goose down` hasta cero las borra sin errores.
- **Given** un producto con un rango `[1, 5)`, **When** inserto `[4, 10)` para el mismo producto, **Then** la base lo rechaza; **And** `[10,)` se acepta.
- **Given** una mascota, **When** intento guardarla con peso `0`, **Then** la base lo rechaza.
- **Given** un cliente sin teléfono y sin `anonymized_at`, **When** lo inserto, **Then** la base lo rechaza; **And** dos clientes borrados sin teléfono conviven.
- **Given** una mascota con ventas, **When** intento borrarla, **Then** la base lo rechaza (se da de baja, no se borra).
- **Given** una mascota con una bolsa activa, **When** inserto otra fila activa de `sale_pets` para ella, **Then** la base lo rechaza.
- **Given** un aviso para una venta y una versión de cobertura, **When** registro otro para la misma venta y la misma versión, **Then** la base lo rechaza; **And** para la misma venta con otra versión, lo acepta.
- **Given** un descarte sin motivo, o un motivo fuera de la lista, **When** lo inserto, **Then** la base lo rechaza.
- **Given** dos ventas con el mismo `client_request_id`, **When** inserto la segunda, **Then** la base la rechaza.

##### Tests
Integración en Go contra PostgreSQL real (`testcontainers-go`): uno por criterio, cada restricción vista fallar con un dato inválido.

**Ticket 2**

#### T-BE-01 · Registrar una venta: cobertura por mascota, arrastre confirmado, orden de eventos, idempotencia

**Tipo:** backend · **Historias:** HU-05, HU-03 · **Prioridad:** Must · **Estimación:** 13 puntos · **Depende de:** T-BE-03, T-BE-04
> **Corte del máster (5 h):** cálculo, cobertura por mascota, gramos en línea, última compra inicial, orden de eventos e idempotencia. **Sin pregunta de arrastre:** la vista previa no devuelve `carry_question` y `carry_confirmed` se ignora (nunca se arrastra, que es la respuesta por defecto del [ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)). Los tests de propiedades y de concurrencia pasan al Hito B; se mantienen los unitarios de `replenish` y los de integración de la tabla de errores.


##### Contexto
Es el corazón del producto: cada venta deja calculada la fecha en que se termina la bolsa y su fecha de medición, y puede cambiar las bolsas anteriores de esas mascotas ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)). De esas fechas dependen los avisos, el panel y la demanda prevista.

##### Alcance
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

##### Regla de cálculo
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

##### Errores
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

##### Fuera de alcance
Editar y borrar ventas (T-BE-10). El recálculo por cambio de peso fuera de una venta, por ajuste o por baja (T-BE-05).

##### Criterios de aceptación
Los de HU-05 y HU-03, más:
- **Given** un pedido válido, **When** lo envío, **Then** recibo `201` y la venta, sus filas en `sale_pets`, los `sale_recalcs` y los cambios en otras bolsas están en la base.
- **Given** un pedido con una mascota de otro cliente, **When** lo envío, **Then** recibo `422` y no se guarda nada.
- **Given** el mismo `client_request_id` dos veces con los mismos datos, **When** envío el segundo, **Then** recibo `200` con la misma venta y en la base hay una sola; **And** con otros datos, `409`.
- **Given** dos pedidos simultáneos para la misma mascota sin bolsa activa, **When** se procesan, **Then** uno se guarda y el otro recibe un error, y la mascota queda con una sola bolsa activa.

##### Tests
- **Unitarios de `replenish`** (tabla de casos): 50 días; 37 días; 2 bolsas → el doble; arrastre confirmado (día 35 → día 100) y no confirmado (día 85 y consumo observado 428 g); sin pregunta con remanente ≤ 20 %; sin arrastre de otro producto; superación parcial (día 10 → día 83); remanente nunca negativo; borde de rango; rango abierto.
- **Propiedades de la planificación:** para secuencias de ventas generadas al azar, siempre una sola bolsa activa por mascota y el remanente nunca crece.
- **De integración** del handler con `httptest` y base real: cada fila de la tabla de errores, el caso feliz, la idempotencia, la concurrencia (dos goroutines) y la transacción que no deja nada a medias.

##### Documentación
Endpoint al día en `docs/api/openapi.yaml`.

**Ticket 3**

#### T-FE-01 · Pantalla "Avisos del día" con botón de WhatsApp

**Tipo:** frontend · **Historia:** HU-07 · **Prioridad:** Must · **Estimación:** 5 puntos · **Depende de:** T-BE-02
> **Corte del máster (2 h):** completo.


##### Contexto
Es la pantalla que el dueño abre todos los días: si no es rápida y clara en el celular, el producto no se usa (métrica de uso diario del PRD). Es la pantalla de inicio después de entrar.

##### Alcance
Ruta **`/avisos`** en `frontend/src/pages/avisos/`, que consume `GET /api/v1/notices/pending` y `POST /api/v1/notices` a través de `lib/api.ts`.

Cada fila muestra: nombre del cliente, mascotas, producto y **cuándo se termina** ("se terminó hace 2 días", "hoy", "en 3 días"). Las vencidas se distinguen visualmente. Arriba, una línea discreta: "48 clientes en el grupo de control".

##### Botones
- **WhatsApp:** abre `https://wa.me/<teléfono sin +>?text=<message codificado con encodeURIComponent>` en una pestaña nueva. **No** marca el aviso como enviado.
- **Avisado:** registra `outcome: sent` con el `coverage_version` de la fila.
- **Descartar:** muestra la lista fija de motivos ("ya no viene", "compra en otro lado", "otro") y registra `outcome: dismissed`. No hay campo de texto.

##### Estados
- **Cargando:** esqueleto de filas.
- **Vacío:** "No hay avisos para hoy 🎉".
- **Error de red:** mensaje y botón "Reintentar".
- Al tocar "Avisado" o "Descartar", la fila sale de la lista enseguida. Si el `POST` falla, vuelve a aparecer con un mensaje de error.

##### Diseño
- Pensado para celular: funciona en **375 px** de ancho sin scroll horizontal (RNF-01).
- Botones de al menos 44 × 44 px.

##### Fuera de alcance
Editar la plantilla (HU-11) y el envío automático por la API de WhatsApp (no-alcance del PRD).

##### Criterios de aceptación
Los de HU-07, más:
- **Given** una lista con un aviso vencido y uno que vence en 2 días, **When** abro la pantalla, **Then** el vencido aparece primero.
- **Given** un mensaje "Hola Ana, a Toby y Luna les queda poco…", **When** toco WhatsApp, **Then** el link lleva ese texto correctamente codificado (tildes, ñ, signos de pregunta).

##### Tests
Vitest + Testing Library + MSW: armado del link; estado vacío; error con reintento; orden por urgencia; "Avisado" y "Descartar" sacan la fila y la restauran si el `POST` falla; el descarte no ofrece texto libre.

---

## 7. Pull Requests

La entrega 1 se presentó en el [pull request #42](https://github.com/LIDR-academy-temp/AI4Devs-finalproject/pull/42) hacia el repositorio del curso, desde la rama `feature/entrega-1-IAZ` del fork público. Todavía no hay código, así que es el único pull request de esta entrega; la documentación se subió con commits directos a esa rama. Los principales:

- `e9d6bed` · *docs: documentación técnica de la entrega 1*: PRD, historias, tickets, arquitectura, modelo de datos, ADR, contrato OpenAPI, README y prompts.
- `fb96790` · *docs: techo del efecto y corte del máster (≈30 h)*: cierre de los hallazgos de la revisión y recorte del alcance.
- `13c4344` · *docs: completar prompts vacíos y sección de pull requests*.
- `ca8b177` y `e6d8dc0` · *docs: quitar las entrevistas previas del plan de validación*: el supuesto H0 pasa a validarse al elegir el local del piloto.
- `5367f59` · *docs: registrar el pull request de la entrega 1 (#42)*.

Después hubo ajustes menores de consistencia (enlaces al repositorio y esta sección).

A partir de la entrega 2, cada ticket se trabaja en su rama (`feat/<ticket>-<slug>`) y entra por pull request; los tres más relevantes se documentan acá.
