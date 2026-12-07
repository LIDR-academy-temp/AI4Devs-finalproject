# 3. Modelo de datos

## 3.1. Diagrama del modelo de datos

```mermaid
erDiagram
    USUARIO ||--o{ MEMBRESIA : "pertenece a"
    EQUIPO ||--o{ MEMBRESIA : "tiene"
    EQUIPO ||--o{ INVITACION : "genera"
    EQUIPO ||--o{ INFORME_A3 : "contiene"
    USUARIO ||--o{ INFORME_A3 : "es autor de"
    USUARIO |o--o{ INFORME_A3 : "facilita"
    USUARIO |o--o{ INFORME_A3 : "verifica la eficacia de"
    INFORME_A3 ||--o{ METRICA : "mide con"
    INFORME_A3 ||--o{ CADENA_PORQUES : "analiza con"
    CADENA_PORQUES ||--|{ PORQUE : "se compone de"
    INFORME_A3 ||--o{ CAUSA_ISHIKAWA : "clasifica"
    INFORME_A3 ||--o{ CAUSA_RAIZ : "identifica"
    PORQUE |o--o| CAUSA_RAIZ : "origina"
    CAUSA_ISHIKAWA |o--o| CAUSA_RAIZ : "origina"
    INFORME_A3 ||--o{ CONTRAMEDIDA : "propone"
    CONTRAMEDIDA ||--o{ CONTRAMEDIDA_CAUSA : "ataca"
    CAUSA_RAIZ ||--o{ CONTRAMEDIDA_CAUSA : "es atacada por"
    CONTRAMEDIDA ||--o{ ACCION_PLAN : "se ejecuta con"
    USUARIO ||--o{ ACCION_PLAN : "es responsable de"
    INFORME_A3 ||--o{ REVISION_COACH : "recibe"
    REVISION_COACH ||--o{ OBSERVACION : "produce"
    INFORME_A3 ||--o| EMBEDDING_INFORME : "se representa con"
    INFORME_A3 ||--o{ HISTORIAL_ESTADO : "registra"
    USUARIO ||--o{ HISTORIAL_ESTADO : "ejecuta"

    USUARIO {
        uuid id PK
        varchar email UK
        varchar nombre
        varchar password_hash
        timestamptz creado_en
    }
    EQUIPO {
        uuid id PK
        varchar nombre
        varchar rubro "codigo de preset, p. ej. SOFTWARE"
        uuid creado_por FK
        timestamptz creado_en
    }
    MEMBRESIA {
        uuid id PK
        uuid equipo_id FK
        uuid usuario_id FK
        varchar rol_equipo "ADMIN | MIEMBRO"
        timestamptz unido_en
    }
    INVITACION {
        uuid id PK
        uuid equipo_id FK
        varchar codigo UK
        uuid creada_por FK
        timestamptz expira_en
        int usos_maximos
        int usos
    }
    INFORME_A3 {
        uuid id PK
        uuid equipo_id FK
        uuid autor_id FK
        uuid facilitador_id FK "nullable"
        varchar titulo
        varchar tipo "MEJORA | NO_CONFORMIDAD"
        varchar rubro "copiado del equipo al crear"
        varchar estado "BORRADOR | ANALISIS | IMPLEMENTACION | SEGUIMIENTO | CERRADO"
        varchar nc_origen "nullable"
        varchar nc_norma "nullable"
        varchar nc_requisito "nullable"
        text nc_correccion_inmediata "nullable"
        date nc_correccion_fecha "nullable"
        uuid eficacia_verificada_por FK "nullable"
        date eficacia_fecha "nullable"
        text eficacia_evidencia "nullable"
        text antecedentes
        text situacion_actual
        text objetivo_descripcion
        date objetivo_fecha
        varchar decision_cierre "ESTANDARIZAR | ITERAR"
        text conclusion
        varchar plantilla_origen "nullable"
        bigint version "bloqueo optimista"
        timestamptz creado_en
        timestamptz actualizado_en
        timestamptz cerrado_en
    }
    METRICA {
        uuid id PK
        uuid informe_id FK
        varchar nombre
        varchar unidad
        varchar sentido "MENOR_ES_MEJOR | MAYOR_ES_MEJOR"
        numeric linea_base
        numeric valor_objetivo
        numeric resultado "nullable"
    }
    CADENA_PORQUES {
        uuid id PK
        uuid informe_id FK
        smallint orden "1 a 3"
        text problema_inicial
    }
    PORQUE {
        uuid id PK
        uuid cadena_id FK
        smallint nivel "1 a 5"
        text texto
    }
    CAUSA_ISHIKAWA {
        uuid id PK
        uuid informe_id FK
        varchar categoria
        text texto
    }
    CAUSA_RAIZ {
        uuid id PK
        uuid informe_id FK
        uuid porque_id FK "nullable"
        uuid causa_ishikawa_id FK "nullable"
        text descripcion
    }
    CONTRAMEDIDA {
        uuid id PK
        uuid informe_id FK
        varchar titulo
        text descripcion
    }
    CONTRAMEDIDA_CAUSA {
        uuid contramedida_id PK,FK
        uuid causa_raiz_id PK,FK
    }
    ACCION_PLAN {
        uuid id PK
        uuid contramedida_id FK
        text descripcion
        uuid responsable_id FK
        date fecha_limite
        varchar estado "PENDIENTE | EN_CURSO | COMPLETADA"
        timestamptz completada_en
    }
    REVISION_COACH {
        uuid id PK
        uuid informe_id FK
        varchar seccion "SITUACION_ACTUAL | OBJETIVO | CAUSA_RAIZ"
        char hash_contenido "SHA-256"
        varchar version_prompt
        varchar modelo
        int tokens_entrada
        int tokens_salida
        int latencia_ms
        uuid solicitada_por FK
        timestamptz creada_en
    }
    OBSERVACION {
        uuid id PK
        uuid revision_id FK
        varchar tipo
        varchar severidad "ALTA | MEDIA | BAJA"
        text mensaje
        text pregunta
        varchar estado "PENDIENTE | ACEPTADA | DESCARTADA"
        uuid resuelta_por FK "nullable"
        timestamptz resuelta_en
    }
    EMBEDDING_INFORME {
        uuid informe_id PK,FK
        uuid equipo_id FK
        vector embedding "pgvector"
        varchar modelo
        timestamptz generado_en
    }
    HISTORIAL_ESTADO {
        uuid id PK
        uuid informe_id FK
        varchar estado_anterior
        varchar estado_nuevo
        uuid usuario_id FK
        timestamptz ocurrido_en
    }
```

