# Arquitectura · Reponé a tiempo (MVP)

> Documento de **diseño** para la entrega 1: todavía no hay código. Desde la entrega 2, el diagrama y el contrato OpenAPI se mantienen al día con el código y se verifican en CI.
> Las decisiones y su porqué están en [`adr/`](adr/README.md); acá se describe el resultado.

## 1. Diagrama de arquitectura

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
- **Un solo binario y un solo despliegue.** Para un MVP de un solo desarrollador, cualquier pieza extra (otro servicio, una cola, un CDN) es tiempo que no va al producto ([ADR-0002](adr/0002-spa-servida-por-el-binario.md)).
- **Mismo origen.** La sesión viaja en una cookie `HttpOnly` sin configurar CORS, y el token nunca queda expuesto a JavaScript.
- **El dominio está separado del HTTP y de la base.** La regla central, cuándo se termina la bolsa, es una función pura que se testea sola ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)).
- **Una instalación por local** ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)): sin multi-tenant, sin registro público.

**Lo que se sacrifica:**
- **Escala horizontal fina:** la API y la web escalan juntas. Para un pet shop sobra.
- **Desplegar el front por separado:** un cambio visual implica volver a desplegar el binario (un par de minutos en CI).
- **Tareas en segundo plano dentro del proceso:** no hay cola ni *jobs*. Todo se calcula al guardar o al abrir una pantalla; la única tarea periódica (retención) corre como una máquina programada aparte.

## 2. Componentes principales

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| **SPA** | React 19 + Vite + TypeScript, React Router | Pantallas del local, pensadas para celular. Único punto de contacto con la API: `src/lib/api.ts`. Redimensiona la foto de la bolsa y le quita los metadatos antes de subirla. |
| **API HTTP** | Go 1.24, `net/http` + `chi` | Rutas `/api/v1/*`, sesión, validación de entrada y traducción de errores a `401`/`404`/`409`/`422`. |
| **Autenticación** | Contraseñas con `argon2id`, sesiones en PostgreSQL | Cookie `HttpOnly`, `Secure` y `SameSite=Lax`. Sin registro: las cuentas se crean con `server user create --role owner\|staff`. Middleware de rol para las rutas del dueño. |
| **Reloj** | Interfaz `clock.Clock` | Da "hoy" en `America/Argentina/Buenos_Aires`. Todas las consultas reciben la fecha como parámetro; en los tests se fija. |
| **Dominio** | Paquetes de Go sin dependencias de HTTP | `replenish` (cálculo y planificación puros: días, remanente, qué bolsas se tocan, arrastre), `sales` (venta, cobertura por mascota, `sale_recalcs`), `notices` (pendientes y resolución), `reports` (efecto, riesgo, demanda), `privacy` (consentimiento, baja, exportación, borrado, retención), `customers` (incluye `NormalizePhone`, [ADR-0012](adr/0012-telefonos-normalizados-con-libphonenumber.md)). |
| **Acceso a datos** | `pgx` + `sqlc` | SQL escrito a mano en `db/queries/`; `sqlc` genera funciones tipadas. Sin ORM ([ADR-0001](adr/0001-go-liviano-sin-orm.md)). |
| **Migraciones** | `goose` | Versionadas en `db/migrations/`; se ejecutan como `release_command` de Fly, antes de levantar la versión nueva. |
| **Extracción de tablas** | Interfaz `FeedingTableExtractor` + adaptador para la API de Anthropic | Recibe solo la foto y devuelve una tabla **propuesta** con marcas de duda ([ADR-0006](adr/0006-ia-solo-para-leer-tablas.md), [ADR-0013](adr/0013-controles-sobre-la-tabla-leida-por-ia.md)). Sin clave configurada, queda desactivada. |
| **Base de datos** | PostgreSQL 16 (Neon, AWS São Paulo) | Datos del local; las reglas de una tabla viven como restricciones ([ADR-0003](adr/0003-reglas-como-restricciones-de-la-base.md)). |

## 3. Rutas de la API

Todas bajo `/api/v1` (salvo `/healthz`, en la raíz), con sesión salvo `auth/login` y `/healthz`. El contrato detallado de **todas** está en [`api/openapi.yaml`](api/openapi.yaml).

| Método y ruta | Historia | Qué hace |
|---|---|---|
| `POST /auth/login` · `POST /auth/logout` | HU-01 | Entrar (crea la cookie) y salir |
| `POST /customers/search` · `POST /customers` · `GET/PATCH /customers/{id}` | HU-02 | Buscar (lo buscado va en el cuerpo, no en la URL), crear, ver y editar clientes |
| `POST /phones/normalize` | HU-02 | Muestra cómo va a quedar un teléfono antes de guardarlo y si hay que preguntar "¿es celular?" ([ADR-0012](adr/0012-telefonos-normalizados-con-libphonenumber.md)); el número va en el cuerpo, nunca en la URL |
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

## 4. Estructura de ficheros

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

