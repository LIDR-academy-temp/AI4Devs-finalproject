# 0. Ficha del proyecto

### 0.1. Nombre completo

Laura

### 0.2. Nombre del proyecto

**RaízA3** — Análisis de causa raíz con el método A3 Lean, para cualquier equipo y rubro

### 0.3. Descripción breve del proyecto

RaízA3 es una aplicación web para que equipos de **cualquier rubro** resuelvan problemas con el método **A3 de Lean**: entender el problema y su causa raíz antes de saltar a la solución, y verificar después con datos que la mejora funcionó. Sirve tanto para **proyectos de mejora** como para tratar **no conformidades** de un sistema de gestión ISO.

**El problema.** Ante un problema, la reacción habitual es proponer una solución sin definir bien el problema, sin medir el punto de partida y sin comprobar si la mejora funcionó. Pasa en todos los rubros:

| Rubro | Ejemplo de problema |
|---|---|
| Software | "Los PRs tardan 3 días en revisarse" |
| Industria | "El scrap de la línea de envasado subió al 6 %" |
| Agro | "Las pérdidas de grano en poscosecha superan el 4 %" |
| Gestión y servicios | "Aumentaron los reclamos por demoras en las entregas" |
| Sistema de gestión ISO | "Auditoría interna: equipos de medición sin calibración vigente" |

En el caso de ISO el problema se agrava: la acción correctiva suele quedarse en corregir el síntoma, sin análisis de causa ni verificación de eficacia, y aparece de nuevo en la siguiente auditoría. El A3 en papel o en Excel ayuda, pero se abandona a mitad de camino.

**La solución.** RaízA3 guía al equipo por las **7 secciones del A3 clásico**, organizadas según el ciclo **PDCA** (Planificar, Hacer, Verificar, Actuar):

1. Antecedentes
2. Situación actual
3. Objetivo
4. Análisis de causa raíz (5 porqués + Ishikawa)
5. Contramedidas
6. Plan de implementación
7. Seguimiento

**Adaptado a cada rubro.** Cada equipo elige su rubro, y eso ajusta:

- las **categorías de Ishikawa** (ver tabla abajo),
- las **plantillas de ejemplo** que se ofrecen,
- el **vocabulario y los ejemplos del coach de IA**.

El método y sus reglas son los mismos para todos los rubros.

| Preset | Categorías de Ishikawa |
|---|---|
| **Software** | Proceso · Personas · Herramientas · Código/Arquitectura · Requisitos · Medición · Entorno |
| **Industria y agro** (6M) | Método · Mano de obra · Máquina · Material · Medición · Medio ambiente |
| **Gestión, servicios y sistemas de gestión** | Políticas · Procedimientos · Personas · Instalaciones · Sistemas e información · Clientes y proveedores · Medición |

**Tipo de A3: Mejora o No conformidad.** Además del A3 de mejora, se puede crear un **A3 de No conformidad**, pensado para la acción correctiva de un sistema de gestión (ISO 9001, ISO 14001, ISO 45001 u otro). Agrega:

- **origen** (auditoría interna, auditoría externa, reclamo de cliente, proceso, proveedor),
- **norma y requisito** afectado (por ejemplo, "ISO 9001 – 7.1.5"),
- **corrección inmediata** (qué se hizo para contener el problema),
- **verificación de eficacia** antes del cierre (quién la verificó, cuándo y con qué evidencia).

Así, el A3 cubre los pasos que piden estas normas para una acción correctiva:

| Paso de la acción correctiva (cláusula 10.2 de ISO 9001, 14001 y 45001) | Dónde lo cubre RaízA3 |
|---|---|
| Reaccionar ante la no conformidad: controlarla, corregirla y hacer frente a las consecuencias | Corrección inmediata |
| Revisar y analizar la no conformidad | Antecedentes y situación actual |
| Determinar sus causas | Análisis de causa raíz (5 porqués + Ishikawa) |
| Determinar si existen no conformidades similares | A3 similares del equipo |
| Implementar las acciones necesarias | Contramedidas y plan de implementación |
| Revisar la eficacia de las acciones | Seguimiento con resultado medido y verificación de eficacia |
| Conservar información documentada | El A3 completo, con historial, y su vista de impresión |

