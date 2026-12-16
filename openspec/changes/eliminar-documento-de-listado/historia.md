# Historia de usuario enriquecida

## Identificación

- Cambio OpenSpec: `eliminar-documento-de-listado`
- Proyecto Azure DevOps: `AI-Project`
- Work Item ID: `29905`
- Tipo: `Feature`
- Título: `Borrar documento de la lista y su archivo`
- Estado actual: `New`
- Fecha de análisis: `2026-12-10`

## Original

**Solicitud directa:** «Borrar documento de la lista y su archivo (29905)»

**Contenido original verificado en Azure Boards — 29905:**

> Quiero poder eliminar un documento seleccionándolo de la lista, pero antes de eliminar, tener la posibilidad de ver sus metadatos y su archivo; luego de confirmada la información, tener un botón de eliminar y otro de volver al listado en la pantalla interna para mantener la información actualizada.

El texto del Feature añade, como criterios aclaratorios:

- El borrado es físico y no genera registro funcional de auditoría.
- Seleccionar Eliminar abre la pantalla de revisión; no elimina el documento.
- Antes de borrar se muestran metadatos y el archivo puede consultarse si es PDF.
- Para formatos no previsualizables no se ofrece descarga ni apertura alternativa.
- Si no existe archivo asociado, se indica explícitamente.
- En la revisión existen Eliminar y Volver al listado.
- Borrar requiere confirmación explícita.
- Cancelar o volver no solicita ni realiza la eliminación.
- Solo se informa éxito si el servidor confirma el borrado.
- Ante resultado incierto no se afirma éxito ni fracaso y se permite actualizar el listado sin repetir automáticamente.
- El acceso a API requiere autenticación vigente.
- No se añade autorización de borrado por rol aparte en la decisión técnica registrada; una persona autenticada podría invocarla aunque no vea Eliminar en la Botonera.
- El borrado físico no genera auditoría.
- Las pruebas E2E deben hacerse en ambiente no productivo con usuario OREAMUNOAE y datos sintéticos desechables.

## Enhanced

### Problema y objetivo de negocio

Una persona usuaria necesita retirar físicamente un documento obsoleto o incorrecto del módulo documental STI sin perder la posibilidad de verificar primero sus metadatos y archivo.

El objetivo esperado es que la persona seleccione una fila, revise el documento, confirme una acción irreversible y constate el resultado real sin perder el contexto del listado.

### Historia de usuario propuesta

Como persona usuaria autenticada del módulo documental de VES,

quiero seleccionar un documento del listado, revisar sus metadatos y archivo y confirmar su eliminación,

para retirar físicamente el documento y su archivo asociado manteniendo controles de confirmación y retorno.

Esta formulación conserva el alcance de la demanda; no convierte opciones de seguridad, contratos técnicos ni estados de aprobación en requisitos adicionales.

### Alcance funcional

**Incluye:**

- Acceder a la eliminación desde una opción independiente denominada Eliminar en la Botonera estándar.
- Actuar sobre el documento seleccionado en el listado.
- Abrir una pantalla de revisión sin ejecutar la eliminación.
- Mostrar metadatos del documento.
- Indicar si el archivo existe o no.
- Permitir previsualización PDF cuando corresponda.
- Mostrar Eliminar y Volver al listado en la pantalla de revisión.
- Solicitar confirmación explícita antes del borrado físico.
- Ejecutar el borrado físico únicamente después de confirmar.
- Informar éxito solo con confirmación del servidor.
- Permitir volver o actualizar el listado ante un resultado incierto sin repetir automáticamente.
- Mantener el resultado fuera de alcance funcional de auditoría.

**Fuera de alcance:**

- Crear, modificar o eliminar opciones/permisos de la Botonera.
- Introducir un permiso o perfil funcional separado para Eliminar.
- Eliminación lógica o retención histórica.
- Registro funcional de auditoría del borrado.
- Cambios de rol, asignación, prioridad, área, iteración o estado del Work Item.
- Previsualización de formatos distintos de PDF.
- Descarga, apertura alternativa o transformación de formatos no PDF.
- Restauración de datos eliminados.
- Pruebas o ejecución en producción.

### Actores y permisos funcionales

