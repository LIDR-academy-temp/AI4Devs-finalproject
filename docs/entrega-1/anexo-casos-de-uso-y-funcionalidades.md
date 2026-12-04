# Anexo · Casos de uso y funcionalidades de RaízA3

Esquema de referencia que une **actores → casos de uso → funcionalidades (F1–F8) → historias (HU) → módulos → endpoints**.
Derivado de los docs 0 (ficha), 1 (producto), 4 (API) y 5 (historias). Las prioridades son las de la ficha: **P1** imprescindible · **P2** núcleo de IA · **P3** si hay tiempo.

---

## 1. Actores

| Actor | Quién es | Alcance |
|---|---|---|
| **Autor** | Miembro del equipo que crea y completa un A3 | Edita su A3 y lo avanza de estado. No puede cerrarlo |
| **Facilitador** | Líder de equipo, coach Lean o responsable de calidad, asignado **por A3** | Revisa y aprueba el cierre. Nunca es el autor del mismo A3 |
| **Administrador de equipo** | Quien crea el equipo | Elige el rubro y genera códigos de invitación |
| **Miembro (lectura)** | Integrante del equipo sin rol en ese A3 | Ve el A3 en modo lectura |
| **Responsable de calidad** | Especialización de Autor / Facilitador en los A3 de **No conformidad** | Registra la corrección inmediata y verifica la eficacia |
| **Evaluador (demo)** | Quien prueba la app sin API key | Recorre el flujo completo con el coach simulado |
| 🤖 **Proveedor LLM** | Sistema externo detrás del puerto `ProveedorLlm` (real o simulado) | Responde revisiones en JSON validado |

> El rol es **por A3**, no global: una misma persona es autora de un A3 y facilitadora de otro.

---

## 2. Diagrama de casos de uso

```mermaid
flowchart LR
    AU(["👤 Autor"])
    FA(["👤 Facilitador"])
    AD(["👤 Admin de equipo"])
    RC(["👤 Responsable<br/>de calidad"])
    EV(["👤 Evaluador<br/>demo"])

    subgraph IDE["identidad · F1 Cuenta y equipos (P1)"]
        CU01["CU-01 Iniciar sesión"]
        CU02["CU-02 Crear equipo y elegir rubro"]
        CU03["CU-03 Generar código de invitación"]
        CU04["CU-04 Unirse a un equipo con código"]
    end

    subgraph INF["informes · F2 Gestión del A3 · F3 Causa raíz · F4 Métricas (P1)"]
        CU06["CU-06 Listar y filtrar A3 del equipo"]
        CU07["CU-07 Crear A3 (cero o plantilla · Mejora o NC)"]
        CU09["CU-09 Editar secciones con guardado automático"]
        CU10["CU-10 Registrar métricas base / objetivo / resultado"]
        CU11["CU-11 Analizar con 5 porqués"]
        CU12["CU-12 Clasificar causas con Ishikawa del rubro"]
        CU13["CU-13 Marcar causas raíz"]
        CU14["CU-14 Definir contramedidas y plan"]
        CU16["CU-16 Asignar facilitador"]
        CU17["⭐ CU-17 Avanzar el A3 por los estados PDCA"]
        CU18["CU-18 Cerrar el A3 con una decisión"]
        CU19["CU-19 Consultar historial de estados"]
        CU20["CU-20 Imprimir el A3 en una hoja"]
    end

    subgraph NC["informes · A3 de No conformidad (P2)"]
        CU21["⭐ CU-21 Registrar origen, norma, requisito<br/>y corrección inmediata"]
        CU22["CU-22 Verificar la eficacia y cerrar"]
    end

    subgraph COA["coach · F5 Coach IA (P2)"]
        CU24["⭐ CU-24 Pedir una revisión al coach"]
        CU25["CU-25 Aceptar o descartar observaciones"]
        CU26["CU-26 Usar la app en modo demo sin API key"]
    end

    subgraph CON["conocimiento · F6 A3 similares (P3)"]
        CU27["CU-27 Ver A3 similares del equipo"]
    end

    LLM[["🤖 Proveedor LLM<br/>real o simulado"]]

    AD --> CU02 & CU03
    AU --> CU01 & CU04 & CU06 & CU07 & CU09 & CU10
    AU --> CU11 & CU12 & CU13 & CU14 & CU16 & CU17 & CU27
    AU --> CU24 & CU25
    FA --> CU01 & CU06 & CU18 & CU19 & CU20
    RC --> CU21 & CU22
    EV --> CU26

    CU24 -.->|puerto ProveedorLlm| LLM
    CU26 -.->|perfil demo| LLM
    CU17 -.->|requiere| CU10
    CU17 -.->|requiere| CU13
    CU18 -.->|requiere| CU10
    CU22 -.->|extiende| CU18
    CU21 -.->|extiende| CU07

    classDef estrella fill:#fff4d6,stroke:#d99e00,stroke-width:2px
    class CU17,CU21,CU24 estrella
```

