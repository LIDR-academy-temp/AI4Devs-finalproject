# Design

**Ticket:** 29905 - Borrar documento de la lista y su archivo

## Context

El cambio afecta UI, API, MAPI y SQL Server. El listado y el detalle ya existen y reutilizan la Botonera y el patrón de confirmación modal. Los controladores API/MAPI y las interfaces actuales no contienen una operación DELETE observada. `EliminarDocumento` aparece en el inventario SQL de `SCHEMA.md`, pero su firma, semántica y existencia efectiva no están verificadas.

El diseño conserva el flujo:

`UI React -> API .NET -> SI.SG -> IRequestsHandler -> MAPI -> BW -> DA -> EliminarDocumento -> SQL Server`

## Goals / Non-Goals

**Goals:**

- Permitir revisar y confirmar la eliminación física de un documento seleccionado.
- Reutilizar la Botonera, el detalle y el modal existentes.
- Mantener la autorización efectiva en el servidor.
- Tratar errores y respuestas inciertas sin falsos positivos.
- Dejar verificaciones locales, contratos y tareas separados de decisiones externas pendientes.

**Non-Goals:**

- Crear opciones o permisos nuevos.
- Implementar auditoría funcional.
- Implementar eliminación lógica o restauración.
- Cambiar esquema SQL, procedimientos o migraciones EF.
- Reemplazar la UI por botones propios fuera de la Botonera.

## VES does not require DDD

La implementación sigue las responsabilidades actuales: UI, API Controller, SI.SG, MAPI Controller, BW, DA y SQL Server. No se agregan capas DDD ni abstracciones nuevas sin necesidad demostrada.

## Architecture Context

**Domain:** selección y revisión de documentos STI.

**Presentation/UI:** React Router, MUI, Botonera compartida, detalle y modal.

**Application/API:** API Controller valida el código y delega a SI.SG. `IRequestsHandler` usa el endpoint configurado hacia MAPI.

**MAPI:** Controller valida el código, BW coordina la operación y DA invoca el stored procedure mediante `FromSqlInterpolated`.

**Data:** `STI_Documentos.Documento` y su registro asociado se eliminan físicamente mediante el SP aprobado. No se define una estrategia alternativa de auditoría.

## Decisions

### 1. Revisión primero

Seleccionar Eliminar SHALL abrir el detalle existente y no ejecutar borrado.

Alternativas consideradas:

- Eliminar directamente desde el listado: rechazada por el Feature.
- Solicitar confirmación antes de abrir el detalle: rechazada porque el requisito exige revisar antes de confirmar.

### 2. Confirmación modal reutilizada

Se reutiliza `ConfirmacionModal` y se deshabilita temporalmente la acción de confirmar mientras exista una solicitud activa.

Alternativas consideradas:

- Confirmación nativa `window.confirm`: rechazada por consistencia y accesibilidad.
- Nueva pantalla separada: ya existe el patrón modal y no justifica una nueva abstracción.

### 3. Contrato HTTP condicionado

El diseño de planificación propone verificar o implementar `DELETE /Documentos/{codigoDocumento}?api-version=1.0`. Esta ruta es consistente con `docs/api-spec.yml`, pero el código actual no contiene el método. No se considera confirmada hasta verificar el controlador, gateway y MAPI.

Alternativas consideradas:

- POST de acción: menos consistente con el contrato REST propuesto y con el borrado físico.
- Mantener solo UI sin backend: rechazada por integridad y autorización.

### 4. Contrato de respuesta pendiente de verificación

El diseño objetivo propone:

- `204`: eliminación confirmada.
- `400`: código inválido.
- `404`: documento inexistente.
- `401/403`: autenticación o autorización vigente.
- `500/5xx`: error sin confirmación de éxito.

El contrato exacto debe verificarse contra API/MAPI antes de implementar. Ningún 200 vacío se interpreta automáticamente como éxito.

### 5. Resultado incierto

Ante pérdida de respuesta o timeout, la UI SHALL mostrar estado incierto y SHALL permitir actualizar manualmente el listado. SHALL evitar reintentos automáticos que puedan repetir la eliminación.

### 6. Validación server-side

Se valida el código positivo en la API, MAPI y el punto de negocio que corresponda. Los controles visibles de la Botonera no reemplazan `[Authorize]` ni otra política efectiva.

### 7. Persistencia coordinada

El SP `EliminarDocumento` es el punto candidato para eliminar el registro y el archivo. Antes de implementarlo se debe confirmar su existencia efectiva, parámetros, resultado y atomicidad. No se distribuye una transacción manual entre API y MAPI.

## Implementation Steps

1. **Step 0: Verificar autorización de implementación y repositorio**
   - Confirmar explicitamente que se puede implementar el cambio.
   - Verificar rama actual y repositorios afectados.
   - Crear branches solo después de recibir autorización separada de implementación.

2. **Verificar contrato y permisos**
   - Confirmar ruta, verbo, respuestas y autorización del endpoint.
   - Confirmar opción Eliminar en la Botonera y ambiente autorizado.
   - Confirmar existencia, firma y semántica de `EliminarDocumento`.

