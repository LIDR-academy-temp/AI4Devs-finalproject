# Verificaciones V pendientes — documentación transversal VES

Fecha de consolidación documental: 2026-10-28. **Ninguna V queda resuelta por esta entrega.**

| ID | Documento(s) | Verificación pendiente | Evidencia necesaria |
|---|---|---|---|
| V-T01 | `api-spec.yml`, API `SPEC.md`, informe Fase 1 | Método/ruta de `ObtengaElUsuarioPorTokenGaudiAsync`: OpenAPI documenta GET con `idToken` por query, otros documentos POST con ruta distinta | Controller real, atributos de routing, pruebas HTTP |
| V-T02 | `api-spec.yml` y código API/MAPI | Extensiones, tipo MIME, tamaño máximo de **previsualización** (OpenAPI 10 MB) y respuesta `application/pdf` para otras extensiones; distinguirlo del límite de **carga** | Controller, guardias de tamaño, integración, requisito aprobado |
| V-T03 | `api-spec.yml`, `SPEC.md`, `backend-standards` | Comportamiento JWT/bypass y 401/403 en Development, QA, Staging y Production | Handler actual, opciones efectivas por ambiente, prueba autorizada |
| V-T04 | `api-spec.yml`, `VerificacionEntorno.md` | Endpoint `/healthcheckVES`: cobertura, ruta real, necesidad de `api-version`, payload y estados HTTP | Mapas de ruta, middleware y pruebas del servicio correspondiente |
| V-T05 | `api-spec.yml`, `SCHEMA.md`, `data-model.md` | Contratos de documentos caducados, DTO y estados de verificación de los procedimientos | Historias aprobadas, pruebas de API/MAPI, evidencia DBA |
| V-T06 | `api-spec.yml` | Carácter representativo versus cobertura de rutas, esquemas, seguridad y respuestas del OpenAPI | Comparación automatizada controller/DTO/API y pruebas |
| V-T07 | `development_guide.md`, OpenSpec | Comandos y ramas Git efectivas; paquetes, versiones, rutas y acceso en el repositorio actual | `README.md`, `.nvmrc`, `.csproj`, scripts reales, `AGENT.md` |
| V-T08 | OpenSpec `openspec-tasks-mandatory-steps.md` | Disponibilidad/alias de comandos OpenSpec, `openspec/config.yaml`, herramientas Playwright MCP y capacidad de ejecución | Repositorio y configuración local real |
| V-T09 | `READMEVES-webforms.md` | Existencia/ubicación de pantallas legadas, módulos históricos y propuesta React/TypeScript | Solución legado y artefactos originales |
| V-T10 | `documentation-standards.md` | Vínculos y referencias a AGENT.md, manifests HTML/JSON, configuraciones y pruebas que existen en el repositorio, pero cuya correspondencia debe verificarse | Comparación de rutas, referencias y contenido con el repositorio actual |
| V-T11 | `api-spec.yml`, especificaciones UX | Restricciones de descargas/visualización, permisos, nombres de archivo y tratamiento de contenido binario | Requisito vigente, controlador API y UI, pruebas de autorización |

## Verificaciones anteriores conservadas

- [Backend](./VERIFICACIONES_PENDIENTES.md).
- [Frontend](./VERIFICACIONES_PENDIENTES_FRONTEND.md).
- [Modelos y persistencia](./VERIFICACIONES_PENDIENTES_MODELOS.md).

## Política de continuidad y alcance

Este documento es un registro de observaciones técnicas, no una lista de prerrequisitos globales de OpenSpec. Las V son informativas y diferibles por defecto; su estado pendiente no impide planificar, implementar, compilar ni probar el cambio autorizado. Evaluar únicamente las V relacionadas con la historia y la etapa actual. Las verificaciones de otros ambientes se difieren a la etapa correspondiente.

El agente debe consultar primero el código, contratos, configuración efectiva y pruebas existentes. Si falta evidencia, continuar automáticamente con las tareas independientes, preparar las pruebas que sean posibles y registrar solamente el bloqueo de la actividad directamente afectada. No solicitar confirmaciones repetitivas ni convertir una incertidumbre documental en un bloqueo general.

## Autonomía en desarrollo y pruebas locales

En un ambiente local o de desarrollo aislado, previamente autorizado y con datos de prueba desechables, se permite, dentro del alcance del cambio:

- Leer y modificar código, documentación, especificaciones y archivos de prueba; compilar y ejecutar servicios locales, pruebas HTTP, unitarias, de integración y de interfaz.
- Ejecutar SELECT, INSERT, UPDATE, DELETE y procedimientos almacenados sobre datos de prueba desechables, sin aprobación individual, respaldo previo, restauración posterior ni rollback obligatorio. Mantener la repetibilidad de las pruebas mediante datos sintéticos o fixtures cuando corresponda.
- Generar archivos ficticios, probar cargas, descargas, previsualizaciones, límites y tipos MIME; crear y eliminar archivos temporales de prueba.
- Utilizar mocks de API/MAPI, proveedores externos, identidades, tokens ficticios y permisos exclusivamente dentro de pruebas aisladas. No alterar ni desactivar los mecanismos reales de seguridad.
- Inspeccionar rutas, DTO, contratos OpenAPI y configuraciones locales; ejecutar los comandos disponibles de OpenSpec y las herramientas de pruebas autorizadas, incluido Playwright si está disponible.
- Utilizar las dependencias y herramientas existentes sin exigir migraciones, auditorías globales ni comprobaciones de infraestructura de otros ambientes para avanzar en tareas locales independientes.