> RaízA3 **no certifica ni reemplaza** un sistema de gestión: ayuda a hacer y a documentar bien el análisis de causa y la acción correctiva. La aplicación hace referencia a los números de cláusula y no reproduce el texto de las normas.

**Las reglas del método son reglas del dominio.** El A3 avanza por los estados *Borrador → Análisis → Implementación → Seguimiento → Cerrado*, y el sistema no deja avanzar si falta algo esencial. Por ejemplo, un objetivo sin métrica y fecha, una situación actual sin línea base o una contramedida que no se vincula a ninguna causa raíz. En un A3 de No conformidad, además, no se puede pasar a Análisis sin la corrección inmediata, ni cerrar sin la verificación de eficacia. Cuando bloquea un avance, el sistema dice exactamente qué falta.

**Un coach de IA** revisa las secciones clave como lo haría un sensei Lean: **no completa el A3, hace preguntas**. Por ejemplo: "esto describe una solución, no un problema", "la situación actual no tiene ningún dato medible", "el tercer porqué culpa a una persona: reformulalo como causa del sistema". Los controles del método son los mismos en todos los rubros, y el coach usa el vocabulario y los ejemplos del rubro del equipo. Cada observación se acepta o se descarta, y el coach nunca escribe en el A3.

**Roles por A3.** Un mismo usuario puede ser **autor** de un A3 y **facilitador** de otro. Nadie puede facilitar su propio A3, y solo el facilitador aprueba el cierre. En un A3 de No conformidad, el facilitador suele ser el responsable de calidad.

El MVP incluye **seis plantillas de ejemplo** de distintos rubros y funciona en **modo demo sin API key**, con un proveedor de IA simulado.

#### Resumen técnico

| Aspecto | Detalle |
|---|---|
| **Usuarios** | Autor (miembro del equipo) · Facilitador (líder de equipo, coach Lean o responsable de calidad). El rol es por A3 |
| **Rubros** | Presets de Software · Industria y agro · Gestión, servicios y sistemas de gestión. Se elige por equipo |
| **Tipos de A3** | Mejora · No conformidad (acción correctiva de un sistema de gestión ISO) |
| **Arquitectura** | Monolito modular · Clean Architecture (hexagonal) · DDD con 4 módulos: Identidad, Informes A3, Coach IA y Conocimiento. Límites entre módulos verificados con Spring Modulith |
| **Backend** | Java 21 · Spring Boot 3 · Spring Data JPA · Spring Security (JWT) · Flyway |
| **IA** | Spring AI detrás de un puerto propio (`ProveedorLlm`) con adaptador real y adaptador simulado · prompts versionados con contexto de rubro · salida JSON validada con esquema |
| **Base de datos** | PostgreSQL + pgvector |
| **Frontend** | React · TypeScript · Vite · MUI · React Query |
| **Tests** | JUnit 5 · AssertJ · Mockito · Testcontainers (PostgreSQL + pgvector) · JaCoCo · Vitest · Testing Library · Playwright · **set de evaluación del coach** con casos de los 3 rubros |
| **CI/CD** | GitHub Actions con gates de tests y cobertura |
| **Uso de IA en el desarrollo** | Especificación, arquitectura, código y tests asistidos por IA, documentados en `prompts.md` |
| **Estado** | MVP en desarrollo |

#### Módulos

| Módulo | Responsabilidad |
|---|---|
| **identidad** | Usuarios, equipos (con su rubro), membresías e invitaciones por código |
| **informes** | Agregado `InformeA3`: tipo (Mejora o No conformidad), secciones, causas, contramedidas, métricas, estados PDCA y sus reglas. Presets de rubro y plantillas |
| **coach** | Revisión de secciones con IA: prompts versionados con contexto de rubro, validación de la salida, caché, límites de uso y registro de sugerencias |
| **conocimiento** | Búsqueda de A3 similares del equipo con embeddings (prioridad P3). En no conformidades, ayuda a detectar casos similares |