## 3.2. Descripción de entidades principales

Convenciones de todo el esquema:

- **Identificadores:** `uuid` generados por la aplicación.
- **Fechas y horas:** `timestamptz`, guardadas en UTC.
- **Enumeraciones:** `varchar` con restricción `CHECK`. Se prefiere a los tipos `ENUM` de PostgreSQL porque se pueden modificar con una migración simple.
- **Borrado:** los hijos de `informe_a3` se borran en cascada (`ON DELETE CASCADE`), porque son parte del agregado.
- **Migraciones:** Flyway, en `backend/src/main/resources/db/migration`.

### Módulo identidad

#### `usuario`

Persona que usa el sistema.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `email` | varchar(254) | NOT NULL, UNIQUE (sin distinguir mayúsculas) | Email de acceso |
| `nombre` | varchar(100) | NOT NULL | Nombre visible |
| `password_hash` | varchar(100) | NOT NULL | Hash BCrypt, nunca la contraseña |
| `creado_en` | timestamptz | NOT NULL | Fecha de alta |

#### `equipo`

Grupo de personas que comparte sus A3.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `nombre` | varchar(100) | NOT NULL | Nombre del equipo |
| `rubro` | varchar(20) | NOT NULL. Sin `CHECK`: el dominio valida que sea el código de un preset cargado (ADR-010) | Preset de rubro. Hoy: `SOFTWARE`, `INDUSTRIA_AGRO` o `GESTION_SERVICIOS` (ver "Presets de rubro" al final) |
| `creado_por` | uuid | FK → `usuario`, NOT NULL | Quien lo creó (queda como ADMIN) |
| `creado_en` | timestamptz | NOT NULL | Fecha de creación |