- **Actor principal:** persona usuaria autenticada del módulo documental.
- **Responsable funcional:** operación confirmada por el usuario.
- **Servidor:** responsable de autenticar la solicitud y ejecutar el borrado físico.
- **Permiso de UI:** Eliminar debe provenir de la configuración existente de la Botonera; su ausencia debe impedir mostrar la acción.
- **Permiso de API:** no se verificó ni aprobó un permiso específico de borrado por rol; según la decisión registrada en el Feature, la API exige autenticación y no añade actualmente otro perfil de borrado.

Estado de evidencia: el control de Botonera es una obligación funcional del Feature. La autorización efectiva específica permanece verificada solo parcialmente hasta consultar un ambiente autorizado y el servicio de permisos.

### Reglas de negocio

- **BR-01 — Borrado físico:** CONFIRMED_REQUIREMENT por Azure Boards. El sistema elimina físicamente el documento y su archivo asociado.
- **BR-02 — Confirmación previa:** CONFIRMED_REQUIREMENT. Seleccionar Eliminar solo abre revisión; requiere una confirmación posterior.
- **BR-03 — Sin eliminación al cancelar:** CONFIRMED_REQUIREMENT. Volver o cancelar no ejecuta ni solicita el borrado.
- **BR-04 — Sin auditoría funcional:** CONFIRMED_REQUIREMENT. La operación no crea registro funcional de auditoría.
- **BR-05 — Resultado incierto:** CONFIRMED_REQUIREMENT. No declarar éxito ni fracaso si no se recibe confirmación fiable.
- **BR-06 — Permiso independiente:** CONFIRMED_REQUIREMENT. Eliminar se configura como una opción distinta de Abrir en la Botonera.
- **BR-07 — Sin rol adicional:** CONFIRMED_REQUIREMENT de la decisión registrada en el Feature: no añadir autorización por rol aparte de la decisión técnica actual.
- **BR-08 — Archivo PDF:** CONFIRMED_REQUIREMENT de Azure Boards. Solo se espera previsualización PDF; otros formatos reciben un aviso sin alternativa de revisión.
- **BR-09 — Resultado no repetido automáticamente:** CONFIRMED_REQUIREMENT. Ante respuesta perdida no repetir la operación automáticamente.

### Datos y campos involucrados

Los metadatos mostrados deben corresponder al detalle ya definido para el módulo documental:

- Código del documento.
- Título.
- Tipo.
- Nombre de archivo.
- Fecha de publicación.
- Resumen.
- Usuario que publica.
- Vigencia o indicación de vigencia indefinida.
- Disponibilidad del archivo.

Los campos disponibles para eliminación son datos existentes de `STI_Documentos`. La estructura física, parámetros y resultado exacto de `EliminarDocumento` no fueron corroborados contra SQL Server en esta revisión.

### Criterios de aceptación

- **AC-01:** Dado un documento seleccionado y una opción Eliminar disponible, cuando la persona ejecuta Eliminar, entonces se abre la pantalla de revisión y no se elimina ningún dato.
- **AC-02:** Dado un documento sin selección, cuando intenta eliminar, entonces la UI informa que debe seleccionar un documento y no llama al servidor.
- **AC-03:** En la revisión se muestran los metadatos existentes y el estado del archivo asociado.
- **AC-04:** Dado un archivo PDF disponible, cuando se revisa el documento, entonces puede mostrarse su contenido en la vista previa.
- **AC-05:** Dado un formato no PDF, cuando se revisa el documento, entonces se muestra claramente que no hay vista previa sin ofrecer descarga o apertura alternativa.
- **AC-06:** Dado un documento sin archivo asociado, cuando se revisa, entonces se indica explícitamente que no tiene archivo.
- **AC-07:** Dado que la persona abre la revisión, cuando pulsa Volver al listado o Cancelar, entonces vuelve sin borrar ni solicitar confirmación adicional.
- **AC-08:** Dado que pulsa Eliminar en la revisión, cuando confirma explícitamente, entonces la UI solicita el borrado una sola vez.
- **AC-09:** Dado que el servidor confirma el borrado, entonces la UI informa éxito y el listado se actualiza sin conservar la fila eliminada.
- **AC-10:** Dado que el documento ya no existe, cuando se intenta borrar o actualizar el listado, entonces se informa el estado de forma controlada sin afirmar éxito ni duplicar la operación.
- **AC-11:** Dado un error de red o respuesta perdida, cuando el resultado no sea confirmado por el servidor, entonces la UI no afirma éxito ni fracaso y permite actualizar el listado para comprobar el estado.
- **AC-12:** Dado un usuario autenticado sin la opción Eliminar visible, entonces la UI no ofrece el botón; no sustituye la autorización del servidor.
- **AC-13:** Dada una solicitud realizada sin autenticación, entonces el servidor rechaza la operación con el mecanismo vigente de autorización.
- **AC-14:** La operación física elimina el documento y su archivo asociado y no crea registro funcional de auditoría.
- **AC-15:** Las pruebas funcionales se realizan con datos sintéticos desechables en un ambiente no productivo y no se ejecutan en producción.

