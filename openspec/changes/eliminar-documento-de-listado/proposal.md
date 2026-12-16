# Proposal

## Why

El módulo documental STI permite seleccionar, abrir y descargar documentos, pero todavía no ofrece una operación reversible de navegación para revisar y confirmar la eliminación física de un documento. El Feature 29905 requiere retirar el registro y su archivo asociado con confirmación explícita, sin confundir la visualización de la opción con autorización real ni afirmar éxito ante respuestas inciertas.

## What Changes

- Incorporar una acción independiente **Eliminar** en la Botonera existente, visible únicamente según las opciones ya configuradas para el usuario.
- Añadir desde el listado una pantalla de revisión que muestre metadatos, disponibilidad de archivo y previsualización PDF sin eliminar al abrirla.
- Incorporar una confirmación explícita y acciones de confirmación/cancelación antes de ejecutar el borrado físico.
- Propagar el borrado por UI → API → MAPI → SQL Server mediante el flujo versionado existente.
- Definir 204 como confirmación de eliminación exitosa y 400/404/401/403/5xx como respuestas controladas, sujetas a corroboración contra el contrato efectivo.
- Actualizar el listado después de una confirmación exitosa y conservar el contexto durante cancelar, volver o una respuesta incierta.
- Mantener fuera del alcance perfiles nuevos, auditoría funcional, eliminación lógica, restauración, descarga alternativa y pruebas en producción.

## Capabilities

### New Capabilities

- `eliminacion-documentos-sti`: eliminación física confirmada de un documento STI y su archivo asociado, desde la selección del listado hasta el resultado observable.

### Modified Capabilities

- Ninguna. No se encontró una especificación principal existente relacionada que deba modificarse.

## Impact

- **UI:** reutilizar `ConsultaDocumentos`, `DetalleDocumento`, `Botonera` y `ConfirmacionModal`; agregar el callback Eliminar, confirmación, estado de carga/error/resultado incierto y actualización del listado.
- **API:** definir o verificar el contrato DELETE versionado en el controlador, su interfaz API y el `SI.SG`/`IRequestsHandler`; mantener `[Authorize]` y mensajes públicos seguros.
- **MAPI:** definir o verificar interfaces, controlador, BW y DA para delegar la operación al stored procedure existente.
- **SQL/DBA:** confirmar la firma y semántica transaccional de `EliminarDocumento`; no modificar el esquema ni crear migraciones EF.
- **Documentación:** actualizar después de verificar evidencia: `docs/api-spec.yml`, `docs/data-model.md` y/o `SCHEMA.md`, sin prometer cobertura no comprobada.
- **Dependencias abiertas:** decisión de contrato HTTP, permiso efectivo de la Botonera, ambiente no productivo autorizado, resultado ante fallo parcial y criterios finales de confirmación/cancelación.
