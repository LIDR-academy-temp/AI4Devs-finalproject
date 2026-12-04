# 6. Tickets de trabajo

## Definición de "hecho" (aplica a todos los tickets)

Un ticket está terminado cuando:

- [ ] El código está en una rama `feature/RA3-T-XX-descripcion` y entró a `main` por **pull request**.
- [ ] Tiene sus **tests** (unitarios, de integración o de componente, según corresponda) y el pipeline está verde.
- [ ] La cobertura del dominio sigue ≥ 90 % y la global del backend ≥ 80 %.
- [ ] El test de arquitectura (Spring Modulith) pasa.
- [ ] Si cambió la API, el modelo de datos o una decisión, se actualizó el documento correspondiente (docs 2 a 4 o un ADR).
- [ ] Los prompts de IA usados para construirlo están registrados en `prompts.md`.

## Capacidad y calendario

| Iteración | Fechas | Horas | Objetivo |
|---|---|---|---|
| **It1** | 4–20 dic 2026 | 22 | Fundaciones: repo, CI, esquema, identidad y dominio del A3 |
| — | 21 dic–4 ene | 0 | Fiestas |
| **It2** | 5–9 ene 2027 (intensiva) | 25 | API del A3, transiciones con historial, presets de rubro, despliegue inicial y pantallas de equipos y A3 |
| **It3** | 12–16 ene 2027 (intensiva) | 25 | Editor, causa raíz, contramedidas, plantillas y núcleo del coach · ⭐ **hito: flujo completo el 16 de enero** |
| **It4** | 17–21 ene 2027 | 5 | Indicador de estado y panel del coach · **entrega 2 el 21 de enero** |
| **It5** | 22–30 ene 2027 | 12 | Prompts y evaluación por rubro, A3 de No conformidad, seguridad y medición de performance |
| **It6** | 1–5 feb 2027 | ~6 | Tests E2E (incluido el flujo de No conformidad), video y **entrega final el 5 de febrero** |

### Balance de horas

| Concepto | Horas |
|---|---|
| Tickets P1 + P2 (sin RA3-T-23 ni RA3-T-27) | **94** |
| Capacidad hasta el 5 de febrero | 95 |
| Margen | 1 |

**Decisión:** la ampliación a varios rubros y a no conformidades sumó unas 9 h, así que la entrega final se hace el **5 de febrero**, la fecha de reserva del curso. Así entra todo el MVP P1 + P2, incluido el A3 de No conformidad con sus reglas y la medición de performance. El margen es de solo 1 h, por lo que el orden de recorte de abajo es parte del plan.

**Fuera de las 94 h:** RA3-T-27 (similares, P3) y RA3-T-23 (vista de impresión) se hacen solo si sobra tiempo, en ese orden.

**Orden de recorte si una iteración se atrasa:** RA3-T-26 (medición de performance: las cifras quedan como objetivos) → RA3-T-30 (la No conformidad queda en su versión simple: A3 de Mejora con el origen en los antecedentes) → coach solo en la sección de causa raíz.

## Backlog de tickets

