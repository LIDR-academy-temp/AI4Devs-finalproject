# Tasks

## Mapeo Azure Boards

La numeración siguiente se reserva para la futura sincronización:

| Elemento | Fuente | Mapeo previsto |
|---|---|---|
| Epic 29771 | Módulo documental STI | Padre del Feature 29905 |
| Feature 29905 | Borrar documento de la lista y su archivo | Padre de la User Story 29947 |
| User Story 29947 | HU-05.1 — Eliminación física de documento | `eliminacion-documentos-sti` |
| T01 29948 | Preflight, contrato y permisos | OpenSpec 1.1-1.5 |
| T02 29949 | Branches por componente | OpenSpec 1.6 |
| T03 29950 | DA y BW MAPI | OpenSpec 2.1-2.4 |
| T04 29951 | Controller MAPI y documentación | OpenSpec 2.5-2.8 |
| T05 29952 | Pruebas y gateway API | OpenSpec 3.1-3.3 |
| T06 29953 | Controller API y documentación | OpenSpec 3.4-3.8 |
| T07 29954 | Acción Eliminar en UI | OpenSpec 4.1-4.3 |
| T08 29955 | Estados y DELETE UI | OpenSpec 4.4-4.6 |
| T09 29956 | Validación UI y documentación | OpenSpec 4.7-4.8 |
| T10 29957 | Integración y restauración | OpenSpec 5.1-5.3 |
| T11 29958 | E2E y cierre documental | OpenSpec 5.4-5.8 |

## 1. Preparación y decisiones bloqueantes

- [x] 1.1 Confirmar autorización de implementación y documentarla como gate antes de modificar código; verificar git status y repository state sin crear branches ni mutar archivos
- [x] 1.2 Verificar el contrato HTTP efectivo de documentos: ruta, verbo, versionado, 400/404/401/403/204/5xx y gateway hacia MAPI; contrato aprobado para planificación: DELETE /Documentos/{codigoDocumento}?api-version=1.0; la implementación efectiva queda pendiente
- [x] 1.3 Confirmar con DBA la existencia, firma, parámetros, resultado y atomicidad de `[VES].[EliminarDocumento]`; evidencia proporcionada: ALTER PROCEDURE [VES].[EliminarDocumento] @CodigoDocumento int; DELETE físico de [VES].[STI_Documentos] por clave sin retorno explícito
- [x] 1.4 Verificar la opción Eliminar disponible en la Botonera para el módulo y usuario de pruebas; lectura efectiva confirmó Eliminar estado A para OREAMUNOAE módulo 20/opción padre 1; no acredita autorización server-side
- [x] 1.5 Confirmar que el ambiente no productivo existe, identifica datos desechables y permite pruebas destructivas controladas; puertos activos, BDSUPEN_Des configurada y el solicitante identificó registros desechables 102, 103, 105, 106, 107, 109 y 110
- [x] 1.6 Verificar las ramas base reales en UI, API y MAPI y crear `feature/<ticket-id>` solo después de recibir autorización de implementación y resolver las dependencias necesarias; rama activa feature/borrar-documento-de-listado-y-archivo y componentes dentro del workspace

## 2. MAPI

- [x] 2.1 Agregar pruebas RED en MAPI UnitTests, BW.Pruebas y DA.Pruebas para código positivo, documento inexistente, borrado confirmado y errores antes de implementar; RED confirmado por CS1061/CS0117 y GREEN posterior
- [x] 2.2 Agregar en Abstracciones las firmas MAPI/BW/DA necesarias para la eliminación; API y MAPI mantienen árboles separados
- [x] 2.3 Implementar el DA con `[VES].[EliminarDocumento] @CodigoDocumento` y `ExecuteSqlInterpolatedAsync`; prueba DA paramétrica verde
- [x] 2.4 Implementar la coordinación BW para validar el código y delegar al DA; pruebas BW 3/3 verdes
- [x] 2.5 Implementar el controller MAPI DELETE versionado; pruebas MAPI 4/4 verdes
- [x] 2.6 Revisar pruebas afectadas, ejecutar `dotnet build Bccr.Supen.Ves.Mapi.sln --no-restore` y `dotnet test Bccr.Supen.Ves.Mapi.sln`; build correcto y suites verdes: MAPI 153, DA 175, BW 228
- [x] 2.7 Ejecutar manualmente el MAPI en el ambiente autorizado para DELETE o su método equivalente, probar éxito/404/errores y documentar el estado; el registro desechable 102 fue eliminado y relectura confirmó 404
- [x] 2.8 Actualizar solo la documentación MAPI afectada y generar el reporte de unit tests/DB bajo `specs/eliminacion-documentos-sti/reports/`; reportes y contrato MAPI verificados en esta sesión

