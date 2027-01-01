> Detalla en esta sección los prompts principales utilizados durante la creación del proyecto, que justifiquen el uso de asistentes de código en todas las fases del ciclo de vida del desarrollo. Esperamos un máximo de 3 por sección, principalmente los de creación inicial o  los de corrección o adición de funcionalidades que consideres más relevantes.
Puedes añadir adicionalmente la conversación completa como link o archivo adjunto si así lo consideras


## Índice

- [Revisión de la propuesta con un equipo de agentes](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (cruza todas las secciones)

1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---

## Herramientas y modelos

| Fase | Herramienta | Modelo | Para qué |
|---|---|---|---|
| Producto (idea, PRD, historias) | Claude Code (app de escritorio) | Claude Opus 5.5 | Proponer y comparar ideas, redactar borradores del PRD y del backlog, y **buscar agujeros** en lo escrito. Las decisiones (idea, alcance, plazos, objetivos) las tomé yo; el agente propuso y yo elegí o corregí. |
| Revisión y rediseño de la propuesta | Claude Code (extensión de VS Code) | Claude Opus 5.5, con tres subagentes en paralelo (documentación, QA y desarrollo) | Atacar la propuesta suponiendo que no sirve y después corregirla. Acá fijé el objetivo y dejé trabajar al agente sin pausas: los cambios de diseño los decidió el agente y quedaron registrados en los ADR 0008 a 0013 para que yo los revise. |

Los prompts van tal cual los escribí, con sus faltas. Algunas decisiones las tomé respondiendo preguntas de opción múltiple del agente; las anoto debajo del prompt correspondiente.

## Revisión de la propuesta con un equipo de agentes

*Modelo:* Claude Opus 5.5, con tres subagentes en paralelo (documentación, QA y desarrollo). *Herramienta:* Claude Code (extensión de VS Code).

Esta fase vino después de tener toda la documentación de la entrega 1 y la cambió de punta a punta. Por eso va acá, una sola vez, y cada sección de abajo dice qué le cambió.

**Prompt 1:** atacar la propuesta suponiendo que no sirve

```
Invoca un equipo experto interdisiplinario donde se tenga un agente experto en redaciion de documentacion, qa experto, desarrollador experto. el objetivo es validar la propuesta del sistema determinando si tiene valor real partiendo de la base que es inviable y no suma valor al cliente. Devolve una valoracion de la propuesta, evalua si tiene gaps
```

**Qué salió:** los tres agentes concluyeron que la propuesta "se sostiene en parte": 5/10 (documentación), 5,5/10 (QA) y 6/10 (desarrollo). Se podía construir, pero no mostraba que le sirviera al cliente. Los huecos más graves:
- la métrica de "venta recuperada" contaba compras de clientes que iban a volver igual, sin grupo de control;
- el registro abierto dejaba ver los nombres y teléfonos de todos los clientes a cualquiera que se registrara;
- la regla de "compra superada" dejaba sin aviso a una mascota que compartía la bolsa;
- no había consentimiento, baja de avisos ni forma de borrar a un cliente (Ley 25.326);
- el presupuesto de 30 horas tenía solo 3 tickets detallados, contra 60 a 80 horas estimadas;
- había contradicciones entre documentos (la ventana de 7 días, un OpenAPI con 4 endpoints de más de 25).

**Prompt 2:** fijar un objetivo y dejar que el agente trabaje hasta cumplirlo

```
/goal Obtener una propuesta viable que entregue valor a los potenciales clientes resguardando su privacidad
```

**Qué salió:** el agente reescribió la documentación (PRD e historias v2.1, modelo de datos, arquitectura, tickets, contrato de la API y seis ADR nuevos, del 0008 al 0013) y la volvió a pasar por los tres revisores después de cada tanda de cambios. Fueron cinco rondas: los puntajes pasaron de 5–6 a 7 y después a 8; en la última, sobre el contrato completo y la tabla de privacidad, dieron 8, 8 y 7. Los cambios principales:
- **Valor medido de verdad:** el efecto de los avisos se compara contra un grupo de control sorteado por cliente, y la plata solo se muestra si el efecto está confirmado ([ADR-0008](docs/adr/0008-medicion-con-grupo-de-control.md)).
- **Privacidad:** dos aceptaciones con respaldo, baja de avisos, borrado por seudonimización, retención de 24 meses y roles ([ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md)); sin registro público ([ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md)).
- **Cálculo:** cobertura por mascota, para que ninguna quede sin aviso ([ADR-0011](docs/adr/0011-cobertura-por-mascota-y-arrastre.md)); teléfonos normalizados ([ADR-0012](docs/adr/0012-telefonos-normalizados-con-libphonenumber.md)); controles sobre la tabla leída por IA ([ADR-0013](docs/adr/0013-controles-sobre-la-tabla-leida-por-ia.md)).
- **Plan de validación honesto:** hipótesis H0 a H3 con criterio para seguir o replantear, y lo que un solo local puede y no puede demostrar.

*Límite de esta fase:* el objetivo nunca quedó marcado como cumplido. La verificación automática del `/goal` siguió pidiendo dos cosas que el agente no puede hacer: la revisión legal y código que pruebe la privacidad. Lo que hay es una propuesta documentada y revisada, que se valida con clientes en el piloto.

**Prompt 3:** cerrar la fase

```
terminaste?
```

*Decisiones en las preguntas del agente:* "Cerrar acá" (doy por buena la propuesta documentada para la entrega 1; la revisión legal queda a mi cargo) y "Sí, alinealo" (corregir dos contradicciones que los revisores encontraron en `CLAUDE.md`, que el agente no había tocado por ser mi archivo de instrucciones).

**Qué salió:** el contrato de la API completo, la tabla que dice cómo se verifica cada garantía de privacidad y `CLAUDE.md` alineado con el ADR-0008 (la fecha de medición solo se recalcula al corregir una venta antes de la ventana de aviso) y con los errores `403` y `409` del contrato.

---

## 1. Descripción general del producto

**Prompt 1:** de dónde sale la idea

```
ayudame a definir un proyecto viable. <En lo posiiblre que tenga alguna utilidad real fuera del curso
```

*Decisiones en las preguntas del agente:* que sea un producto para vender, sin problema previo en mente, stack Java o Go. El agente propuso tres ideas técnicas (firewall de prompts para LLMs, relay de webhooks, medidor de reglas para agentes). Ninguna estaba conectada con mis planes, así que la redirigí:

```
¿Hay algún problema o tarea molesta que ya tengas en mente, aunque sea vago?  mi idea a futuro es abrir un local de alimentos para animales tipo pet shop
```

**Qué salió:** la idea de **Reponé a tiempo**: calcular cuándo se le termina el alimento a cada cliente y avisarle por WhatsApp. Le pedí comparar todas las opciones (`cual es  mas viable/recomendable de todas las propuestas`) y elegí esta porque soy el primer usuario real.

**Prompt 2:** valor diferencial para vendérsela a otros pet shops

```
dale.  hare el de entrega a tiempo pero quiero que el proyecto entre algun valor mas que sea atractivo para futuros clientes de la app
```

**Qué salió:** dos agregados que salen de los mismos datos: el panel de **ventas recuperadas** (cuánta plata trajeron los avisos, el argumento de venta) y el **pedido sugerido** al proveedor. Descarté mensajes redactados con IA y recordatorios de salud para el MVP.

**Prompt 3:** corregir los agujeros del PRD

Arranqué el PRD con `si. arranquemos con eso`. El agente me señaló agujeros y les respondí con mis decisiones, al lado de cada uno:

```
Agujeros que le veo, como pide el módulo 2

* Clientes con varias mascotas que comparten bolsa: el MVP asigna cada venta a una sola mascota, y en la vida real esto pasa mucho. Lo dejé como riesgo con su mitigación, pero conviene que lo pienses. -> se puede permitir cargar varias mascotas
* Cargar las tablas de gramos diarios a mano lleva tiempo: si el catálogo tiene 50 productos, es una barrera para empezar a usarlo. Para el MVP sirve, pero para vendérselo a otros locales hará falta un catálogo precargado -> se puede dar la opcion de agrear integracion con IA para que cargue las tablas
```

**Qué salió:** PRD v1.1 con **bolsa compartida** (el consumo de las mascotas se suma) y **carga de la tabla de gramos con IA desde una foto**, con revisión obligatoria del dueño y solo la foto enviada a la IA (nunca datos de clientes). Otras decisiones mías en esta fase: nombre "Reponé a tiempo", Argentina (ARS), plazos de 3/7/10/14 días, carga de "última compra" para usarlo desde el día 1, y `objetivo de la tasa de retorno: un 70%`.

**Después de la revisión** ([Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes)): PRD v2.1. El panel de "ventas recuperadas" pasó a ser el **efecto de los avisos**, medido contra un grupo de control; el "pedido sugerido" pasó a **demanda prevista**; el objetivo de 70 % de retorno se reemplazó por las hipótesis H0 a H3; los plazos quedaron en 3, 7, 14 y 30 días; y se agregó el modelo de negocio, con el costo de servir a cada local.

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

**Prompt 1:** revisar el método antes de diseñar

```
Estoy siguiendo los lineamientos del curso en cuanto a la construccion de la documentacion?. que modelo me conviene usar?
```

**Qué salió:** un contraste con los módulos del curso. La parte de producto (módulo 2) estaba alineada; faltaban los artefactos de documentación viva del módulo 4 (diagrama, OpenAPI, README y sobre todo el **ADR**) y el harness. Sobre modelos: Opus para diseño y revisión adversarial, Sonnet para implementar tickets bien especificados y Haiku para tareas mecánicas, cuidando el límite del plan Pro.

**Prompt 2:** crear la documentación técnica en orden

```
Crea la arquitectura, modelo de datos y finalmente el ADR
```

*Modelo:* Claude Opus 5.5 (fase de diseño). *Herramienta:* Claude Code (app de escritorio).

**Qué salió:** `docs/arquitectura.md` con diagramas Mermaid de componentes y de despliegue: monolito modular en Go que sirve la SPA y la API desde el mismo origen, PostgreSQL gestionado en Neon, despliegue en Fly.io, y la IA detrás de una interfaz que solo recibe la foto de la bolsa. También componentes, estructura de ficheros, seguridad y estrategia de tests (incluido un eval para la lectura de tablas con IA). Después `docs/modelo-datos.md` y siete ADR en `docs/adr/` con el porqué de cada decisión que ya había tomado.

### **2.2. Descripción de componentes principales:**

**Prompt 1:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** en `docs/arquitectura.md`, dos paquetes nuevos de dominio (`clock`, el reloj inyectable del que sale "hoy", y `privacy`), roles de dueño y empleado, la tabla con todas las rutas de la API y una instalación por local, con las cuentas creadas por consola ([ADR-0009](docs/adr/0009-una-instalacion-por-local-sin-registro-publico.md)).

*Esta sección se resolvió con un solo prompt, el de la revisión de la propuesta; no hubo prompts 2 ni 3.*

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:** armar el harness del repo (módulo 1) antes de escribir código

*Modelo:* Claude Opus 5.5. *Herramienta:* Claude Code (app de escritorio).

```
Armá un CLAUDE.md para este repo: stack Go + PostgreSQL + [front], estructura de carpetas, comandos, convenciones de commits y ramas, y estas reglas: los criterios de las historias se convierten en tests, a la IA nunca se le mandan datos de clientes, y cada decisión técnica importante se registra en un ADR.
```

**Qué salió:** `CLAUDE.md` en la raíz (con `AGENTS.md` como enlace para otras herramientas), corto y de alta señal (módulo 1, pilar de contexto). Tiene:
- qué es el repo y dónde está la fuente de verdad (`docs/`);
- el stack, con el `[front]` resuelto como React + Vite según la decisión ya tomada;
- la estructura por funcionalidad y los comandos de `make`, aclarando que se crean con los primeros tickets para que el agente no los invente;
- las convenciones de ramas (trabajo en `feat/<ticket>-<slug>`, entregas en `feature/entrega-N-IAZ`), de commits, de dinero, fechas, migraciones y SQL;
- mis tres reglas, escritas de forma comprobable: test que cita la historia y se ve fallar, sin datos de clientes ni siquiera en prompts de desarrollo o logs, y un ADR nuevo que reemplaza en vez de editar uno existente;
- una lista de qué tiene que estar al día antes de cerrar un cambio.

### **2.4. Infraestructura y despliegue**

**Prompt 1:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** migraciones como paso de despliegue (antes corrían al arrancar la app), `/healthz`, una máquina programada para la retención, restauración de la base probada antes del piloto (volviendo a aplicar los borrados), un chequeo de CI que falla si una ruta no está en el contrato y el **modo demo**: una instalación nueva muestra un cartel fijo y pasa a datos reales solo con `server go-live`.

*Esta sección se resolvió con un solo prompt, el de la revisión de la propuesta; no hubo prompts 2 ni 3.*

### **2.5. Seguridad**

**Prompt 1:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** la sección de seguridad y privacidad de `docs/arquitectura.md` y el [ADR-0010](docs/adr/0010-privacidad-de-los-clientes-del-local.md):
- no se registra a nadie que no aceptó el tratamiento de sus datos, y recibir avisos es un consentimiento aparte, con respaldo de medio y versión del texto;
- baja de avisos, exportación, borrado por seudonimización y retención de 24 meses;
- ningún dato personal en la URL ni en los logs, y la foto se vuelve a codificar en el servidor antes de ir a la IA;
- dicho como es adónde viajan los datos (Fly.io y Neon en Brasil, el WhatsApp del local) y qué queda fuera del software: la revisión legal antes de cargar datos reales.

También sumó una regla de privacidad a `CLAUDE.md`, que ahora tiene cuatro.

*Esta sección se resolvió con un solo prompt, el de la revisión de la propuesta; no hubo prompts 2 ni 3.*

### **2.6. Tests**

**Prompt 1:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** una tabla con 24 garantías de privacidad, cada una con su control, el test que la prueba, el ticket y el hito; funciona como compuerta para cargar el primer cliente real. Además, tests de propiedades para el cálculo (una sola bolsa activa por mascota, el remanente nunca crece, deshacer restaura), reloj y azar inyectados en los tests de la API, y un umbral para activar la lectura con IA (80 % de tablas correctas y ningún error sin marcar). No hay código en esta entrega: los tests están especificados, no escritos.

*Esta sección se resolvió con un solo prompt, el de la revisión de la propuesta; no hubo prompts 2 ni 3.*

---

### 3. Modelo de Datos

**Prompt 1:** el mismo pedido de la sección 2 (`Crea la arquitectura, modelo de datos y finalmente el ADR`).

**Qué salió:** `docs/modelo-datos.md` con un diagrama `erDiagram` de Mermaid (PK, FK, UK y restricciones) y una tabla por entidad con tipo, restricciones y descripción de cada atributo. Decisiones que aparecieron al modelar: `sale_pets` como tabla intermedia para la bolsa compartida; una restricción de exclusión para que los rangos de peso no se superpongan; `daily_grams_total` guardado en la venta para poder explicar la fecha; `is_initial` para que la "última compra" cargada al dar de alta no cuente como venta recuperada; y las reglas derivadas (compra superada, venta recuperada, cliente en riesgo) como consultas y no como columnas. Alineé el ticket T-DB-01 con el modelo.

**Prompt 2:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** el modelo cambió para sostener la medición y la privacidad. Tablas nuevas `consent_events` (respaldo de cada aceptación o baja) y `sale_recalcs` (para deshacer una venta); en `sales`, la fecha de medición congelada (`target_on`) y la versión de cobertura; en `customers`, el grupo de control, la baja y el borrado; y un índice único que impide que una mascota tenga dos bolsas activas. Las reglas de "compra superada" y "venta recuperada" se reemplazaron por la cobertura por mascota y la "venta no perdida". El alimento pasó a gramos enteros.

---

### 4. Especificación de la API

**Prompt 1:** escribir la API y armar el README de la entrega

*Modelo:* Claude Opus 5.5. *Herramienta:* Claude Code (app de escritorio).

Después de que el agente propusiera seguir con la API en OpenAPI y el volcado al `readme.md`:

```
Sí, seguí
```

**Qué salió:**
- `docs/api/openapi.yaml` (OpenAPI 3.1) con los endpoints de las tres historias principales: `POST /api/v1/sales` (HU-05), `GET /api/v1/notices/pending` (HU-07) y `GET /api/v1/reports/recovered` (HU-08). También tiene `POST /api/v1/notices`, que necesita el ticket de front, y esquemas, ejemplos y errores (`401`/`404`/`409`/`422`) coherentes con los tickets. Validé que el YAML sea correcto.
- El `readme.md` completo según la plantilla: ficha, descripción, arquitectura, modelo de datos, API, 3 historias y 3 tickets. Las secciones de arquitectura, modelo, historias y tickets se armaron con un script a partir de `docs/`, para que el README y la documentación detallada digan exactamente lo mismo. También verifiqué que todos los enlaces del README apunten a archivos existentes.

**Prompt 2:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** el contrato pasó de 4 operaciones a las **32** de la tabla de rutas (versión 0.6.0). `GET /api/v1/reports/recovered` se reemplazó por `GET /api/v1/reports/effect`. Ninguna respuesta dice quién está en el grupo de control ni expone la fecha de medición, y la búsqueda de clientes y el teléfono viajan en el cuerpo, no en la URL. Se validó con un chequeo propio (referencias, parámetros de ruta y 23 ejemplos contra su esquema); no se pudo correr un linter de OpenAPI.

---

### 5. Historias de Usuario

**Prompt 1:** pasar del PRD al backlog

```
Sí, sigamos
```

**Qué salió:** 11 historias en `docs/historias.md`, con formato Como/Quiero/Para, criterios Given/When/Then como reglas de negocio con números concretos, y prioridad MoSCoW. Al revisarlas con INVEST, el agente marcó HU-05 y HU-08 como las más grandes y detectó que el redondeo de la fecha no estaba definido.

**Prompt 2:** decidir el redondeo de la fecha de reposición

```
Sí, hacia abajo
```

**Qué salió:** la duración de la bolsa se redondea hacia abajo (37,5 días → 37) para que el aviso llegue un día antes y no tarde. Lo agregué al RF-07 del PRD para que el PRD y la historia digan lo mismo.

**Prompt 3:** agregar una historia que faltaba

```
agrega a should la historia para corregir
```

**Qué salió:** HU-12, *Corregir o borrar una venta mal cargada* (Should), con criterios sobre recalcular la fecha, sacar la venta de los avisos y del pedido sugerido, y descontarla del panel de recuperadas.

**Después de la revisión** ([Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes)): quedaron 15 historias. HU-12 pasó a Must, y se agregaron HU-13 (pedidos de privacidad de un cliente), HU-14 (importar clientes desde un CSV) y HU-15 (configurar el local). Los ejemplos numéricos de HU-05 y HU-08 se rehicieron para la cobertura por mascota y el grupo de control.

---

### 6. Tickets de Trabajo

**Prompt 1:** priorizar los tickets antes que el harness

El agente propuso armar primero el harness del repo (`CLAUDE.md`); preferí cerrar antes el contenido de la entrega 1:

```
Primero los tickets
```

*Decisiones en las preguntas del agente:* front **React + Vite** (SPA aparte que consume una API JSON, como en FlowSync) y back en Go **liviano**: `net/http` + `chi`, `pgx` + `sqlc` y migraciones con `goose`, en vez de un framework con ORM.

**Qué salió:** `docs/tickets.md` con los 3 tickets que pide la plantilla: **T-DB-01** (esquema inicial, con las reglas del producto como restricciones de la base y un test que hace fallar cada una), **T-BE-01** (`POST /api/v1/sales` con la regla de cálculo como función pura, tabla de errores y transacción) y **T-FE-01** (pantalla "Avisos del día" con el link de WhatsApp, estados y tests con Vitest + MSW). Cada uno con historia, alcance, fuera de alcance, criterios, tests, estimación y dependencias.

**Prompt 2:** resolver un agujero del ticket de backend

El agente señaló que no estaba claro si el precio de la venta era por bolsa o total:

```
El precio de la venta es por la venta pero deberia verse que incluye el total/venta
```

**Qué salió:** la venta guarda **dos valores**: el precio por bolsa, copiado del producto en ese momento para que un cambio de precio no altere ventas viejas, y el **total cobrado**, que se puede corregir por un descuento. Siempre se muestra con su desglose ("2 × $45.900 = $91.800"). Lo propagué al PRD (RF-06 y métrica de monto recuperado), a HU-05 y a los tickets T-DB-01 y T-BE-01.

**Prompt 3:** el objetivo de la [Revisión de la propuesta](#revisión-de-la-propuesta-con-un-equipo-de-agentes) (`/goal Obtener una propuesta viable…`).

**Qué salió:** el backlog completo y estimado, que reemplaza la cuenta de unas 30 horas: Must de **97 puntos** en dos hitos (A, 77 puntos: demo con datos inventados; B, 20 puntos: lo que falta para cargar datos reales), más 16 puntos de Should y 2 de Could. También el orden de construcción, qué se corta si no alcanza el tiempo y la regla de que sin el Hito B no se cargan datos reales.

---

### 7. Pull Requests

*En la entrega 1 hubo un solo pull request, el [#42](https://github.com/LIDR-academy-temp/AI4Devs-finalproject/pull/42) hacia el repositorio del curso, con la documentación; todavía no hay PR de código. Los prompts de esta sección se documentan a partir de la entrega 2, con los primeros PR de código.*

---

## Revisión de la documentación y recorte del alcance

**Prompt 1:** validar la documentación

*Modelo:* Claude Opus 5.5. *Herramienta:* Claude Code (app de escritorio, comando `/verify`).

```
hace una revision y valida las ultimas modificaciones sobre la documentacion
```

**Qué salió:** chequeos automáticos de enlaces, anclas, IDs (RF, RNF, HU, tickets, ADR), YAML y referencias del OpenAPI, columnas contra el modelo de datos, rutas contra el contrato y README contra `docs/`: todo coherente. Dos hallazgos de fondo: con un retorno base del 75 % el efecto máximo es de 25 puntos y el piloto solo confirma efectos de unos 20, y el alcance Must (≈ 97 h) triplicaba las ≈ 30 h del proyecto final.

**Prompt 2:** cerrar los hallazgos y acotar el alcance

```
subi todo a mi repo. luego resolve los hallazgos. respecto al alcance, acotalo al tiempo de trabajo correspondiente
```

```
a la pregunta Ajusto el PRD para dejar explícito el techo del efecto del piloto?. Realiza el ajuste
```

**Qué salió:** PRD v2.2 con el **techo del efecto** explícito (§4) y el **corte del máster** (§5.1). En `tickets.md`, una columna con las horas del corte y una tabla de qué entra y qué no en cada ticket: **≈ 31 h** con el flujo principal de punta a punta, siempre con datos inventados. Afuera quedan la pregunta de arrastre, el intervalo y la plata del panel, los roles, la configuración, la privacidad completa, los recálculos, la corrección de ventas, la demanda prevista, el CSV y la foto con IA, que son las funciones que solo importan antes de cargar datos reales. También quedó aclarado en el modelo por qué `client_request_id` admite `NULL`.