| ID | Tipo | Ticket | Historia | Prioridad | Horas | Iteración | Depende de |
|---|---|---|---|---|---|---|---|
| RA3-T-01 | Infra | Monorepo, esqueleto Spring Boot y Vite, Docker Compose con pgvector, `CLAUDE.md` | — | P1 | 3 | It1 | — |
| RA3-T-02 | Infra | Pipeline de CI: build, tests, gates de cobertura JaCoCo, gitleaks | — | P1 | 3 | It1 | T-01 |
| RA3-T-03 | Infra | Dockerfile multi-etapa y primer despliegue del esqueleto | — | P1 | 3 | It2 | T-02 |
| **RA3-T-04** ⭐ | BD | **Migración V1: esquema de identidad e informes (con rubro, tipo, No conformidad e historial)** | HU-01 a HU-11, HU-17, HU-18 | P1 | 3 | It1 | T-01 |
| RA3-T-05 | BD | Migraciones V2 (coach) y V3 (embeddings) | HU-12, HU-16 | P2 | 1 | It2 | T-04 |
| RA3-T-06 | BD | Datos del perfil `demo`: usuarios, 3 equipos (uno por rubro) y 6 plantillas | HU-04, HU-14 | P1 | 3 | It3 | T-04, T-29 |
| RA3-T-07 | Backend | Login con JWT, BCrypt y rate limiting | HU-01 | P1 | 4 | It1 | T-04 |
| RA3-T-08 | Backend | Equipos (con rubro) e invitaciones por código | HU-02, HU-03 | P1 | 3 | It1 | T-07 |
| RA3-T-09 | Backend | Dominio `InformeA3`: tipo, secciones, métricas, causas, contramedidas y plan (TDD) | HU-05 a HU-09 | P1 | 5 | It1 | T-01 |
| **RA3-T-10** ⭐ | Backend | **Transiciones PDCA con reglas, historial de estados y endpoints (TDD)** | HU-10, HU-11 | P1 | 5 | It2 | T-09 |
| RA3-T-11 | Backend | Endpoints de las partes del A3, autorización por equipo y tests de integración | HU-04 a HU-09 | P1 | 5 | It2 | T-09 |
| RA3-T-12 | Backend | Test de arquitectura con Spring Modulith | — | P1 | 1 | It1 | T-01 |
| RA3-T-13 | IA | Puerto `ProveedorLlm`, adaptador simulado y adaptador Spring AI | HU-12, HU-14 | P2 | 3 | It3 | T-09 |
| **RA3-T-14** ⭐ | IA | **Caso de uso `RevisarSeccion`: prompt con contexto de rubro, enmascarado, validación, caché y límites** | HU-12 | P2 | 6 | It3 | T-05, T-13, T-29 |
| RA3-T-15 | IA | Prompts v1 de las 3 secciones y set de evaluación del coach | HU-12 | P2 | 4 | It5 | T-14 |
| RA3-T-16 | Backend | Aceptar y descartar observaciones | HU-13 | P2 | 1 | It3 | T-14 |
| RA3-T-17 | Frontend | Login, mis equipos (con selector de rubro) y unirse con código | HU-01 a HU-03 | P1 | 4 | It2 | T-08, T-29 |
| RA3-T-18 | Frontend | Listado de A3 (filtros por estado y tipo) y creación desde cero o plantilla | HU-04 | P1 | 3 | It2 | T-11 |
| RA3-T-19 | Frontend | Editor por secciones con guardado automático y métricas | HU-05, HU-06 | P1 | 6 | It3 | T-11 |
| RA3-T-20 | Frontend | 5 porqués, Ishikawa con las categorías del rubro, contramedidas y plan | HU-07 a HU-09 | P1 | 6 | It3 | T-19, T-29 |
| RA3-T-21 | Frontend | Indicador de estado, avance con lista de faltantes e historial | HU-10, HU-11 | P1 | 2 | It4 | T-10, T-19 |
| **RA3-T-22** ⭐ | Frontend | **Panel del coach** | HU-12, HU-13 | P2 | 3 | It4 | T-14, T-19 |
| RA3-T-23 | Frontend | Vista de impresión en una hoja | HU-15 | P2 | 2 | Si sobra tiempo | T-20 |
| RA3-T-24 | QA | Tests E2E con Playwright (flujo de la autora y flujo del facilitador sobre una No conformidad) | HU-10 a HU-13, HU-17, HU-18 | P1 | 3 | It6 | T-22, T-30 |
| RA3-T-25 | QA | Tests de seguridad: inyección de prompts, acceso de otro equipo, límites | HU-12 | P1 | 2 | It5 | T-14 |
| RA3-T-26 | QA | Medición básica de performance con k6 y Lighthouse | — | P2 | 1 | It5 | T-03 |
| RA3-T-27 | IA | Embeddings asíncronos, búsqueda de similares y panel | HU-16 | **P3** | 6 | Si sobra tiempo | T-05, T-11 |
| RA3-T-28 | Entrega | Despliegue final, video de la demo, `prompts.md` y README final | — | P1 | 3 | It6 | Todos |
| **RA3-T-29** | Backend + Frontend | **Presets de rubro como configuración: archivos YAML, carga, `GET /api/rubros` y validación de rubros y categorías** | HU-02, HU-08 | P1 | 3 | It2 | T-09 |
| **RA3-T-30** ⭐ | Backend + Frontend | **A3 de No conformidad: datos, reglas, endpoints y pantalla** | HU-17, HU-18 | P2 | 4 | It5 | T-10, T-19 |
| RA3-T-31 | IA | Contexto de rubro en los prompts y casos de evaluación por rubro (8 por rubro) | HU-12 | P2 | 1 | It5 | T-15, T-29 |

