# Tasks

## 1. HU04-T01 — Especificar el contrato documento → archivo

- [x] 1.1 Crear la rama de trabajo `feature/hu04-t01-document-download-contract` desde la rama base correspondiente a cada componente afectado y verificar que no se modifiquen ramas compartidas.
- [x] 1.2 Documentar el contrato existente `Documentos/{codigoDocumento}/Archivo`, incluyendo identificador, nombre, bytes, MIME, headers, estados 400/401/403/404/413/415 y errores controlados; verificarlo contra `DocumentosController.cs`, `Constantes.js` y la especificación `document-download`. _Ver `reports/contrato-descarga-2026-11-01.md`._
- [ ] 1.3 Resolver y registrar con el responsable funcional las extensiones y MIME aprobados; el máximo de carga queda fijado en 25 MiB y la descarga no tiene límite de tamaño. Mantener pendiente solo la aprobación de extensiones y MIME.
- [x] 1.4 Definir explícitamente que la respuesta conserva `Content-Disposition: inline` y que la UI dispara la descarga desde un blob; verificar que la decisión no contradiga la previsualización existente. _Ver contrato; apertura sigue pasando._
- [x] 1.5 Revisar y actualizar las pruebas de contrato del API/SI.SG relacionadas con archivo; ejecutar la suite aplicable y registrar el reporte de verificación en `openspec/changes/descargar-documento-mediante-botonera/specs/document-download/reports/`. _API 196/196 y SI.SG 224/224; ver contrato._
- [x] 1.6 Actualizar la documentación técnica del contrato y verificar que no incluya credenciales, tokens, datos institucionales ni rutas inventadas. _`ComoCrearUnNuevoEndpoint.md` y el contrato en reports._

## 2. HU04-T02 — Preparar fixtures y casos negativos

- [ ] 2.1 Crear o confirmar la rama de trabajo `feature/hu04-t02-document-download-fixtures` y verificar que se base en la rama de integración indicada por el README del componente.
- [ ] 2.2 Preparar un PDF sintético versionable y casos controlados de archivo ausente, identificador inexistente, formato no permitido, archivo mayor de 25 MiB descargado completo y error del origen; verificar que ningún fixture contenga datos institucionales.
- [ ] 2.3 Añadir pruebas UI/API/MAPI aisladas para respuestas vacías, errores y metadatos de archivo; ejecutar las suites correspondientes y registrar el reporte de unidad/estado de base de datos en `openspec/changes/descargar-documento-mediante-botonera/specs/document-download/reports/`.
- [ ] 2.4 Verificar con pruebas que una respuesta fallida no crea un archivo falso, no expone detalles técnicos y no altera el estado del listado.
- [ ] 2.5 Actualizar la documentación de fixtures y verificar que los comandos de prueba sean reproducibles sin SQL mutante, credenciales reales ni servicios de producción.

## 3. HU04-T03 — Diseñar e integrar el adaptador de descarga protegido

- [x] 3.1 Crear la rama `feature/hu04-t03-protected-document-download` desde la rama base de cada componente afectado y verificar el flujo UI → API → MAPI.
- [x] 3.2 Implementar o ajustar el adaptador UI/API para enviar únicamente `CodigoDocumento`, reutilizar el endpoint existente y manejar blob, nombre, MIME y liberación de recursos sin acceso directo a MAPI o SQL; verificarlo con pruebas unitarias.
- [ ] 3.3 Mantener la política general de autenticación del API y la validación del servidor para identificador, disponibilidad, MIME, extensión y headers; no aplicar un límite de tamaño a descarga. No exigir una comprobación adicional del permiso Descargar en el endpoint. _Decisión confirmada por el usuario (2026-11-10): la opción de seguridad recibida en el menú/botonera determina si se ofrece Descargar; el endpoint no valida ese permiso específico. La descarga debe entregar completo cualquier archivo almacenado, incluso si supera 25 MiB. 401/403 generales no se verificaron en Development porque usa `RequiereJwt=False`._
- [x] 3.4 Integrar las opciones de seguridad recibidas por la botonera: si el usuario de pruebas no recibe Descargar, la UI no ofrece la acción; verificarlo con la prueba de permisos existente. Esto controla la disponibilidad de la acción en UI, no una denegación del endpoint ante llamadas directas.
- [x] 3.5 Ejecutar pruebas unitarias y verificar el estado de base de datos cuando aplique; generar el reporte requerido en `openspec/changes/descargar-documento-mediante-botonera/specs/document-download/reports/`. _Reporte: `reports/reporte-pruebas-2026-11-01.md`._
- [x] 3.6 Ejecutar pruebas manuales con `curl` en un ambiente no productivo y documentar URLs, respuestas y bloqueos sin secretos; no considerar el fallback de `localhost` como evidencia de 401/403. _Ver `reports/reporte-curl-2026-11-01.md`; 401/403/413/415 no verificados._
- [ ] 3.7 Actualizar la documentación de API/MAPI/UI y verificar que refleje `inline`, descarga sin límite de tamaño, la política general de autenticación del API y que el endpoint no repite el permiso específico de Descargar. _La guía técnica anterior describe el límite de 10 MiB observado en el código; debe actualizarse cuando se implemente la decisión confirmada._

