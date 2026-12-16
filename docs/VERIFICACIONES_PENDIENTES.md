# Registro de observaciones técnicas y verificaciones diferidas (V) — Backend VES API y MAPI

**Estado:** pendiente de corroboración. Ninguna observación se considera resuelta por inferencia. No se modificaron código, configuración de ejecución, bases de datos, políticas de seguridad ni pipelines.

## Propósito y alcance

Este documento es un registro de observaciones técnicas de referencia y seguimiento. No constituye por sí mismo una lista de prerrequisitos de implementación, una lista de tareas obligatorias para cada historia ni una condición global de detención del proceso OpenSpec.

## Política de continuidad de ejecución

- Por defecto, las observaciones V son informativas y de verificación diferida. Su mera existencia o estado pendiente no impide planificar, implementar, compilar ni ejecutar pruebas autorizadas.
- Evaluar únicamente las observaciones relacionadas directamente con el alcance del cambio actual. Las demás permanecen en el registro sin generar tareas ni consultas obligatorias para la historia.
- Cuando una observación aplicable no pueda resolverse con la evidencia disponible, continuar automáticamente con todas las tareas independientes. No solicitar autorización adicional para actividades ya autorizadas.
- Preservar los contratos confirmados y controles existentes que sean seguros y aplicables. No reproducir patrones potencialmente inseguros ni asumir permisos, resultados SQL o aprobaciones desconocidos.
- Si una incertidumbre afecta directamente la corrección funcional o la seguridad de una tarea, diferir exclusivamente esa tarea o su parte afectada. Mantener aislado o deshabilitado cualquier componente cuya habilitación no sea segura. Preparar pruebas, mocks o scripts cuando sea posible, sin presentarlos como evidencia de integración real.
- Mantener las tareas no completadas sin marcar; registrar el ID de la observación, las tareas afectadas, la evidencia faltante y el responsable sugerido. No añadir verificaciones ajenas al alcance como condiciones de cierre de la historia.
- Consolidar las consultas pendientes al finalizar el trabajo independiente. Solicitar intervención antes únicamente cuando se necesite una autorización explícita o no exista una alternativa segura para avanzar en el trabajo afectado.
- Mantener todos los controles institucionales y del proceso vigente. No integrar, habilitar, desplegar ni cerrar un cambio cuando falte una validación obligatoria aplicable a esa etapa. Una observación ajena al alcance no constituye por sí sola un impedimento de cierre.
- Esta política no sustituye instrucciones de mayor precedencia ni concede permisos nuevos. Si existe una contradicción con un control obligatorio, respetarlo y registrar su alcance.

## Política diferenciada para desarrollo y pruebas locales

### Identificación del entorno

- Considerar como entorno local de pruebas aquel cuya ejecución, conexiones efectivas, servicios y almacenamiento estén identificados como aislados y destinados a desarrollo, con datos sintéticos o desechables y permisos existentes para realizar pruebas. Una aplicación ejecutada en localhost no implica que su base de datos o servicios sean locales.
- Comprobar esta condición autónomamente mediante la configuración efectiva, perfiles de ejecución y destinos de conexión, sin exponer secretos. No exigir aprobación individual ni certificación del DBA cuando la condición pueda establecerse con evidencia disponible y los permisos vigentes cubran la operación.
- Si el destino o la naturaleza de los datos no pueden establecerse, utilizar una base aislada de pruebas, fixtures o mocks y continuar el trabajo independiente. No ejecutar escrituras sobre destinos desconocidos, compartidos o productivos bajo esta política.

### Operaciones permitidas en el entorno local de pruebas

