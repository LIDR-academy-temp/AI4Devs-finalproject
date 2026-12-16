# Verificaciones pendientes — modelos y esquemas VES (criterio V)

**Estado:** asuntos abiertos, no corroborados por esta edición. No se ejecutaron consultas, builds ni pruebas. Se conservan las afirmaciones y contradicciones de los documentos fuente.

## 1. Propósito y continuidad de OpenSpec

Este archivo es un registro de observaciones técnicas, no una lista global de prerrequisitos ni una orden de detener el desarrollo. Las verificaciones son informativas o diferibles por defecto; evaluar únicamente las aplicables al cambio actual. Continuar automáticamente con las tareas autorizadas e independientes. La evidencia de la tabla se requiere para resolver la observación o validar el aspecto afectado, no para iniciar cualquier tarea.

## 2. Política de desarrollo y pruebas locales

En un entorno local o de desarrollo aislado, autorizado y con datos de prueba desechables, el agente puede, dentro del alcance de la historia:

- Inspeccionar código, DTO, modelos EF, configuración efectiva, metadatos SQL, DDL y procedimientos almacenados accesibles; realizar consultas de solo lectura.
- Ejecutar SELECT, INSERT, UPDATE, DELETE y procedimientos almacenados para pruebas funcionales, sin aprobación individual adicional cuando ya exista autorización para ese entorno y operación.
- Crear, modificar y eliminar datos sintéticos, archivos temporales y binarios de prueba. No exigir respaldo previo, rollback ni restauración posterior de datos desechables, salvo requisitos de repetibilidad, aislamiento de pruebas o políticas superiores.
- Ejecutar pruebas unitarias y de integración locales, compilaciones y simulaciones; usar fixtures o mocks cuando una dependencia real no esté disponible. Identificar claramente la evidencia simulada.
- Preparar scripts DDL y migraciones EF cuando formen parte del cambio autorizado; ejecutarlos únicamente sobre bases de prueba desechables y dentro de permisos y alcance explícitos. La autorización CRUD no implica autorización para cambiar esquemas, permisos o procedimientos.
- No exigir aprobación individual del DBA para consultas y operaciones de prueba ya autorizadas ni evidencias de QA/producción para completar tareas exclusivamente locales.

Antes de operaciones de escritura, identificar servidor, catálogo, conexiones efectivas y naturaleza de los datos, incluyendo destinos indirectos de SP, triggers y referencias cruzadas. Ejecutar únicamente sobre destinos de prueba autorizados; localhost no garantiza aislamiento. Reutilizar esta comprobación mientras no cambien los destinos o condiciones. Si el destino o la autorización no pueden establecerse, limitar la operación afectada, utilizar alternativas aisladas y continuar con las demás tareas. No exponer secretos ni usar datos reales como desechables.

## 3. Controles por ambiente

| Ambiente | Tratamiento |
|---|---|
| Local aislado | Autonomía para desarrollo y pruebas autorizadas; sin restauración obligatoria de datos desechables. |
| Desarrollo/QA compartido | Respetar permisos, acuerdos de uso, aislamiento y procedimientos de datos; verificar contratos e integración aplicables. |
| Producción | No ejecutar pruebas destructivas ordinarias; respetar controles institucionales, autorizaciones, cambios y despliegue. |

No modificar controles reales de autenticación, autorización o integridad para hacer pasar pruebas. Las simulaciones de permisos deben limitarse al entorno de pruebas. No inventar contratos, resultados, reglas de negocio ni aprobaciones.

## 4. Inventario original de verificaciones