## 3. API

- [x] 3.1 Agregar pruebas RED a Bccr.Supen.Ves.Api.UnitTests y API.IntegrationTests para ruta, código inválido, ausencia, éxito y propagación de errores; RED confirmado en unitarios, integración privada bloqueada por NU1101
- [x] 3.2 Agregar el método DELETE a API Abstracciones e IDocumentosSG con `DELETE /Documentos/{codigoDocumento}`
- [x] 3.3 Implementar el SG con `IRequestsHandler.DeleteAsync<bool>` y configurar el endpoint aprobado en appsettings; pruebas SG 2/2 verdes
- [x] 3.4 Implementar el controller API `[Authorize]` con validación positiva y 204/400/404; pruebas Controller 3/3 verdes
- [ ] 3.5 Revisar pruebas unitarias e integración existentes, ejecutar `dotnet build Bccr.Supen.Ves.Api.sln` y `dotnet test Bccr.Supen.Ves.Api.sln`; BLOCKED: integración privada NU1101, unitarias disponibles verdes 199/199 y SG 226/226
- [x] 3.6 Ejecutar manualmente el API en ambiente no productivo con curl para éxito, 400, 404 y errores autorizados; registro 103 eliminado por API 204 y relectura 404; DELETE sin Authorization de 105 devolvió 204, confirmando solo el bypass Development
- [x] 3.7 Actualizar `docs/api-spec.yml` y la documentación API únicamente después de verificar rutas, respuestas y autenticación efectivas; DELETE documentado como implementado localmente, producción pendiente
- [x] 3.8 Registrar el reporte de unit tests/bases de datos bajo `specs/eliminacion-documentos-sti/reports/`; reportes de API/MAPI creados con evidencia local

## 4. UI

- [x] 4.1 Agregar pruebas RED con Vitest/React Testing Library para sin selección, selección, apertura sin mutación, confirmación y cancelación; archivo completo 14/14 verde
- [x] 4.2 Integrar el callback Eliminar en la lista existente mediante `laListaDeLasFuncionesDeLosBotones`; reutiliza la Botonera sin botones por fila
- [x] 4.3 Conectar la revisión existente con el estado seleccionado y reutilizar `DetalleDocumento` y `ConfirmacionModal`
- [x] 4.4 Implementar estados de carga, confirmación, éxito, error y resultado incierto sin convertir respuestas ambiguas en éxito o fracaso
- [x] 4.5 Ejecutar DELETE desde `infraestructura/httpCliente.js` usando `apiEliminarDocumentoSTI` en `Constantes.js`
- [x] 4.6 Actualizar el listado únicamente después de una confirmación exitosa y preservar el contexto existente del listado
- [x] 4.7 Revisar pruebas y ejecutar `npm run lint`, `npm test` y `npm run build:local` desde `Bccr.Supen.Ves.UI/Codigo/`; lint 0 errores/13 warnings; suite serial 105/105; build:local pasado
- [x] 4.8 Actualizar documentación UI afectada y registrar el reporte o bloqueos de pruebas de componentes; documentación y reporte de eliminación agregados

## 5. Integración y verificación final

- [ ] 5.1 Levantar MAPI, API y UI en el ambiente autorizado en orden de dependencia y verificar configuraciones efectivas sin exponer secretos
- [ ] 5.2 Ejecutar manualmente los escenarios `DELETE` end-to-end con datos sintéticos desechables y confirmar éxito, 400, 404, cancelación y errores
- [ ] 5.3 Verificar persistencia del documento y archivo, restaurar mediante procedimiento aprobado y documentar el estado persistente final
- [ ] 5.4 Ejecutar E2E con Playwright MCP si está disponible; marcar BLOCKED sin ejecutar herramientas, credenciales o integraciones faltantes
- [ ] 5.5 Revisar reportes de unit/integration/manual/E2E y verificar que ningún PASS oclusivo o resultado incierto haya sido tratado como aprobación
- [ ] 5.6 Comparar contratos y documentación entre UI, API, MAPI, `docs/api-spec.yml`, `docs/data-model.md` y `SCHEMA.md`; actualizar solo evidencia verificada
- [ ] 5.7 Ejecutar `git status` y `git diff`, revisar incidental changes y actualizar las especificaciones si una decisión aprobada cambia escenarios o diseño
- [ ] 5.8 Preparar el reporte final de integración bajo `specs/eliminacion-documentos-sti/reports/` con PASS/FAIL/BLOCKED y restricciones pendientes