Comprobar al inicio y cuando cambie la configuración los destinos efectivos de conexiones, APIs, almacenamiento, procedimientos almacenados y proveedores. Ejecutar en localhost no demuestra que las dependencias sean locales. Si existe incertidumbre sobre el aislamiento, los datos o los permisos, evitar las operaciones de escritura afectadas y continuar con alternativas seguras. No registrar secretos, tokens reales ni datos sensibles en evidencias.

## Controles según ambiente y etapa

| Ambiente o etapa | Tratamiento |
|---|---|
| Desarrollo local aislado y autorizado | Autonomía para implementar y probar; no exigir aprobaciones individuales para operaciones ordinarias sobre datos desechables. |
| QA, Staging o integración compartida | Aplicar permisos y procedimientos del ambiente; validar contratos, seguridad y dependencias efectivas cuando correspondan. |
| Producción y despliegue | Mantener autorizaciones formales, controles institucionales, seguridad y quality gates aplicables. |

La autorización del trabajo local no concede nuevos permisos ni sustituye las instrucciones institucionales de mayor precedencia. Los cambios de autorización real, modificaciones de esquemas o migraciones fuera del alcance aprobado, escrituras sobre datos no desechables, integraciones reales con proveedores externos y despliegues requieren los permisos y aprobaciones correspondientes. No repetir una aprobación ya otorgada para el mismo alcance, ambiente y operación cuando siga vigente.

## Tratamiento operativo de las verificaciones transversales

Las siguientes reglas complementan, sin reemplazar, la tabla original de evidencia necesaria.

| ID | Continuidad en desarrollo local | Cuándo diferir o limitar el avance |
|---|---|---|
| V-T01 | Inspeccionar el controller y routing; ejecutar pruebas HTTP locales con tokens ficticios o proveedor simulado. | No asumir GET/POST ni cambiar el contrato efectivo sin evidencia; diferir la integración real con GAUDI. |
| V-T02 | Probar archivos sintéticos, MIME y tamaños; distinguir carga de previsualización. | No imponer el límite documental de 10 MB como requisito confirmado si hay contradicción; consultar solo si afecta el comportamiento solicitado. |
| V-T03 | Probar JWT y respuestas 401/403 con identidades de prueba y configuración local autorizada. | Diferir comprobaciones de QA, Staging y Production; no introducir bypass ni presentar mocks como evidencia de seguridad efectiva. |
| V-T04 | Inspeccionar rutas y middleware; ejecutar healthchecks locales y validar payload y estados. | Diferir infraestructura o monitoreo de otros ambientes; evitar escrituras fuera de destinos locales autorizados. |
| V-T05 | Ejecutar pruebas de DTO, caducidad y SP sobre datos desechables; no exigir restauración ni confirmación individual del DBA para pruebas autorizadas. | Si la regla de negocio sigue siendo contradictoria, limitar el bloqueo a la funcionalidad afectada; diferir evidencia DBA externa no requerida localmente. |
| V-T06 | Comparar controllers, DTO y OpenAPI del alcance actual; actualizar documentación cuando exista evidencia. | No exigir cobertura global de OpenAPI ni declarar equivalencia completa sin validación. |
| V-T07 | Inspeccionar rama, paquetes, versiones y scripts reales; ejecutar herramientas locales disponibles. | Diferir permisos remotos, PR y despliegue cuando no sean necesarios; no cambiar ramas o dependencias fuera del alcance aprobado. |
| V-T08 | Comprobar comandos, alias y herramientas disponibles; usar alternativas locales autorizadas si Playwright MCP no está disponible. | Registrar capacidades faltantes; no declarar ejecutadas pruebas omitidas ni sustituir un control obligatorio sin autorización. |
| V-T09 | Consultar artefactos legados disponibles cuando sean pertinentes. | Diferir investigación histórica ajena a la historia; no inventar equivalencias ni migraciones. |
| V-T10 | Comprobar referencias y rutas necesarias para la tarea; corregir documentación dentro del alcance con evidencia. | Diferir revisiones documentales globales; no crear sustitutos ficticios ni afirmar carga automática de instrucciones. |
| V-T11 | Probar descargas, visualización, nombres, contenido binario y permisos mediante archivos e identidades de prueba. | Mantener autorización real, restricciones y requisitos de seguridad; diferir validaciones externas que no impidan pruebas aisladas. |

## Seguimiento, evidencia y cierre

- Registrar únicamente las V relevantes: identificador, tarea afectada, ambiente, evidencia disponible, estado, evidencia faltante y etapa o responsable de resolución.
- Diferenciar no aplicable al cambio, diferida, bloqueada y resuelta. Una V diferida o no aplicable no se considera resuelta globalmente.
- Permitir completar tareas cuyos criterios de aceptación y controles aplicables a la etapa hayan sido satisfechos. Mantener pendientes las validaciones obligatorias todavía no realizadas; separar evidencia local, simulada y de integración real.
- Consolidar consultas al funcionario y solicitar intervención solo cuando sea indispensable para continuar con seguridad o cuando se requiera una autorización explícita. Continuar mientras existan tareas independientes ejecutables.
- Conservar las evidencias necesarias de la tabla original para resolver cada V; una edición documental o una simulación no acredita por sí sola el comportamiento efectivo de otros ambientes.
- No integrar, desplegar ni cerrar el cambio si quedan controles obligatorios aplicables sin satisfacer. Las observaciones ajenas al cambio no constituyen por sí solas un impedimento para su cierre.

**Regla final para los agentes:** continuar por defecto con todo trabajo autorizado; verificar lo aplicable; permitir operaciones y pruebas locales sobre datos desechables sin restauración obligatoria; diferir comprobaciones de otros ambientes; limitar los bloqueos a la actividad afectada y no declarar resultados ni aprobaciones sin evidencia. Aplicar esta política en conjunto con los tres registros vinculados, sin convertir su inventario completo en requisitos de cada historia.