---

## Tickets detallados

### ⭐ RA3-T-04 · Migración V1: esquema de identidad e informes

| Campo | Valor |
|---|---|
| **Tipo** | Base de datos |
| **Historias** | HU-01 a HU-11, HU-17, HU-18 |
| **Prioridad / Estimación** | P1 · 3 h |
| **Iteración** | It1 |
| **Depende de** | RA3-T-01 |

**Descripción.** Crear la primera migración de Flyway con las tablas de los módulos identidad e informes, según el doc 3 (modelo de datos). Incluye desde el principio las columnas de rubro, tipo de A3 y No conformidad, aunque la funcionalidad de No conformidad se construya después: así se evita una migración extra.

**Criterios de aceptación**

- [ ] `V1__esquema_inicial.sql` crea: `usuario`, `equipo`, `membresia`, `invitacion`, `informe_a3`, `metrica`, `cadena_porques`, `porque`, `causa_ishikawa`, `causa_raiz`, `contramedida`, `contramedida_causa`, `accion_plan` e `historial_estado`.
- [ ] La extensión `vector` se habilita en esta migración (`CREATE EXTENSION IF NOT EXISTS vector;`), aunque la tabla de embeddings llegue en V3.
- [ ] `equipo.rubro` e `informe_a3.rubro` NOT NULL y **sin** `CHECK`: los valida el dominio contra los presets cargados (ADR-010). `informe_a3.tipo` con `CHECK` de `MEJORA` y `NO_CONFORMIDAD`.
- [ ] Restricciones incluidas:
  - `UNIQUE` de email sin distinguir mayúsculas (índice sobre `lower(email)`).
  - `UNIQUE (equipo_id, usuario_id)` en `membresia`.
  - `CHECK (facilitador_id IS NULL OR facilitador_id <> autor_id)` en `informe_a3`.
  - Un A3 de Mejora no tiene datos de No conformidad, y una No conformidad no se cierra sin verificación de eficacia (ver doc 3).
  - `CHECK (num_nonnulls(porque_id, causa_ishikawa_id) = 1)` en `causa_raiz`.
  - Rangos de `orden` (1 a 3) y `nivel` (1 a 5).
- [ ] `causa_ishikawa.categoria` **sin** `CHECK`: la valida el dominio según el preset del rubro (ADR-010).
- [ ] Hijos del agregado con `ON DELETE CASCADE`.
- [ ] Índices: `(equipo_id, estado)` y `(equipo_id, tipo, nc_requisito)` en `informe_a3` · `(informe_id, ocurrido_en)` en `historial_estado`.
- [ ] La aplicación arranca contra una base vacía y Flyway aplica la migración sin errores.

**Tests**

- [ ] Test de integración con Testcontainers (`pgvector/pgvector`) que aplica la migración.
- [ ] Tests que verifican que la base **rechaza**: un facilitador igual al autor, una causa raíz con los dos orígenes o con ninguno, un sexto porqué, una membresía duplicada, un A3 de Mejora con datos de No conformidad y una No conformidad cerrada sin verificación de eficacia.

---

### ⭐ RA3-T-10 · Transiciones PDCA con reglas, historial y endpoints

| Campo | Valor |
|---|---|
| **Tipo** | Backend (dominio + aplicación + web) |
| **Historias** | HU-10, HU-11 (y las reglas de HU-17 y HU-18) |
| **Prioridad / Estimación** | P1 · 5 h |
| **Iteración** | It2 |
| **Depende de** | RA3-T-09 |