#### `membresia`

Relación entre usuarios y equipos.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `equipo_id` | uuid | FK → `equipo`, NOT NULL | Equipo |
| `usuario_id` | uuid | FK → `usuario`, NOT NULL | Usuario |
| `rol_equipo` | varchar(10) | CHECK `ADMIN`, `MIEMBRO` | ADMIN puede generar invitaciones |
| `unido_en` | timestamptz | NOT NULL | Fecha de ingreso |

**Restricción:** `UNIQUE (equipo_id, usuario_id)`: una persona no puede estar dos veces en el mismo equipo.

#### `invitacion`

Código para sumarse a un equipo sin envío de emails.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `equipo_id` | uuid | FK → `equipo`, NOT NULL | Equipo al que invita |
| `codigo` | varchar(12) | NOT NULL, UNIQUE | Código aleatorio legible (p. ej., `RA3-7KQ-M2X`) |
| `creada_por` | uuid | FK → `usuario`, NOT NULL | ADMIN que la generó |
| `expira_en` | timestamptz | NOT NULL | Vencimiento (por defecto, 7 días) |
| `usos_maximos` | int | NOT NULL, CHECK > 0 | Cuántas personas pueden usarla |
| `usos` | int | NOT NULL, CHECK `usos <= usos_maximos` | Cuántas la usaron |

### Módulo informes (agregado `InformeA3`)

#### `informe_a3`

Raíz del agregado. Contiene las secciones de texto y el estado PDCA.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `equipo_id` | uuid | FK → `equipo`, NOT NULL | Equipo dueño del A3 |
| `autor_id` | uuid | FK → `usuario`, NOT NULL | Quien lo crea y completa |
| `facilitador_id` | uuid | FK → `usuario`, NULL | Quien lo revisa y cierra |
| `titulo` | varchar(150) | NOT NULL | Ej.: "Scrap elevado en la línea de envasado" |
| `tipo` | varchar(15) | NOT NULL, CHECK `MEJORA`, `NO_CONFORMIDAD` | Tipo de A3 |
| `rubro` | varchar(20) | NOT NULL | Copia del rubro del equipo al crear el A3. Si el equipo cambia de rubro, los A3 existentes conservan sus categorías |
| `estado` | varchar(15) | NOT NULL, DEFAULT `BORRADOR`, CHECK de los 5 estados | Estado PDCA |
| `antecedentes` | text | | Sección 1 |
| `situacion_actual` | text | | Sección 2 (texto; las métricas van en `metrica`) |
| `objetivo_descripcion` | text | | Sección 3 |
| `objetivo_fecha` | date | | Fecha límite del objetivo |
| `decision_cierre` | varchar(12) | CHECK `ESTANDARIZAR`, `ITERAR`, NULL | Decisión de la sección 7 |
| `conclusion` | text | | Aprendizajes de la sección 7 |
| `plantilla_origen` | varchar(50) | NULL | Plantilla desde la que se creó |
| `nc_origen` | varchar(20) | NULL, CHECK `AUDITORIA_INTERNA`, `AUDITORIA_EXTERNA`, `RECLAMO_CLIENTE`, `PROCESO`, `PROVEEDOR` | Solo No conformidad: de dónde surgió |
| `nc_norma` | varchar(40) | NULL | Solo No conformidad: p. ej., "ISO 9001" |
| `nc_requisito` | varchar(20) | NULL | Solo No conformidad: número de cláusula, p. ej., "7.1.5" (nunca el texto de la norma) |
| `nc_correccion_inmediata` | text | NULL | Solo No conformidad: qué se hizo para contener el problema |
| `nc_correccion_fecha` | date | NULL | Cuándo se hizo la corrección |
| `eficacia_verificada_por` | uuid | FK → `usuario`, NULL | Solo No conformidad: quién verificó la eficacia |
| `eficacia_fecha` | date | NULL | Cuándo se verificó |
| `eficacia_evidencia` | text | NULL | Con qué evidencia (p. ej., "Auditoría de seguimiento: 0 equipos vencidos") |
| `version` | bigint | NOT NULL | Bloqueo optimista (evita que dos personas se pisen) |
| `creado_en`, `actualizado_en`, `cerrado_en` | timestamptz | | Auditoría |