#### Decisiones de arquitectura principales

| ADR | Decisión |
|---|---|
| 001 | Monolito modular verificado con Spring Modulith, en lugar de microservicios |
| 002 | PostgreSQL + pgvector: una sola base, en lugar de una base vectorial dedicada |
| 003 | Spring AI detrás de un puerto propio: cambiar de proveedor de IA no toca el dominio |
| 004 | El coach solo sugiere: una persona acepta o descarta cada observación |
| 005 | Salida del LLM en JSON validado con esquema, no texto libre |
| 006 | Prompts versionados como archivos en el repositorio; los cambios entran por PR |
| 007 | Sin streaming en el MVP: respuesta completa con indicador de progreso |
| 008 | Vista de impresión con CSS, en lugar de generar el PDF en el backend |
| 009 | Un solo contenedor: el frontend se sirve desde Spring Boot |
| 010 | **Rubros como datos de configuración** (categorías, plantillas y contexto del coach), no como código: agregar un rubro no requiere programar |
| 011 | **Un solo agregado para los dos tipos de A3**: la No conformidad agrega campos y reglas, no un modelo aparte |

#### 🔒 Seguridad robusta

**Riesgos de IA (OWASP Top 10 para aplicaciones LLM).** Se mitigan los riesgos que aplican al producto, y cada mitigación tiene al menos un test:

- **Inyección de prompts (LLM01):** el contenido del A3 se trata como datos, delimitado y separado de las instrucciones del sistema, que son fijas. El coach solo puede responder con el esquema JSON definido.
- **Divulgación de información sensible (LLM02):** antes de enviar texto al proveedor de IA se enmascaran emails, teléfonos y nombres propios detectados, incluidos nombres de clientes y proveedores que suelen aparecer en las no conformidades. Nunca se envía información de otros equipos.
- **Manejo inseguro de la salida (LLM05):** toda respuesta se valida contra un esquema JSON. Si es inválida, se reintenta una vez y después se descarta con un aviso al usuario. Se muestra como texto, nunca como HTML.
- **Agencia excesiva (LLM06):** el coach **solo sugiere**. Nada se escribe en el A3 sin que una persona lo acepte, y cada sugerencia queda registrada como aceptada o descartada.
- **Debilidades de vectores y embeddings (LLM08):** la búsqueda de A3 similares se filtra siempre por equipo, así que un equipo nunca ve los A3 de otro.
- **Consumo sin límites (LLM10):** límite de revisiones por usuario y por minuto, tope de tokens por llamada, timeouts y presupuesto mensual con corte automático.

**Riesgos web y de API (OWASP Top 10 y OWASP API Security Top 10):**

- **Autenticación con Spring Security + JWT**, contraseñas con BCrypt y tokens con expiración.
- **Autorización por equipo y por rol:** solo los miembros de un equipo acceden a sus A3, y solo el facilitador puede aprobar el cierre (previene BOLA, API1:2023). Cubierto con tests de integración.
- **Validación de inputs con Jakarta Bean Validation** (`@Valid`) más invariantes en el dominio. Los errores se devuelven con Problem Details (RFC 9457), sin exponer stack traces.
- **Cabeceras de seguridad** (CSP, `X-Content-Type-Options`, `X-Frame-Options`), **CORS** restringido y **rate limiting** en el login (Bucket4j).
- **Gestión de secretos:** la API key del proveedor de IA y las credenciales nunca están en el repositorio. Se usan variables de entorno del hosting y GitHub Actions Secrets, con escaneo de secretos (gitleaks) y de dependencias (Dependabot) en CI.
- **Trazabilidad:** cada cambio de estado queda registrado con usuario y fecha, lo que sirve como evidencia de la acción correctiva.
- **Datos personales mínimos**, tratados según la Ley 18.331 de Protección de Datos Personales de Uruguay.

#### ⚡ Performance optimizada