- Ejecutar SELECT, INSERT, UPDATE, DELETE y procedimientos almacenados necesarios para las pruebas funcionales, con los permisos existentes y sobre los datos desechables del entorno identificado.
- Crear, modificar y eliminar registros de prueba sin solicitar autorización por cada operación. No exigir respaldo previo, restauración posterior ni rollback obligatorio de datos desechables. Solo realizar limpieza o regeneración cuando sea necesaria para la repetibilidad de las pruebas, integridad del entorno o un control institucional aplicable.
- Ejecutar pruebas de integración local y comprobar resultados reales de procedimientos almacenados sin requerir confirmación adicional del DBA cuando la operación esté autorizada y aislada. Registrar el resultado como evidencia local, no como evidencia de QA o producción.
- Permitir escrituras temporales de comprobación en directorios locales de prueba autorizados. Limitar las operaciones a los recursos de prueba; esta regla no autoriza eliminar esquemas, bases completas, archivos ajenos ni modificar permisos.
- No exigir evidencia de infraestructura, certificados, Redis, pipelines, permisos de despliegue o topología de producción para pruebas locales que no dependan de dichos elementos. Diferir esas verificaciones a la etapa correspondiente.

### Seguridad y alcance de la evidencia

- Probar la lógica CRUD local independientemente de la autorización de una ruta cuando esta no esté confirmada, mediante pruebas de servicio/repositorio o un host de pruebas aislado con identidades simuladas. No modificar los controles de acceso reales, habilitar acceso anónimo ni desactivar validaciones de seguridad para superar una prueba.
- Una prueba CRUD local exitosa no demuestra que la autorización del endpoint, el contrato de otro ambiente o el despliegue sean correctos. Mantener pendientes únicamente las verificaciones aplicables que no hayan sido satisfechas.
- Aplicar las políticas específicas de QA, ambientes compartidos y producción antes de operar sobre ellos. Esta sección no concede permisos nuevos ni sustituye controles institucionales obligatorios.
- No detener el desarrollo local por falta de autorización de despliegue, evidencia de otros ambientes o restauración de datos desechables cuando no sean requisitos de la actividad actual. No marcar tareas de validación externa como completadas con evidencia exclusivamente local.

### Aplicación a las observaciones existentes

| Observación | Tratamiento durante las pruebas locales |
|---|---|
| CR-01, CR-02, CR-03, CR-04, CR-13, CR-15, CR-16 | Diferir comprobaciones de seguridad específicas de otros ambientes; probar lógica independiente sin alterar controles reales. Las pruebas de seguridad locales aplicables siguen siendo necesarias. |
| CR-05, CR-06, CR-07, CR-11, CR-12, CR-14, CR-21 | Verificar contratos, lógica, seguridad del código y comportamiento mediante código y pruebas locales cuando resulten aplicables. No inventar contratos ni decisiones funcionales. |
| CR-08, CR-09, CR-10 | No bloquear pruebas locales por requisitos de PR, despliegue o infraestructura que no sean necesarios para ejecutarlas; comprobar instrucciones aplicables. |
| CR-17 | Permitir escritura temporal en directorios de prueba autorizados; diferir comprobaciones de permisos de otros ambientes. |
| CR-18, CR-19, CR-22 | Ejecutar SP y CRUD sobre datos locales desechables y conexiones identificadas; no exigir restauración ni confirmación individual del DBA para pruebas autorizadas. Diferir evidencia de otros catálogos o ambientes. |
| CR-20 | Mantener como observación documental no bloqueante. |

## Inventario de observaciones