3. **Preparar pruebas**
   - Agregar casos UI, API, SI.SG, MAPI, BW y DA para éxito, cancelación, código inválido, ausencia y errores.

4. **Implementar backend**
   - MAPI: Abstracciones -> DA -> BW -> Controller.
   - API: Abstracciones -> SI.SG -> Controller.
   - No modificar SQL ni esquema sin DBA.

5. **Implementar UI**
   - Integrar Eliminar en la Botonera existente.
   - Reusar detalle y modal.
   - Mostrar estados y actualizar el listado solo con confirmación exitosa.

6. **Verificar documentación**
   - Actualizar contratos solamente cuando la evidencia esté disponible.

## Implementation Order

1. Confirmar decisiones D-01 a D-05 y verificar el entorno.
2. Agregar o ajustar contratos y pruebas locales de MAPI.
3. Implementar DA/BW/Controller MAPI.
4. Agregar o ajustar contratos y pruebas locales de API/SI.SG.
5. Implementar el endpoint API.
6. Integrar Eliminar en UI y pruebas Vitest/RTL.
7. Ejecutar pruebas locales y E2E en ambiente autorizado.
8. Actualizar documentación y verificar diffs.

## Testing Checklist

- UI: sin selección, selección, apertura sin mutación, cancelación, confirmación, PDF/no PDF, archivo ausente, éxito, error y resultado incierto.
- API Controller: 204, 400, 404, 401/403 y 5xx según contrato verificado.
- SI.SG: propagación de ruta, endpoint, respuesta y errores.
- MAPI Controller: código inválido, 404 y confirmación.
- BW: inexistencia y delegación DA.
- DA: consulta parametrizada al SP y ausencia de concatenación SQL.
- Integración: UI -> API -> MAPI -> datos desechables; no ejecutar en producción.
- E2E: Playwright MCP contra el stack autorizado, si está disponible.
- No declarar éxito si una prueba no fue ejecutada o si el destino no fue identificado.

## Error Response Format

Los errores SHALL conservar el formato institucional existente. La UI SHALL presentar mensajes públicos comprensibles en español y SHALL no exponer trazas, nombres de SP, SQL, secretos ni detalles de infraestructura.

Cuando un timeout o pérdida de respuesta impida determinar el resultado, la UI SHALL mostrar un estado de incertidumbre en vez de reutilizar un código HTTP genérico como confirmación de éxito.

## Dependencies

- Opción Eliminar disponible en la configuración efectiva de la Botonera.
- Identidad autenticada y autorización vigente.
- API/MAPI ejecutables y comunicados entre sí.
- Base de datos o mock autorizado para pruebas locales.
- Firma efectiva de `EliminarDocumento`.
- Ambiente no productivo autorizado con datos sintéticos desechables.

## Risks / Trade-offs

- **SP no corroborado** → Mantener el borrado bloqueado hasta obtener su firma y semántica.
- **Contrato API/documentación desincronizado** → Implementación y documentación solo después de comparar controllers, SG y MAPI.
- **Respuesta perdida** → Mostrar incertidumbre y permitir actualización manual.
- **Acción visible sin permiso servidor** → Mantener autorización real y fallar cerrado ante ausencia de comprobación.
- **Eliminación parcial registro/archivo** → Diferir éxito hasta confirmación coordinada o definir rollback transaccional.
- **MAPI permite `[AllowAnonymous]` mientras API protege** → No asumir que la seguridad efectiva cubre llamadas directas al MAPI.

## Migration Plan

No existe migración de datos ni cambio de esquema previsto. La incorporación consiste en una nueva operación de aplicación después de aprobación funcional y técnica. No se elimina contenido real fuera de pruebas autorizadas.

El rollback funcional consiste en retirar la exposición de Eliminar y mantener solo las capacidades previas sin desplegar cambios destructivos adicionales.

## Open Questions

- ¿Cuál es la firma exacta y semántica de `EliminarDocumento`?
- ¿El borrado elimina registro y archivo de forma coordinada o puede haber resultados parciales?
- ¿Qué opción exacta e identidad utiliza la Botonera para exponer Eliminar?
- ¿Cuál es el resultado HTTP institucional más específico ante 401/403/500?

## Notes

- No se incluyen datos personales, credenciales ni rutas internas reales en evidencia pública.
- Las pruebas con mocks no acreditan autorización ni integración real.
- El Feature 29905 no autoriza cambios de Azure Boards ni creación de work items.

## Next Steps After Implementation

- Ejecutar revisiones locales, pruebas y manual verification.
- Actualizar `docs/api-spec.yml`, `docs/data-model.md` y `SCHEMA.md` solo con evidencia verificable.
- Preparar evidencia de verificación o reportar tareas bloqueadas.
- Solicitar aprobación funcional antes de `/opsx-apply`.

## Implementation Verification

- Revisión de diff limitada a los componentes aprobados.
- Builds y pruebas de UI, API y MAPI pertinentes.
- Contratos comparados con controllers, DTO, SG y MAPI.
- Pruebas manuales en ambiente no productivo.
- Evidencia documentada sin afirmar integraciones no ejecutadas.