**Restricciones:**
- `CHECK (facilitador_id IS NULL OR facilitador_id <> autor_id)`: nadie facilita su propio A3. La regla también está en el dominio; la base de datos es la última barrera.
- `CHECK (estado <> 'CERRADO' OR (decision_cierre IS NOT NULL AND cerrado_en IS NOT NULL))`.
- `CHECK (tipo = 'NO_CONFORMIDAD' OR num_nonnulls(nc_origen, nc_norma, nc_requisito, nc_correccion_inmediata, nc_correccion_fecha, eficacia_verificada_por, eficacia_fecha, eficacia_evidencia) = 0)`: un A3 de Mejora no tiene datos de No conformidad.
- `CHECK (tipo <> 'NO_CONFORMIDAD' OR estado <> 'CERRADO' OR (eficacia_verificada_por IS NOT NULL AND eficacia_fecha IS NOT NULL AND eficacia_evidencia IS NOT NULL))`: una No conformidad no se cierra sin verificación de eficacia.

> Los campos `nc_*` y `eficacia_*` viven en la misma tabla porque son 1 a 1 con el A3 y se leen siempre juntos (ADR-011). En el dominio se agrupan en los value objects `DatosNoConformidad` y `VerificacionEficacia`.

**Índices:** `(equipo_id, estado)` para el listado filtrado · `(equipo_id, tipo, nc_requisito)` para detectar no conformidades repetidas sobre el mismo requisito.

#### `metrica`

Indicador que se mide antes y después.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `informe_id` | uuid | FK → `informe_a3`, NOT NULL | A3 al que pertenece |
| `nombre` | varchar(120) | NOT NULL | Ej.: "Horas hasta la primera revisión de un PR" |
| `unidad` | varchar(20) | NOT NULL | Ej.: "h", "%", "bugs/sprint" |
| `sentido` | varchar(15) | CHECK `MENOR_ES_MEJOR`, `MAYOR_ES_MEJOR` | Define si el objetivo se alcanza bajando o subiendo |
| `linea_base` | numeric(12,2) | NOT NULL | Valor inicial |
| `valor_objetivo` | numeric(12,2) | NULL hasta definir el objetivo | Meta |
| `resultado` | numeric(12,2) | NULL hasta Seguimiento | Valor medido al final |

#### `cadena_porques` y `porque`

Cada A3 tiene de 1 a 3 cadenas, y cada cadena hasta 5 niveles.

| Tabla | Atributos clave | Restricciones |
|---|---|---|
| `cadena_porques` | `informe_id`, `orden`, `problema_inicial` | `UNIQUE (informe_id, orden)` · `CHECK (orden BETWEEN 1 AND 3)` |
| `porque` | `cadena_id`, `nivel`, `texto` | `UNIQUE (cadena_id, nivel)` · `CHECK (nivel BETWEEN 1 AND 5)` |

#### `causa_ishikawa`

Causa clasificada en una categoría del diagrama de Ishikawa.

| Atributo | Tipo | Restricciones |
|---|---|---|
| `categoria` | varchar(25) | NOT NULL. Código de categoría del preset del rubro del A3 (p. ej., `MAQUINA`, `CODIGO_ARQUITECTURA`, `PROCEDIMIENTOS`) |
| `texto` | text | NOT NULL |

La lista de categorías válidas depende del rubro y está en la configuración (ver "Presets de rubro"). Por eso la validación la hace el **dominio** al guardar, no un `CHECK` de la base: así, agregar un rubro no requiere una migración.

#### `causa_raiz`