### Flujos principales y alternativos

**Flujo principal:**

1. La persona selecciona un documento en el listado.
2. Ejecuta Eliminar desde la Botonera.
3. El sistema abre la revisión.
4. El sistema muestra metadatos y disponibilidad/previsualización.
5. La persona confirma Eliminar.
6. El servidor confirma el borrado físico.
7. La UI informa éxito y actualiza el listado.

**Alternativa — Cancelar o volver:** no se realiza operación ni llamada de eliminación.

**Alternativa — Sin selección:** se informa el requisito de selección.

**Alternativa — Archivo ausente o formato no PDF:** se presenta el estado sin alternativa de descarga/apertura.

**Alternativa — Documento inexistente:** se informa y permite volver o actualizar.

**Excepción — Error o resultado incierto:** no afirmar éxito ni fracaso; permitir actualización manual sin reintentar automáticamente.

### Casos de uso propuestos

- **CU-01 — Eliminar físicamente un documento seleccionado.**
  - Actor: persona usuaria autenticada.
  - Objetivo: retirar el documento y su archivo asociado después de revisar y confirmar.
  - Criterios relacionados: AC-01 a AC-15.
  - Estado: PROPOSED.
  - Flujo alternativo principal: cancelación, documento ausente, formato no PDF y resultado incierto.
  - Template: no se encontró una plantilla institucional aplicable en una búsqueda limitada del workspace; se utiliza la estructura de referencia del proyecto definida en el skill.

### Evaluación de prototipo

- Necesidad: `LOW_FIDELITY_HTML`
- Tipo recomendado: revisión de la pantalla interna con metadatos, estado de archivo, acciones Eliminar/Volver y confirmación modal.
- Justificación: afecta un flujo persistente y irreversible que requiere validar la navegación, mensajes y confirmación antes de formalizar el diseño.
- Estado de aprobación: `NOT_REVIEWED`
- Referencia: no existe prototipo autorizado creado por este análisis.

### Requisitos no funcionales

- **Seguridad:** autenticación vigente en API; visibilidad no reemplaza autorización del servidor; no exponer detalles técnicos ni binarios.
- **Integridad:** confirmar la eliminación física antes de informar éxito; no repetir automáticamente ante incertidumbre.
- **Accesibilidad:** acciones accesibles por teclado, foco visible y confirmación comprensible.
- **Usabilidad:** mensajes en español y devolución clara al listado.
- **Observabilidad:** registrar errores según el mecanismo existente, sin registrar datos binarios ni afirmar auditoría funcional.
- **Compatibilidad:** reutilizar el detalle y la Botonera existentes.
- **Rendimiento:** no se aprobaron objetivos medibles de tiempo de respuesta.

### Definición de terminado

- Alcance, criterios y decisiones críticos aprobados funcionalmente.
- Pantalla de revisión integrada al listado sin borrado previo a la confirmación.
- Botonera muestra Eliminar solo según opciones existentes.
- API valida autenticación y código positivo.
- MAPI/BW/DA invocan la operación física aprobada sin crear auditoría.
- Confirmación modal, éxito, cancelación, ausencia de archivo, error y resultado incierto cubiertos por pruebas.
- UI conserva y actualiza el contexto del listado.
- Contratos de DTOs/rutas, procedimientos y autorización quedan verificados.
- Se ejecutan las pruebas aplicables y se registran explícitamente los bloqueos.
- Se actualiza únicamente la documentación afectada.
- No se modifica el registro de Azure Boards ni se genera nuevo trabajo sin autorización separada.

### Análisis preliminar de impacto

**UI — VERIFIED_IMPLEMENTATION:**

