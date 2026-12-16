# Unit Test and Database Verification Report

## Identification

- Date: 2026-12-10
- Change: eliminar-documento-de-listado
- Capability: eliminacion-documentos-sti
- Affected components: MAPI DA/BW/Controller
- Environment: BDSUPEN_Des local; MAPI http://localhost:62528

## Evidence

- The SP `[VES].[EliminarDocumento]` exists and accepts `@CodigoDocumento int`.
- Its supplied implementation deletes `[VES].[STI_Documentos]` by `CodigoDocumento` and does not return an explicit result.
- The MAPI implementation validates positive identifiers, verifies that metadata exists, executes the SP, and returns 204 only after successful SP execution.

## Commands Executed

- `dotnet build Bccr.Supen.Ves.Mapi.sln --no-restore`
- `dotnet test Bccr.Supen.Ves.Mapi.sln --no-build --no-restore`
- `curl.exe -X GET http://localhost:62528/Documentos/102?api-version=1.0`
- `curl.exe -X DELETE http://localhost:62528/Documentos/102?api-version=1.0`
- `curl.exe -X GET http://localhost:62528/Documentos/102?api-version=1.0`

## Targeted Test Results

- RED: eliminate methods were absent and tests failed with CS1061/CS0117.
- BW: 3/3 targeted elimination tests passed.
- DA: 2/2 targeted parameterized elimination tests passed.
- MAPI Controller: 4/4 targeted elimination tests passed.

## Broader Test Suite Results

- Build: passed, 0 errors.
- BW: 228 passed.
- DA: 175 passed.
- MAPI: 153 passed.
- Private NuGet vulnerability feed warnings NU1900 were reported; they did not fail the build.

## Database Verification

- Baseline: document 102 existed and had `archivoDisponible=true`.
- Mutation: document 102 was identified as desechable by the user and deleted through MAPI.
- POST-delete: GET 102 returned HTTP 404.
- Restoration: not required by the authorized test scope; document 102 remains deleted.
- No schema or stored procedure changes were made.

## Manual Endpoint Results

- Baseline GET 102: HTTP 200 with metadata and `archivoDisponible=true`.
- DELETE 102: HTTP 204 No Content.
- Post-delete GET 102: HTTP 404 Not Found.

## Outstanding Issues

- API and UI implementation remain pending.
- API/MAPI authorization for DELETE beyond `[Authorize]` and current UI option was not separately verified.
- Production behavior was not verified.

## Final Outcome

- Status: PASS for MAPI unit and local destructive deletion of the authorized test record.
- MAPI verification evidence: this report.