- **Revisión del coach:** respuesta completa en menos de 5 segundos (p95), con indicador de progreso mientras tanto.
- **Caché de revisiones:** si una sección no cambió, no se vuelve a llamar al modelo. La clave es un hash del contenido de la sección.
- **Embeddings asíncronos** (P3): se generan al guardar un A3, en segundo plano, sin bloquear al usuario. Se usa un índice HNSW en pgvector para la búsqueda de similares.
- **Latencia objetivo del resto de la API:** p95 < 300 ms en lectura y edición de A3, medida con pruebas de carga livianas (k6).
- **Throughput objetivo:** ≥ 20 requests/segundo sostenidas en endpoints sin IA (a validar con k6).
- **Frontend liviano:** carga diferida de rutas, guardado automático con React Query y Lighthouse Performance ≥ 85.
- **Costo de operación objetivo: USD 5–15/mes** para el uso de la demo: modelo económico para el coach, tope de tokens, caché y capas gratuitas de hosting. En modo demo con proveedor simulado, el costo de IA es USD 0.

> Los valores de latencia, throughput y costo son **objetivos**. En la entrega final se reemplazan por los valores **medidos**, con los informes de k6 y Lighthouse y el registro de consumo de tokens como evidencia.

#### Alcance del MVP

Las prioridades indican el orden de construcción y qué se recorta primero si el tiempo no alcanza.

| Prioridad | Funcionalidad | Si no llega a tiempo |
|---|---|---|
| **P1** | Login, creación de equipo (con su rubro) e invitación de miembros por código | — |
| **P1** | A3 con las 7 secciones, guardado automático y estados PDCA con reglas | — |
| **P1** | 5 porqués (1 a 3 cadenas) + Ishikawa con las categorías del preset del rubro, en tarjetas agrupadas | — |
| **P1** | 3 presets de rubro: Software · Industria y agro · Gestión, servicios y sistemas de gestión | — |
| **P1** | Métricas: línea base, objetivo y resultado, con gráfico antes/después | — |
| **P1** | Seis plantillas de ejemplo: 2 de software, 1 de industria, 1 de agro, 1 de servicios y 1 de no conformidad ISO | — |
| **P2** | A3 de **No conformidad**: origen, norma y requisito, corrección inmediata, verificación de eficacia y sus reglas | Se usa el A3 de mejora con el origen indicado en los antecedentes |
| **P2** | Coach IA en **3 secciones** (situación actual, objetivo y causa raíz), con contexto de rubro | Coach solo en causa raíz |
| **P2** | Proveedor de IA simulado (modo demo sin API key) | No se recorta: garantiza la demo |
| **P2** | Vista de impresión del A3 en una hoja apaisada | Impresión desde el navegador sin diseño especial |
| **P3** | Búsqueda de A3 similares del equipo (RAG, similitud ≥ 0,75) | Pasa al Roadmap |
| **Transversal** | Tests unitarios, de arquitectura, de integración, E2E y set de evaluación del coach con casos de los 3 rubros | No se recorta |

**Fuera del MVP (Roadmap):** categorías de Ishikawa personalizadas por equipo · más presets (salud, educación, logística) · informe de no conformidades abiertas y cerradas para la revisión por la dirección · vincular varias no conformidades a un mismo A3 · respuestas del coach en streaming · coach en las 7 secciones · diagrama de espina de pescado gráfico · comentarios del facilitador · exportar el plan a Jira, GitHub Issues o planillas · Pareto de categorías de causa · búsqueda de similares entre equipos · planes de pago por equipo.

#### Hitos de entrega

| # | Entrega | Fecha |
|---|---|---|
| 1 | Documentación técnica (docs 0–6) | 3 de diciembre de 2026 |
| 2 | Código funcional: backend, frontend y BD conectados, con el flujo principal operativo | 21 de enero de 2027 |
| 3 | Entrega final: código + tests + despliegue + `prompts.md` + evidencia de funcionamiento 5 de febrero de 2027 (se usa la fecha de reserva del curso para incluir el A3 de No conformidad completo y la medición de performance) |

### 0.4. URL del proyecto

_Pendiente: se publicará con el despliegue._

### 0.5. URL o archivo comprimido del repositorio

https://github.com/stirlinglaura/ai4devs-finalproject