- `ConsultaDocumentos.jsx` ya ofrece Abrir y Descargar desde la Botonera y conserva selección/contexto.
- `DetalleDocumento.jsx` ya muestra metadatos y previsualización.
- `ConfirmacionModal.jsx` ya proporciona un patrón reutilizable de confirmación.
- Falta agregar Eliminar a la interacción funcional del listado y conectar confirmación con el borrado.
- No se encontró implementación de eliminación en el directorio `Documentacion/Documentos`.

**API — VERIFIED_IMPLEMENTATION / UNVERIFIED:**

- `DocumentosController` tiene `[Authorize]` y rutas GET existentes.
- No existe `[HttpDelete]` ni método de eliminación en el controlador API observado.
- `docs/api-spec.yml` documenta una operación DELETE, pero el código actual no la implementa, por lo que esa documentación no debe considerarse evidencia de implementación.

**MAPI — VERIFIED_IMPLEMENTATION / UNVERIFIED:**

- El controlador MAPI observado no expone DELETE.
- BW, DA y sus interfaces no observan actualmente un método de eliminación.
- El SP `EliminarDocumento` está listado en `SCHEMA.md`, pero no se verificó su firma, parámetros, resultado ni comportamiento.

**SQL / DBA:**

- `EliminarDocumento` existe como referencia documental en el inventario.
- Su ejecución física, parámetros, consistencia transaccional y ausencia/presencia de auditoría no fueron corroborados contra SQL Server.
- No se autoriza modificar esquema ni procedimientos desde este análisis.

**Documentación:**

- `docs/api-spec.yml`, `docs/data-model.md` y `SCHEMA.md` requieren actualización solo después de verificar el contrato real.

### Dependencias y riesgos

- Disponibilidad y configuración efectiva de la opción Eliminar en la Botonera.
- Confirmación de que la API y MAPI pueden autenticar y propagar identidad.
- Firma y semántica real de `EliminarDocumento`.
- Garantía transaccional de eliminar fila y archivo.
- Comportamiento ante respuesta perdida o fallo parcial.
- Verificación de los estados HTTP ante eliminación exitosa, inexistencia, autenticación y error interno.
- Evidencia institucional para el usuario OREAMUNOAE y datos sintéticos.
- Ambigüedad entre `[AllowAnonymous]` observado en MAPI y `[Authorize]` de API: no debe asumirse que MAPI aplica seguridad cuando la API no se alcanza.

### Decisiones pendientes

- **D-01 — Contrato HTTP:** confirmar método, ruta, respuesta, códigos de error y propagación de identidad. Estado: OPEN_DECISION.
- **D-02 — Ejecución del SP:** confirmar parámetros y resultado exacto de `EliminarDocumento`. Estado: BLOCKED hasta acceder a DBA/evidencia del objeto.
- **D-03 — Resultado parcial:** definir si fila y archivo deben eliminarse como operación coordinada y cómo representar fallo parcial. Estado: OPEN_DECISION.
- **D-04 — Permiso de Botonera:** confirmar que existe/estará disponible una opción Eliminar para el módulo y usuario de pruebas. Estado: UNVERIFIED.
- **D-05 — Entorno de pruebas:** confirmar que existe ambiente no productivo autorizado y datos desechables. Estado: OPEN_DECISION.
- **D-06 — Confirmación modal:** aprobar texto, botones y comportamiento de Cancelar/Escape. Estado: PENDING_CONFIRMATION.

### Proposed Azure DevOps work items

No se propone crear work items porque no existe autorización para crearlos. Para un futuro desglose controlado podría requerirse:

- Story/feature derivada: implementar el flujo de revisión y eliminación desde la Botonera.
- Task UI: integrar Eliminar, modal y actualización del listado.
- Task API: añadir el endpoint DELETE o el contrato autorizado.
- Task MAPI: implementar BW/DA/SP de eliminación.
- Task pruebas: cubrir éxito, cancelación, ausencia, error e incertidumbre.
- Task documentación: actualizar contratos afectados.

Estas propuestas no tienen IDs y se encuentran sin aprobación.

### Relación con OpenSpec

- Cambio propuesto: `eliminar-documento-de-listado`.
- No se han creado ni modificado `proposal.md`, `specs`, `design.md` ni `tasks.md`.
- `historia.md` proporciona entrada para validación funcional antes de una propuesta.
- Deben aprobarse D-01 a D-06 antes de convertir el alcance en requisitos implementables.