Líneas punteadas = dependencias entre casos de uso (`requiere`, `extiende`) o salida hacia un sistema externo.

---

## 3. Catálogo de casos de uso

### F1 · Cuenta y equipos — módulo `identidad` (P1)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-01 | Iniciar sesión | Todos | HU-01 | `POST /api/auth/login` | Error genérico sin revelar qué falló · bloqueo tras 5 intentos/min |
| CU-02 | Crear equipo y elegir rubro | Admin | HU-02 | `POST /api/equipos` | El rubro es obligatorio: define Ishikawa, plantillas y contexto del coach |
| CU-03 | Generar código de invitación | Admin | HU-02 | `POST /api/equipos/{id}/invitaciones` | Vence a los 7 días y tiene usos limitados · solo el admin |
| CU-04 | Unirse a un equipo con código | Miembro | HU-03 | `POST /api/invitaciones/{codigo}/aceptar` | Código vencido o sin usos → inválido · si ya es miembro, no descuenta uso |
| CU-05 | Consultar presets de rubro | Sistema | HU-02, HU-08 | `GET /api/rubros` | Los rubros son **datos de configuración**, no código (ADR-010) |

### F2 · Gestión del A3 — módulo `informes` (P1)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-06 | Listar y filtrar A3 del equipo | Miembro | HU-04 | `GET /api/equipos/{id}/informes?estado=&tipo=` | Solo los A3 del propio equipo (previene BOLA) |
| CU-07 | Crear A3 desde cero o desde plantilla | Autor | HU-04, HU-17 | `POST /api/equipos/{id}/informes` | Nace en Borrador con el creador como autor · título ≥ 5 caracteres |
| CU-08 | Elegir plantilla de ejemplo | Autor | HU-04 | `GET /api/plantillas?rubro=` | Primero las plantillas del rubro del equipo, el resto debajo (6 en total) |
| CU-09 | Editar secciones con guardado automático | Autor | HU-05 | `PATCH /api/informes/{id}` | Guarda tras 1 s de inactividad · reintento sin conexión · lectura si no es autor ni facilitador |
| CU-10 | Registrar métricas | Autor | HU-06 | `PUT /api/informes/{id}/metricas` | Nombre, unidad, **sentido**, línea base, objetivo y resultado · gráfico antes/objetivo/después |
| CU-16 | Asignar facilitador | Autor / Admin | HU-11 | `PUT /api/informes/{id}/facilitador` | **Nadie facilita su propio A3** |
| CU-17 ⭐ | Avanzar el A3 por los estados PDCA | Autor | HU-10 | `POST /api/informes/{id}/transiciones` | Devuelve **todos** los faltantes · control de edición simultánea por versión · 403 a usuarios ajenos |
| CU-18 | Cerrar el A3 con una decisión | Facilitador | HU-11 | `POST /api/informes/{id}/transiciones` | Solo el facilitador · todas las métricas con resultado · decisión estandarizar / iterar |
| CU-19 | Consultar historial de estados | Miembro | HU-10 | `GET /api/informes/{id}/historial` | Quién, cuándo y de qué estado a cuál: evidencia de la acción correctiva |
| CU-20 | Imprimir el A3 en una hoja | Facilitador / Autor | HU-15 | Ruta `/a3/:id/imprimir` | 7 secciones en una hoja apaisada, sin menús (ADR-008: CSS, no PDF en backend) |