## 5. Infraestructura y despliegue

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
- **Retención:** una máquina programada de Fly corre `server retention` una vez por día ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)).
- **Secretos** en Fly (`DATABASE_URL`, `ANTHROPIC_API_KEY` opcional), nunca en el repo. No hace falta un secreto de sesión: los tokens son aleatorios y se guardan hasheados.
- **Región:** Fly en `gru` y Neon en AWS `sa-east-1`, ambos en São Paulo: la más cercana a Argentina y en el mismo lugar, para que la base no sume latencia.
- **Respaldo:** restauración a un punto en el tiempo de Neon con al menos 7 días; antes del piloto se prueba una restauración completa en una rama de Neon (RNF-07), incluido el paso de **volver a aplicar los borrados** posteriores al punto restaurado ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)).
- **Costo de referencia:** Fly ya no tiene plan gratis; una máquina chica más Neon en su plan inicial rondan unos pocos dólares por mes. La IA solo se paga al cargar productos.
- **Observabilidad:** logs estructurados (JSON) con id de pedido, **plantilla** de la ruta (`/api/v1/customers/{id}`, nunca la URL con parámetros), estado y duración; **sin nombres, teléfonos ni cuerpos de pedidos**.

## 6. Seguridad y privacidad

- **Sin registro público:** las cuentas se crean, resetean y desactivan por consola ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)). No hay recuperación de contraseña por email.
- **Contraseñas** con `argon2id`; el login no revela si falló el email o la contraseña. **Límite de intentos:** 10 fallos en 15 minutos por IP y por email bloquean temporalmente.
- **Sesión** en cookie `HttpOnly`, `Secure` y `SameSite=Lax`; se invalida al salir, al desactivar la cuenta, y vence a los 30 días.
- **CSRF:** además de `SameSite=Lax`, todo pedido que modifica exige `Content-Type: application/json` y un `Origin` igual al del sitio. Las dos rutas que reciben archivos (importar el CSV y leer la foto, `multipart/form-data`) se protegen con el `Origin` y con `SameSite=Lax`.
- **Todo el tráfico por HTTPS** (terminado en Fly).
- **SQL sin concatenar:** consultas parametrizadas (`sqlc` + `pgx`).
- **Datos personales de los clientes** ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)):
  - minimización (nombre o apodo, teléfono, consentimiento; mascotas sin datos sensibles);
  - avisos y "clientes en riesgo" **solo con consentimiento vigente**, sin baja y fuera del grupo de control; consentimiento con respaldo (`consent_events`);
  - exportación, borrado a pedido (seudonimización) y retención de 24 meses; solo el dueño exporta o borra;
  - **adónde viajan:** Fly.io y Neon los alojan; al enviar un aviso, el teléfono y el mensaje pasan al WhatsApp del local; a la IA solo va la foto de la bolsa, redimensionada y sin metadatos ([ADR-0006](adr/0006-ia-solo-para-leer-tablas.md), [ADR-0013](adr/0013-controles-sobre-la-tabla-leida-por-ia.md));
  - los logs y los mensajes de error no registran nombres ni teléfonos;
  - el CSV importado se procesa en memoria y no se guarda.
- **Pendiente fuera del software:** revisión legal (inscripción de la base ante la AAIP, transferencia a servidores en Brasil, acuerdos de tratamiento con Fly.io y Neon) **antes de cargar datos reales**.

### Cómo se verifica cada garantía de privacidad

Cada garantía tiene un control concreto y un test que la prueba. **Compuerta para datos reales:** todos estos tests en verde en CI, el simulacro de restauración hecho y el checklist legal completo son condición para ejecutar `server go-live` (Hito B, [`tickets.md`](tickets.md)). Hasta entonces la instalación está en **modo demo**, con un cartel fijo y solo datos inventados. Las filas de funciones Should que no se construyan (foto con IA, importación CSV) no aplican: en ese caso un test prueba que su ruta responde `404`.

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
| El aviso va al número correcto | Normalización del teléfono y teléfono único | Tabla de casos de `TestNormalizePhone` ([ADR-0012](adr/0012-telefonos-normalizados-con-libphonenumber.md)) y `TestHU02_TelefonoRepetidoNoDuplica` | T-BE-03 · A |
| El mensaje no nombra a una mascota dada de baja y siempre lleva el pie de baja | Armado del mensaje con las mascotas que siguen en la bolsa; la plantilla sin pie se rechaza | `TestHU07_MensajeNoNombraMascotaDadaDeBaja`, `TestHU07_MensajeSiempreLlevaPieDeBaja` | T-BE-02 · A |

**Medición**

| Garantía | Control | Test que la prueba | Ticket · hito |
|---|---|---|---|
| Ninguna respuesta tiene un campo de grupo de control ni de fecha de medición | Los tipos de respuesta no tienen esos campos | `TestPrivacidad_NingunaRespuestaTieneCamposDeMedicion` (recorre las rutas del contrato). **Límite declarado:** el dueño puede deducir quién está en control porque nunca aparece en Avisos ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)) | T-BE-06 · A |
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

**Qué queda sin probar en el Hito A** (la entrega del máster, ≈ 30 h, [`tickets.md`](tickets.md#corte-del-máster--30-h)): roles, configuración del local, exportar, borrar, retención, restauración y el paso a datos reales son del Hito B. Por eso el Hito A corre solo en modo demo, con datos inventados. La baja de avisos sí está en el Hito A, porque el mensaje ya promete "respondé BAJA".

## 7. Tests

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