### Archivos consultados

- `docs/base-standards.md`: lectura parcial de alcance, jerarquía y reglas de cambio.
- `openspec/config.yaml`: lectura completa del contexto y reglas globales aplicables.
- `docs/frontend-standards.md`: lectura parcial de arquitectura, botonera, estados y preview.
- `docs/backend-standards.md`: lectura parcial de arquitectura API/MAPI y data access.
- `docs/documentation-standards.md`: lectura parcial de propiedad documental y clasificación de evidencia.
- `docs/api-spec.yml`: lectura parcial del bloque `/Documentos/{codigoDocumento}`.
- `docs/data-model.md`: lectura parcial de tablas, relaciones y procedimientos de documentos.
- `docs/VERIFICACIONES_PENDIENTES.md`: lectura parcial de CR/V aplicables.
- `docs/VERIFICACIONES_PENDIENTES_FRONTEND.md`: lectura parcial de observaciones frontend.
- `docs/VERIFICACIONES_PENDIENTES_MODELOS.md`: lectura parcial de asuntos V-DAT.
- `docs/VERIFICACIONES_PENDIENTES_TRANSVERSALES.md`: lectura parcial de asuntos V-T.
- `VES/Bccr.Supen.Ves.UI/Codigo/src/Documentacion/Documentos/ConsultaDocumentos.jsx`: lectura parcial de listado, botonera y acciones.
- `VES/Bccr.Supen.Ves.UI/Codigo/src/Documentacion/Documentos/DetalleDocumento.jsx`: lectura parcial del detalle y preview.
- `VES/Bccr.Supen.Ves.UI/Codigo/src/componentes/modal/ConfirmacionModal.jsx`: lectura completa del patrón modal.
- `VES/Bccr.Supen.Ves.UI/Codigo/src/Constantes.js`: lectura parcial de URLs documentales existentes.
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Controllers/Version1/DocumentosController.cs`: lectura completa; confirma que no existe DELETE implementado.
- `VES/Bccr.Supen.Ves.Mapi/Codigo/MAPI/Controllers/Version1/DocumentosController.cs`: lectura completa; confirma que no existe DELETE implementado.
- `VES/Bccr.Supen.Ves.Mapi/Codigo/BW/DocumentosBW.cs`: lectura completa; confirma que no existe eliminación implementada.
- `VES/Bccr.Supen.Ves.Mapi/Codigo/DA/DocumentoConsultaDA.cs`: lectura completa; confirma que no existe eliminación implementada.
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/SCHEMA.md`: lectura parcial de inventario y stored procedures.
- `openspec/changes/abrir-documento-conservando-contexto/historia.md`: lectura completa para contexto y superposición.
- `openspec/changes/consultar-documentos-filtrados-por-tipo/historia.md`: lectura completa para comportamiento del listado.
- `openspec/changes/descargar-documento-mediante-botonera/historia.md`: lectura completa para patrón de acciones y autorización.

### Estado de validación funcional

`DRAFT / PENDING_FUNCTIONAL_REVIEW`

El alcance funcional está suficientemente descrito para revisión, pero no debe considerarse aprobado para OpenSpec hasta resolver contrato, ejecución física, permiso de Botonera, resultado incierto y ambiente de pruebas.

### Historial de decisiones

- `2026-12-10`: se identificó el Azure Boards Feature 29905 y se conservó su descripción original como fuente principal.
- `2026-12-10`: se clasificó el cambio como Feature con alcance full-stack.
- `2026-12-10`: se confirmó que el borrado físico no existe como implementación observada en API/MAPI/UI.
- `2026-12-10`: se clasificó `EliminarDocumento` del inventario SQL como UNVERIFIED hasta verificar su firma y ejecución.
- `2026-12-10`: no se realizaron escrituras a Azure Boards ni a archivos OpenSpec distintos de `historia.md`.

### Notas de trazabilidad

- Azure Boards: 29905.
- Cambio OpenSpec propuesto: `eliminar-documento-de-listado`.
- Dependencias verificadas: listado, detalle, Botonera y modal existente.
- No se declaró aprobación funcional ni aprobación técnica.
- No se crearon ni modificaron especificaciones, diseño o tareas downstream.