### F3 · Análisis de causa raíz (P1) · F4 · Métricas (P1)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-11 | Analizar con 5 porqués | Autor | HU-07 | `PUT /api/informes/{id}/cadenas-porques` | 1 a 3 cadenas · máximo 5 niveles por cadena |
| CU-12 | Clasificar causas con Ishikawa | Autor | HU-08 | `PUT /api/informes/{id}/causas-ishikawa` | Solo las categorías del rubro del A3; otra categoría → rechazo con las válidas |
| CU-13 | Marcar causas raíz | Autor | HU-07, HU-08 | `PUT /api/informes/{id}/causas-raiz` | Las causas raíz de ambas técnicas quedan vinculables a contramedidas |
| CU-14 | Definir contramedidas y plan | Autor | HU-09 | `PUT /api/informes/{id}/contramedidas` | Cada contramedida vinculada a ≥ 1 causa raíz · responsables solo del equipo |
| CU-15 | Completar una acción del plan | Autor | HU-09 | `PATCH /api/informes/{id}/acciones/{accionId}` | Registra la fecha de completado |

### A3 de No conformidad — módulo `informes` (P2)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-21 ⭐ | Registrar la no conformidad y su corrección inmediata | Responsable de calidad | HU-17 | `PUT /api/informes/{id}/no-conformidad` | Origen, norma y requisito (solo nº de cláusula) · en un A3 de Mejora → 422 |
| CU-22 | Verificar la eficacia y cerrar | Responsable de calidad (facilitador) | HU-18 | `PUT /api/informes/{id}/verificacion-eficacia` + transición | Sin verificación no cierra · la fecha debe ser posterior a la última acción |
| CU-23 | Avisar de otra NC abierta sobre el mismo requisito | Sistema | HU-17 esc. 4 | — | Al crear, enlaza la no conformidad abierta del mismo requisito en el equipo |

> Un **solo agregado** cubre los dos tipos de A3: la No conformidad agrega campos y reglas, no un modelo aparte (ADR-011).

### F5 · Coach IA — módulo `coach` (P2)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-24 ⭐ | Pedir una revisión al coach | Autor | HU-12 | `POST /api/informes/{id}/secciones/{seccion}/revisiones` | Solo 3 secciones (situación actual, objetivo, causa raíz) · caché por hash · límite por minuto · enmascarado de datos personales · JSON validado contra esquema · contenido del A3 tratado como datos |
| CU-25 | Aceptar o descartar observaciones | Autor | HU-13 | `PATCH /api/observaciones/{id}` | **El coach nunca escribe en el A3**: solo sugiere (ADR-004) · queda registrado quién y cuándo |
| CU-26 | Usar la app en modo demo sin API key | Evaluador | HU-14 | perfil `demo` | Proveedor simulado, costo USD 0 · la cabecera avisa que el coach está simulado |

### F6 · A3 similares — módulo `conocimiento` (P3)

| CU | Caso de uso | Actor | HU | Endpoint | Regla clave |
|---|---|---|---|---|---|
| CU-27 | Ver A3 similares del equipo | Autor | HU-16 | `GET /api/informes/{id}/similares` | Hasta 3 resultados con similitud ≥ 0,75 · **filtrado siempre por equipo** (LLM08) |
| CU-28 | Generar embeddings en segundo plano | Sistema | HU-16 esc. 4 | — | Asíncrono al guardar, sin bloquear la edición · índice HNSW en pgvector |

---

## 4. Los casos de uso sobre el ciclo PDCA

Qué habilita cada transición y qué caso de uso la ejecuta:

```mermaid
stateDiagram-v2
    [*] --> Borrador: CU-07 Crear A3
    Borrador --> Analisis: CU-17 · antecedentes + métrica con línea base +<br/>objetivo con meta y fecha futura<br/>(NC: + CU-21 corrección inmediata)
    Analisis --> Implementacion: CU-17 · ≥ 1 causa raíz · cada contramedida<br/>vinculada · cada acción con responsable y fecha
    Implementacion --> Seguimiento: CU-17 · ≥ 1 acción del plan completada
    Seguimiento --> Cerrado: CU-18 · resultado en todas las métricas + decisión<br/>(NC: + CU-22 verificación de eficacia)
    Cerrado --> [*]

    note right of Borrador
        CU-09 editar · CU-10 métricas
        CU-24 coach (situación actual, objetivo)
    end note
    note right of Analisis
        CU-11 porqués · CU-12 Ishikawa
        CU-13 causas raíz · CU-14 contramedidas
        CU-24 coach (causa raíz) · CU-27 similares
    end note
```

Si falta algo, el sistema **no avanza** y lista todo lo que falta, indicando la sección. El cierre lo ejecuta el facilitador, que nunca es el autor.

---

## 5. Mapa de funcionalidades

```mermaid
mindmap
  root((RaízA3))
    F1 Cuenta y equipos · P1
      Login con JWT
      Equipo con rubro
      Invitación por código
      Roles por A3
    F2 Gestión del A3 · P1
      7 secciones PDCA
      Guardado automático
      Estados con reglas
      Historial de cambios
      Tipo Mejora
      Tipo No conformidad · P2
    F3 Causa raíz · P1
      5 porqués · 1 a 3 cadenas
      Ishikawa por rubro
      Marcado de causas raíz
    F4 Métricas · P1
      Línea base
      Objetivo con fecha
      Resultado y gráfico
    F5 Coach IA · P2
      Revisión de 3 secciones
      Observaciones con severidad
      Aceptar o descartar
      Modo demo simulado
    F6 A3 similares · P3
      Embeddings pgvector
      Similitud mayor o igual a 0,75
      Aislamiento por equipo
    F7 Vista de impresión · P2
      Una hoja apaisada
    F8 Plantillas · P1
      6 ejemplos de 3 rubros
```

---

## 6. Cobertura: historias ↔ casos de uso

| HU | Historia | CU que la implementan | Prioridad |
|---|---|---|---|
| HU-01 | Iniciar sesión | CU-01 | P1 |
| HU-02 | Crear equipo e invitar | CU-02, CU-03, CU-05 | P1 |
| HU-03 | Unirse con código | CU-04 | P1 |
| HU-04 | Crear A3 desde cero o plantilla | CU-06, CU-07, CU-08 | P1 |
| HU-05 | Secciones con guardado automático | CU-09 | P1 |
| HU-06 | Métricas | CU-10 | P1 |
| HU-07 | 5 porqués | CU-11, CU-13 | P1 |
| HU-08 | Ishikawa | CU-12, CU-13 | P1 |
| HU-09 | Contramedidas y plan | CU-14, CU-15 | P1 |
| HU-10 ⭐ | Estados PDCA | CU-17, CU-19 | P1 |
| HU-11 | Cierre por el facilitador | CU-16, CU-18 | P1 |
| HU-12 ⭐ | Revisión del coach | CU-24 | P2 |
| HU-13 | Aceptar o descartar observaciones | CU-25 | P2 |
| HU-14 | Modo demo | CU-26 | P2 |
| HU-15 | Imprimir en una hoja | CU-20 | P2 |
| HU-16 | A3 similares | CU-27, CU-28 | P3 |
| HU-17 ⭐ | Registrar no conformidad | CU-07, CU-21, CU-23 | P2 |
| HU-18 | Verificar eficacia y cerrar | CU-22 | P2 |

**28 casos de uso** cubren las **18 historias** del backlog (66 puntos).