| ID | Verificación pendiente | Evidencia necesaria | Referencias |
|---|---|---|---|
| V-DAT-01 | Caducados en listado vs. “la caducidad solo filtra el listado” | Historia aprobada, implementación real de `ListarDocumentos`, prueba por ambiente | `SCHEMA.md`, `data-model.md`, API/MAPI/UI |
| V-DAT-02 | Tipos, longitud, nulabilidad, claves y FKs en STI | DDL/versiones DBA, ambiente y fecha | `SCHEMA.md`, `data-model.md` |
| V-DAT-03 | DTO, serialización y contratos reales UI/API/MAPI | C# `Abstracciones` de ambas soluciones, SG, controllers y consumidores React | `data-model.md` |
| V-DAT-04 | Uso real de `ListarDocumentos`, `BajarArchivo`, `ObtenerDocumento`, `ListarTiposDocumentos` | Invocaciones DA y procedimientos efectivos con versiones | `SCHEMA.md` y guía MAPI |
| V-DAT-05 | Tabla conceptual `ARCHIVO_ADJUNTO`, atributo `Estado` inferido | DDL y aclaración de diseño histórico | `legacy-data-access-flow.md` |
| V-DAT-06 | Clave `BDSupen` frente a catálogos `BSSupen`, `BSSupen_Des` y `BDSUPEN_Des` | Configuración ambiente, DBA y conexión efectiva | `SCHEMA.md` y documentación MAPI |
| V-DAT-07 | Almacenamiento de binarios y límites de archivos | Procedimientos, DDL, contratos API y políticas vigentes | `data-model.md`, `SCHEMA.md` |
| V-DAT-08 | Permisos efectivos y botonera documental actual | Historias, controladores y consultas de seguridad en UI/API/MAPI | Histórico `legacy-domain-data-model.md` y UI |
| V-DAT-09 | Relaciones y perfiles del dominio de seguridad | Metadata de claves y catálogos en esquema real | `legacy-domain-data-model.md`, `SCHEMA.md` |
| V-DAT-10 | Semántica específica `@codigoFondo=''` vs. `NULL`, y SP cruzados | Texto y versión real del SP, pruebas | `SCHEMA.md` |

## 5. Tratamiento operativo por verificación

| ID | Trabajo permitido y criterio de diferimiento |
|---|---|
| V-DAT-01 | Inspeccionar `ListarDocumentos` y probar fechas con datos sintéticos. Si la semántica de caducidad es contradictoria y afecta la historia, no decidirla por intuición; continuar lo independiente y solicitar definición funcional solo para ese comportamiento. |
| V-DAT-02 | Consultar metadatos locales y validar tipos, nulabilidad, claves y FKs; diferir corroboración DBA de otros ambientes. No imponer cambios al esquema real sin autorización. |
| V-DAT-03 | Inspeccionar DTO y consumidores actuales; realizar pruebas locales de serialización y contratos. Diferir validación de integración externa, sin declarar compatibilidad no comprobada. |
| V-DAT-04 | Revisar invocaciones DA y ejecutar SP disponibles sobre datos desechables autorizados; utilizar mocks si no están disponibles, sin presentarlos como ejecución real. |
| V-DAT-05 | Inspeccionar DDL local; usar modelos conceptuales solo como referencia. No crear tablas o atributos inferidos como si fueran contratos reales. |
| V-DAT-06 | Identificar conexiones y catálogos efectivos antes de consultar o escribir; diferir validación de catálogos ajenos al entorno local. Si el destino es desconocido, no ejecutar operaciones contra él. |
| V-DAT-07 | Probar binarios sintéticos y límites conocidos en almacenamiento local de prueba; diferir comprobaciones de infraestructura externa. No inventar límites funcionales. |
| V-DAT-08 | Probar botonera y lógica con identidades de prueba o mocks aislados; verificar permisos efectivos cuando corresponda. No desactivar autorización real. |
| V-DAT-09 | Consultar metadatos y catálogos de seguridad autorizados; simular perfiles para pruebas aisladas. No modificar permisos reales ni inferir relaciones como hechos. |
| V-DAT-10 | Ejecutar casos separados para `@codigoFondo=''` y `NULL` en SP de prueba autorizados; comprobar destinos cruzados. No asumir equivalencia ni exigir restaurar registros desechables. Diferir únicamente la validación real no disponible. |

## 6. Seguimiento y criterios de finalización

Registrar, cuando corresponda, ID, ambiente, fuente/propietario, fecha, evidencia, decisión autorizada, documentos y tareas afectados, trabajo permitido y estado: no aplicable al cambio, pendiente, diferida, bloqueada en su alcance o resuelta. No cerrar una V por consolidación documental ni por una prueba simulada que no satisface su evidencia requerida.

Una tarea exclusivamente local puede completarse cuando cumple sus criterios de aceptación y pruebas aplicables, aunque existan observaciones de otros ambientes. Una verificación diferida no equivale a aprobada. Mantener pendientes las tareas cuyos criterios no se cumplan y preservar las puertas obligatorias de integración, seguridad, despliegue y archivo. No detener el flujo completo por una observación individual; escalar de forma consolidada solo lo que impida continuar de manera segura o requiera autorización expresa.

**Regla final para los agentes:** continuar por defecto con el trabajo autorizado; permitir operaciones CRUD y SP locales sobre datos desechables sin restauración obligatoria; diferir verificaciones de otros ambientes; limitar bloqueos a tareas directamente afectadas. Este documento no sustituye instrucciones institucionales de mayor precedencia ni concede permisos nuevos.