Une las dos técnicas: una causa raíz puede venir de un porqué o de una causa de Ishikawa. Así, las contramedidas se vinculan siempre a la misma tabla.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `informe_id` | uuid | FK → `informe_a3`, NOT NULL | A3 |
| `porque_id` | uuid | FK → `porque`, NULL, UNIQUE | Origen si viene de los 5 porqués |
| `causa_ishikawa_id` | uuid | FK → `causa_ishikawa`, NULL, UNIQUE | Origen si viene de Ishikawa |
| `descripcion` | text | NOT NULL | Copia del texto, para mostrarla en contramedidas e impresión |

**Restricción:** exactamente uno de los dos orígenes: `CHECK (num_nonnulls(porque_id, causa_ishikawa_id) = 1)`.

#### `contramedida` y `contramedida_causa`

| Tabla | Atributos clave | Notas |
|---|---|---|
| `contramedida` | `informe_id`, `titulo`, `descripcion` | Acción que ataca una o más causas raíz |
| `contramedida_causa` | PK compuesta (`contramedida_id`, `causa_raiz_id`) | Relación N–N. Que no haya contramedidas sin fila aquí lo controla el dominio al pasar a Implementación |

#### `accion_plan`

Tarea concreta del plan de implementación (sección 6).

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `contramedida_id` | uuid | FK → `contramedida`, NOT NULL | Contramedida que ejecuta |
| `descripcion` | text | NOT NULL | Qué se hace |
| `responsable_id` | uuid | FK → `usuario`, NULL hasta asignar | Quién (debe ser miembro del equipo: lo valida el dominio) |
| `fecha_limite` | date | NULL hasta asignar | Para cuándo |
| `estado` | varchar(12) | CHECK `PENDIENTE`, `EN_CURSO`, `COMPLETADA` | Avance |
| `completada_en` | timestamptz | NULL | Cuándo se completó |

#### `historial_estado`

Registro de cada cambio de estado del A3. Es la evidencia de **quién hizo qué y cuándo**, clave para mostrar una acción correctiva en una auditoría.

| Atributo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | uuid | PK | Identificador |
| `informe_id` | uuid | FK → `informe_a3`, NOT NULL | A3 |
| `estado_anterior` | varchar(15) | NULL solo en la creación | Estado de origen |
| `estado_nuevo` | varchar(15) | NOT NULL | Estado de destino |
| `usuario_id` | uuid | FK → `usuario`, NOT NULL | Quién ejecutó la transición |
| `ocurrido_en` | timestamptz | NOT NULL | Cuándo |

**Reglas:** la tabla es **solo de inserción**: la aplicación nunca actualiza ni borra filas. Se escribe en la misma transacción que el cambio de estado, a partir del evento de dominio `EstadoA3Cambiado`.

**Índice:** `(informe_id, ocurrido_en)`.

### Módulo coach

#### `revision_coach`

Cada vez que alguien pide una revisión. Sirve para la caché, la auditoría y el control de costos.

| Atributo | Tipo | Descripción |
|---|---|---|
| `seccion` | varchar(20) | `SITUACION_ACTUAL`, `OBJETIVO` o `CAUSA_RAIZ` |
| `hash_contenido` | char(64) | SHA-256 del contenido revisado: si coincide con una revisión anterior, se reutiliza |
| `version_prompt` | varchar(30) | Ej.: `situacion-actual.v1` |
| `modelo` | varchar(60) | Modelo usado, o `simulado` |
| `tokens_entrada`, `tokens_salida` | int | Para el control del presupuesto mensual |
| `latencia_ms` | int | Para medir la performance real |
| `solicitada_por` | uuid | FK → `usuario` (para el límite por usuario) |

**Índices:** `(informe_id, seccion, hash_contenido)` para la caché · `(solicitada_por, creada_en)` para el límite de uso · `(creada_en)` para el gasto mensual.

#### `observacion`

Cada observación que devolvió el coach.