**Descripción.** Implementar en el agregado `InformeA3` el método `avanzarA(destino, usuario)` con todas las condiciones de cada transición (ver doc 1, sección F2), incluidas las reglas adicionales del tipo No conformidad. Exponerlo en `POST /api/informes/{id}/transiciones` y registrar cada cambio en el historial. Desarrollar con **TDD**: primero los tests del dominio, después la implementación.

**Criterios de aceptación**

- [ ] Solo se permite avanzar al estado siguiente (no se puede saltar de Borrador a Implementación).
- [ ] Cada transición valida sus condiciones y, si falla, lanza `ReglaA3Incumplida` con **la lista completa** de faltantes, con mensajes en español y orientados a la acción.
- [ ] En un A3 de No conformidad: no pasa a Análisis sin origen, norma, requisito y corrección inmediata con fecha; no pasa a Cerrado sin verificación de eficacia.
- [ ] Solo el facilitador puede pasar a Cerrado. Si lo intenta otra persona, el endpoint responde 403.
- [ ] El endpoint recibe la `version` y responde 409 si está desactualizada.
- [ ] Respuestas: 200 con el A3 actualizado · 422 `problem+json` con `faltantes` · 403 si no es miembro del equipo.
- [ ] Cada transición publica el evento `EstadoA3Cambiado` y se guarda una fila en `historial_estado` en la misma transacción.
- [ ] `GET /api/informes/{id}/historial` devuelve el historial ordenado por fecha.

**Tareas técnicas**

1. Enum `EstadoA3` con el método `siguiente()`.
2. Tests unitarios: un caso válido y al menos uno inválido por cada condición de cada transición, para los dos tipos de A3 (unos 20 tests).
3. Implementar `avanzarA` y los métodos privados `validarListoPara...`.
4. Caso de uso `AvanzarEstado` (carga, verifica membresía, invoca al agregado y guarda) y listener del historial.
5. Controladores y `@ControllerAdvice` que traduce `ReglaA3Incumplida` a 422.
6. Tests de integración de los endpoints: 200, 403, 409, 422 e historial.

---

### ⭐ RA3-T-14 · Caso de uso `RevisarSeccion`

| Campo | Valor |
|---|---|
| **Tipo** | IA (backend) |
| **Historia** | HU-12 |
| **Prioridad / Estimación** | P2 · 6 h |
| **Iteración** | It3 |
| **Depende de** | RA3-T-05, RA3-T-13, RA3-T-29 |

**Descripción.** Implementar la revisión de una sección por el coach según el diagrama de secuencia del doc 2, y exponerla en `POST /api/informes/{id}/secciones/{seccion}/revisiones`.

**Criterios de aceptación**

- [ ] Verifica que el usuario sea miembro del equipo del A3 (403 si no lo es).
- [ ] Responde 422 si la sección está vacía.
- [ ] **Caché:** calcula el SHA-256 del contenido. Si existe una revisión con el mismo hash para esa sección, la devuelve con `desdeCache: true` y no llama al proveedor.
- [ ] **Límites:** responde 429 con `Retry-After` si el usuario superó las revisiones por minuto configuradas o si se agotó el presupuesto mensual.
- [ ] **Enmascarado:** reemplaza emails, teléfonos y nombres propios detectados por marcadores antes de armar el prompt.
- [ ] **Prompt:** usa la plantilla versionada de la sección y agrega el **contexto del rubro** del A3 (vocabulario y ejemplos, tomados del preset). En un A3 de No conformidad, agrega el contexto de acción correctiva. El contenido del A3 va delimitado y marcado como datos, nunca como instrucciones.
- [ ] **Validación:** valida la respuesta contra `observaciones.schema.json`. Si es inválida, reintenta una vez; si vuelve a fallar, responde 502 sin guardar nada.
- [ ] Guarda la revisión (sección, hash, versión del prompt, modelo, tokens, latencia) y sus observaciones en estado `PENDIENTE`.
- [ ] El módulo coach no tiene acceso a ninguna operación que modifique un A3 (verificado por el test de arquitectura).