## 4. HU04-T04 — Conectar Descargar a la selección y conservar contexto

- [x] 4.1 Crear la rama `feature/hu04-t04-botonera-download` desde la rama base UI y verificar que se reutilice el componente común `Botonera` en lugar de crear controles paralelos.
- [x] 4.2 Conectar Descargar en `ConsultaDocumentos.jsx` únicamente para una fila seleccionada y una opción de seguridad disponible; verificar el mensaje de no selección y que no se realice la solicitud en ese caso.
- [x] 4.3 Disparar la descarga desde el blob usando el nombre autorizado, liberar recursos temporales y mantener filtro, orden, página, selección y desplazamiento; verificarlo con pruebas React Testing Library.
- [x] 4.4 Revisar y actualizar las pruebas existentes de apertura, preview y restauración para demostrar que Descargar no introduce regresiones; ejecutar Vitest y registrar el reporte de unidad. _25/25 en `src/Documentacion/Documentos`; ver reporte._
- [x] 4.5 Ejecutar la prueba E2E aplicable con Playwright MCP en un ambiente no productivo; verificar la botonera, selección, descarga y conservación del contexto, o registrar explícitamente el bloqueo. _Ejecutada 2026-11-01 con `OREAMUNOAE`: botón visible, sin selección informa, documento 110 descargado (200, 567 300 bytes; archivo visualizado por el usuario). Error de origen no concluyente (solo prueba unitaria)._
- [x] 4.6 Actualizar documentación UI/UX y verificar accesibilidad, estados de carga/error y ausencia de acciones fuera del alcance. _Sección «Descarga» en `VES/Bccr.Supen.Ves.UI/Documentacion/DEVELOPMENT.md`; sin acciones nuevas fuera de la botonera común._

## 5. HU04-T05 — Ejecutar y registrar PF-04

- [ ] 5.1 Crear la rama `feature/hu04-t05-pf04-download` o continuar la rama de integración aprobada y verificar que incluya únicamente la evidencia de HU-04.
- [ ] 5.2 Ejecutar PF-04 con un usuario real del ambiente de pruebas que tenga Descargar: PDF sintético autorizado, nombre, MIME y bytes contra fixture; registrar evidencia sin credenciales.
- [ ] 5.3 Ejecutar PF-04 con un usuario del ambiente de pruebas cuyas opciones de menú no incluyan Descargar; verificar que la botonera no ofrezca la acción. No se espera que una llamada directa sea denegada por la ausencia de ese permiso específico; registrar por separado el comportamiento de la política general de autenticación del API, si puede verificarse en ese ambiente.
- [ ] 5.4 Ejecutar los escenarios sin selección, archivo ausente, identificador inexistente y error del origen; verificar mensajes controlados, ausencia de archivo falso y contexto preservado.
- [ ] 5.5 Ejecutar las suites unitarias, la prueba manual con `curl`, la prueba E2E aplicable y la verificación de estado de base de datos; generar el reporte obligatorio en `openspec/changes/descargar-documento-mediante-botonera/specs/document-download/reports/`.
- [ ] 5.6 Actualizar la documentación y la matriz de evidencia de PF-04; marcar cada escenario como verificado o bloqueado y no cerrar HU-04 ni sus tareas sin evidencia suficiente.