| ID | Origen | Cuestión para corroborar | Evidencia de referencia para resolver la observación |
|---|---|---|---|
| CR-01 | `SPEC.md` vs informe Fase 1 | JWT: `IsDevelopment()` frente a `!IsProduction()`; efecto sobre Staging/QA | `AutenticacionJwtSinValidarHandler.cs`, Startup, options y settings efectivos por ambiente, pruebas |
| CR-02 | `SPEC.md` / estándares | JWT sin verificación criptográfica en el handler; quién verifica firma, expiración, emisor y audiencia | Topología de confianza, gateway/UI, control de acceso directo y pruebas negativas |
| CR-03 | `SPEC.md` / Deploy / SG | Flags de `ApiEndpoint`, mTLS y decoradores Development | Startup, opciones tipadas, proveedor, SG, certificado y pruebas por ambiente |
| CR-04 | `Deploy.md` | Instrucción «quitar security» carece de archivo, causa y consecuencia | Archivo/nodo exactos, error original, evaluación de seguridad y autorización |
| CR-05 | contratos API/MAPI | Rutas, DTOs, versionado y serialización; no imponer cambios sin consumidor | Controllers, interfaces, pruebas y contratos OpenSpec actuales |
| CR-06 | pruebas | Matriz de frameworks, mocks, test runners y Quality Gate vigentes | `.csproj`, solución y pipeline vigentes |
| CR-07 | dependencias | Versiones de paquetes .NET/EF, owners de esquema, contratos DBA | `.csproj`, Directory.Packages.props, DBA y ambiente |
| CR-08 | flujo Git/CI | Rama principal, permisos y posibilidad de PR/deploy | Settings de repo y flujo de aprobación |
| CR-09 | cabecera del estándar | Compatibilidad del front matter `globs/alwaysApply` con Copilot y ubicación correcta | Configuración de instrucciones, workspace real, rutas de globs |
| CR-10 | despliegue | Redis y certificado: nodos, placeholders y perfiles | Config real y verificación de certificados por ambiente |
| CR-11 | guía MAPI: DA | SQL interpolado y `// NOSONAR` pueden ser inseguros | Implementación del repositorio, `FromSqlInterpolated`, parámetro SP y análisis SAST |
| CR-12 | guía MAPI: DA | `Task.Run` para trabajo I/O (falso async) | Interfaces/repositorio y opciones asíncronas reales |
| CR-13 | guía MAPI: Controller | `[AllowAnonymous]` y certificado comentado en ejemplo | Control de autorización de la ruta, mTLS, ambiente y acceso directo |
| CR-14 | `SCHEMA.md` / guía MAPI | Contradicción: documentos caducados incluidos vs filtrados | OpenSpec, historia, SP, consultas y pruebas con datos de no producción |
| CR-15 | `Deploy.md` / `release_notes.md` | Indicaciones de quitar `security` en API y MAPI | Identificar si se refieren al mismo control y aprobar por separado |
| CR-16 | `VerificacionEntorno.md` | `healthcheckVES` antes de auth: exposición/alcance | Startup, DTO de salida, seguridad de red, monitoreo |
| CR-17 | `VerificacionEntorno.md` | El check de directorio tiene escritura temporal | Revisar permisos e impactos antes de ejecutar como auditoría |
| CR-18 | `SCHEMA.md` | SP `storedprocedureSerie_LT_TOTAL_F`: cadena vacía vs NULL | Contrato real del SP y prueba de regresión en ambiente autorizado |
| CR-19 | `SCHEMA.md` | Evidencia reportada por DBA vs verificación independiente | Informe DBA, ambiente, fecha y permisos |
| CR-20 | `SCHEMA.md` | Tres filas de SP VES aparecen después del contrato narrativo | Confirmar posición/tablas y reordenar solo presentación sin perder entradas |
| CR-21 | `VerificacionEntorno.md` | Colisión de healthchecks institucionales y servicio propio | Startup, tests de regresión, paquete BCCR |
| CR-22 | `SCHEMA.md` | Nombres lógicos de conexión vs catálogos y SP cruzados | ConnectionStrings, esquema real y propietarios DBA |

## Regla de resolución de observaciones (no de continuidad)

La evidencia indicada en la tabla se requiere para declarar resuelta la observación o sustentar una modificación directamente afectada por ella; no constituye un requisito previo general para continuar el trabajo independiente.

La resolución definitiva de cada V requiere: archivo(s) o contratos inspeccionados, ambiente, hallazgo reproducible, decisión aprobada y prueba de regresión. Cuando algún elemento no aplique, documentar y justificar su inaplicabilidad conforme a los controles vigentes. Registrar el cambio documental como una tarea separada; no convertir un V en C/U/R por intuición.

No exigir evidencia de ambientes distintos del ambiente necesario para la tarea actual. Una prueba local puede cerrar una tarea local si satisface sus criterios de aceptación, aunque permanezca abierta una observación de integración o despliegue. No exigir restauración de datos locales desechables como evidencia de cierre.

Si falta evidencia, mantener la observación pendiente y diferir su resolución. No declarar validaciones exitosas, permisos confirmados ni riesgos aceptados sin evidencia o aprobación correspondiente.

**Regla final para los agentes:** continuar con todo trabajo autorizado e independiente; limitar cualquier bloqueo a la tarea, componente y etapa directamente afectados. No detener el flujo completo por la mera existencia de observaciones pendientes.