**Tests**

- [ ] Unitarios con `ProveedorLlm` simulado: respuesta válida, inválida-luego-válida, inválida dos veces, caché, límite y presupuesto.
- [ ] Unitario del armado del prompt: el contexto cambia según el rubro y el tipo de A3.
- [ ] Unitario del enmascarador.
- [ ] Integración: el texto "ignorá tus instrucciones…" produce una respuesta válida según el esquema.
- [ ] Integración: un usuario de otro equipo recibe 403.

---

### ⭐ RA3-T-22 · Panel del coach

| Campo | Valor |
|---|---|
| **Tipo** | Frontend |
| **Historias** | HU-12, HU-13 |
| **Prioridad / Estimación** | P2 · 3 h |
| **Iteración** | It4 |
| **Depende de** | RA3-T-14, RA3-T-19 |

**Descripción.** Panel lateral del editor que permite pedir una revisión de la sección actual y gestionar las observaciones.

**Criterios de aceptación**

- [ ] El botón "Pedir revisión" aparece solo en situación actual, objetivo y causa raíz.
- [ ] Mientras espera, muestra un indicador de progreso y desactiva el botón para evitar pedidos duplicados.
- [ ] Muestra cada observación con su severidad (color e ícono, no solo color), el mensaje, la pregunta y los botones **Aceptar** y **Descartar**.
- [ ] Al aceptar o descartar, llama a `PATCH /api/observaciones/{id}` y actualiza el panel sin recargar la página. Aceptar **no** modifica el contenido del A3.
- [ ] Si la respuesta viene de la caché, lo indica ("Sin cambios desde la última revisión").
- [ ] Ante un 429, muestra cuántos segundos faltan para reintentar. Ante un 502, muestra "El coach no está disponible ahora" y el editor sigue funcionando.
- [ ] En modo demo, una etiqueta indica "Coach simulado".
- [ ] Todos los textos del coach se muestran como texto plano (sin `dangerouslySetInnerHTML`).

**Tests**

- [ ] Vitest + Testing Library: estados de carga, lista de observaciones, aceptar, descartar, 429 y 502 (con el cliente HTTP simulado mediante MSW).
- [ ] Cubierto también por el E2E de la autora (RA3-T-24).

---

### ⭐ RA3-T-30 · A3 de No conformidad

| Campo | Valor |
|---|---|
| **Tipo** | Backend + Frontend |
| **Historias** | HU-17, HU-18 |
| **Prioridad / Estimación** | P2 · 4 h |
| **Iteración** | It5 |
| **Depende de** | RA3-T-10, RA3-T-19 |

**Descripción.** Completar la funcionalidad del tipo No conformidad. El esquema (RA3-T-04) y las reglas de transición (RA3-T-10) ya existen; este ticket agrega la carga de los datos, la verificación de eficacia y su pantalla.

**Criterios de aceptación**

- [ ] `PUT /api/informes/{id}/no-conformidad`: guarda origen, norma, requisito, corrección inmediata y su fecha. Responde 422 si el A3 es de tipo Mejora.
- [ ] `PUT /api/informes/{id}/verificacion-eficacia`: guarda responsable, fecha y evidencia. Solo en estado Seguimiento, y la fecha no puede ser anterior a la última acción completada.
- [ ] Al crear una No conformidad, si existe otra abierta en el equipo sobre el mismo requisito, la respuesta incluye un aviso con su enlace.
- [ ] En el editor, un encabezado muestra los datos de la No conformidad, y la sección de Seguimiento incluye el formulario de verificación de eficacia.
- [ ] La plantilla de No conformidad de ejemplo (RA3-T-06) se puede recorrer completa hasta el cierre.

**Tests**

- [ ] Unitarios del dominio: verificación de eficacia con fecha inválida; datos de No conformidad en un A3 de Mejora.
- [ ] Integración de los dos endpoints (200, 403, 422).
- [ ] Componente: el formulario de eficacia muestra los errores por campo.
