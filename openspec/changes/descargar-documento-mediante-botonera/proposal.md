# Proposal

## Why

HU-04 define la descarga de solo lectura del archivo asociado al documento
seleccionado, pero la pantalla del listado todavía expone únicamente la acción
`abrir` en la botonera. Aunque el API ya cuenta con un endpoint protegido para
obtener el archivo y la vista de detalle lo utiliza para disponibilidad y
previsualización, falta conectar la acción Descargar al flujo de selección,
confirmar que la opción está disponible para el usuario en la botonera y
completar PF-04 sin perder el contexto del listado.

## What Changes

- Incorporar la acción estándar **Descargar** en la botonera del listado de
  documentos, condicionada por selección y por la opción de seguridad recibida.
- Reutilizar el identificador `CodigoDocumento` y el endpoint protegido de
  archivo sin permitir acceso de la UI a MAPI o SQL Server.
- Iniciar la descarga en el navegador con nombre, extensión, MIME y contenido
  coherentes con el archivo solicitado.
- Mantener filtro, orden, página, selección y desplazamiento del listado después
  de la descarga.
- Aplicar la política general de autenticación vigente en el API y validar en
  el servidor el identificador, disponibilidad, extensión, MIME y límite de
  tamaño. La opción de seguridad recibida por la botonera determina si se
  ofrece la acción Descargar; el endpoint no repite una autorización
  específica para esa acción.
- Manejar sin generar archivos falsos la ausencia de selección, la opción
  Descargar no disponible en la botonera, el identificador inválido, el
  documento inexistente, el archivo ausente, el formato no permitido, el
  tamaño excedido y los errores del origen.
- Preparar fixtures sintéticos y pruebas para PF-04, distinguiendo evidencia
  local de autorización o integración institucional real.
- Documentar el contrato, las decisiones sobre `Content-Disposition`, los
  límites permitidos y las dependencias del ambiente de pruebas.

## Capabilities

### New Capabilities

- `document-download`: Descarga del archivo de un documento seleccionado desde
  la botonera cuando la opción está disponible, con conservación del contexto
  del listado y manejo verificable de errores.

### Modified Capabilities

Ninguna. No existen especificaciones de capacidades previas en este workspace;
la consulta `openspec list --specs` no encontró specs existentes.

## Impact

- **UI:** `VES/Bccr.Supen.Ves.UI/Codigo/src/Documentacion/Documentos/ConsultaDocumentos.jsx`
  debe conectar Descargar a la selección y preservar el estado del listado.
  `DetalleDocumento.jsx` ya obtiene blobs para disponibilidad y previsualización;
  puede aportar lógica reutilizable si se confirma que no se mezclan sus
  responsabilidades.
- **Contrato UI/API:** `VES/Bccr.Supen.Ves.UI/Codigo/src/Constantes.js` ya define
  `Documentos/{codigoDocumento}/Archivo`; debe mantenerse como contrato único
  salvo que la especificación aprobada determine otro comportamiento.
- **API:** `DocumentosController.cs` ya expone el endpoint protegido, valida
  código, MIME, extensión y tamaño, y agrega `nosniff`. Debe confirmarse la
  disposición `inline` frente a `attachment`. La opción de menú/botonera es la
  fuente de disponibilidad de Descargar; no se exige una comprobación
  adicional del permiso específico en ese endpoint. Se conserva la política
  general de autenticación del API.
- **MAPI y datos:** `DocumentoConsultaDA.cs` obtiene bytes mediante
  `[VES].[BajarArchivo]`; no se contemplan cambios de esquema ni de
  procedimientos almacenados.
- **Seguridad:** la UI ofrece Descargar solo cuando la opción está presente en
  las opciones recibidas para el usuario. El endpoint no vuelve a validar ese
  permiso específico; sus controles de servidor son la política general de
  autenticación vigente y las validaciones del identificador y archivo. Una
  llamada directa no queda denegada por la ausencia de la opción en la UI.
- **Pruebas:** ampliar las pruebas UI/API/MAPI existentes para selección,
  descarga, errores, headers, contenido y PF-04. Las pruebas manuales que
  requieran GAUDI, permisos institucionales o ambiente de pruebas deben
  registrarse como verificadas o bloqueadas, nunca simularse como aprobadas.
- **Trazabilidad:** HU04-T01 a HU04-T05 se mantienen como tareas individuales.
  Este cambio no implica cerrar HU-04 ni ninguna tarea por la sola existencia de
  la propuesta.