| Atributo | Tipo | Restricciones |
|---|---|---|
| `tipo` | varchar(30) | CHECK: `SIN_METRICA`, `OPINION_NO_HECHO`, `SOLUCION_COMO_PROBLEMA`, `OBJETIVO_SIN_FECHA`, `OBJETIVO_SIN_META`, `OBJETIVO_ES_TAREA`, `PORQUE_REPETIDO`, `SALTO_LOGICO`, `CULPA_PERSONA`, `SINTOMA_COMO_CAUSA` |
| `severidad` | varchar(5) | CHECK `ALTA`, `MEDIA`, `BAJA` |
| `mensaje`, `pregunta` | text | NOT NULL. Se muestran como texto plano |
| `estado` | varchar(10) | CHECK `PENDIENTE`, `ACEPTADA`, `DESCARTADA` |

La tasa de aceptación del coach se calcula como observaciones `ACEPTADA` sobre observaciones resueltas.

### Módulo conocimiento (P3)

#### `embedding_informe`

Representación vectorial de un A3, para la búsqueda de similares.

| Atributo | Tipo | Descripción |
|---|---|---|
| `informe_id` | uuid | PK y FK → `informe_a3` (un embedding por A3) |
| `equipo_id` | uuid | Copia del equipo para **filtrar siempre por equipo** en la misma consulta (mitigación de LLM08) |
| `embedding` | vector(N) | N depende del modelo de embeddings elegido (se fija en la migración) |
| `modelo` | varchar(60) | Modelo que generó el vector (si cambia, se regeneran) |

**Índice:** HNSW con distancia coseno: `CREATE INDEX ON embedding_informe USING hnsw (embedding vector_cosine_ops);`

**Consulta de similares** (siempre filtrada por equipo):

```sql
-- Los 3 A3 más parecidos del MISMO equipo, excluyendo el propio.
-- 1 - distancia coseno = similitud; se exige un mínimo de 0,75.
SELECT e.informe_id,
       1 - (e.embedding <=> :vector) AS similitud
FROM embedding_informe e
WHERE e.equipo_id = :equipoId
  AND e.informe_id <> :informeId
  AND 1 - (e.embedding <=> :vector) >= 0.75
ORDER BY e.embedding <=> :vector
LIMIT 3;
```

### Presets de rubro (configuración, no tabla)

Los rubros **no son tablas**: son archivos YAML versionados en `backend/src/main/resources/rubros/` (ADR-010). Se cargan al arrancar la aplicación y los expone el endpoint `GET /api/rubros`.

| Código | Nombre | Categorías de Ishikawa (códigos) | Plantillas sugeridas |
|---|---|---|---|
| `SOFTWARE` | Software | `PROCESO`, `PERSONAS`, `HERRAMIENTAS`, `CODIGO_ARQUITECTURA`, `REQUISITOS`, `MEDICION`, `ENTORNO` | PRs que tardan en revisarse · Bugs que llegan a producción |
| `INDUSTRIA_AGRO` | Industria y agro (6M) | `METODO`, `MANO_DE_OBRA`, `MAQUINA`, `MATERIAL`, `MEDICION`, `MEDIO_AMBIENTE` | Scrap en la línea de envasado · Pérdidas de grano en poscosecha |
| `GESTION_SERVICIOS` | Gestión, servicios y sistemas de gestión | `POLITICAS`, `PROCEDIMIENTOS`, `PERSONAS`, `INSTALACIONES`, `SISTEMAS_INFORMACION`, `CLIENTES_PROVEEDORES`, `MEDICION` | Reclamos por demoras en las entregas · NC: equipos de medición sin calibración vigente |

**Por qué `rubro` no tiene `CHECK`:** igual que las categorías de Ishikawa, el código de rubro lo valida el dominio contra los presets cargados. Así, agregar un rubro es agregar un archivo YAML, sin migración ni cambios de código (ADR-010).

**Por qué el A3 copia el rubro:** si un equipo cambia de rubro, sus A3 anteriores siguen teniendo causas con las categorías del rubro original. Guardar el rubro en el A3 permite seguir validándolas y mostrándolas bien.
