---
description: Enforce mandatory OpenSpec task creation, implementation verification, testing, and documentation procedures for VES.
alwaysApply: true
---

# OpenSpec Tasks: Mandatory Steps Enforcement

> **Adapted to the VES architecture.**
>
> This document complements `openspec/config.yaml`. It defines
> mandatory procedures for planning implementation tasks,
> executing verification activities, collecting evidence,
> and updating documentation.
>
> Only apply implementation requirements to explicitly
> authorized implementation work.

## VES Architecture

VES consists of three separate components:

```text
Bccr.Supen.Ves.UI
React 19 / JavaScript / JSX / Vite / Vitest / MUI v7
          |
          | HTTP/HTTPS
          v
Bccr.Supen.Ves.Api
.NET 8 / API Controller / SI.SG / IRequestsHandler
          |
          | HTTP/HTTPS
          v
Bccr.Supen.Ves.Mapi
.NET 8 / MAPI Controller / BW / DA / EF Core
          |
          | Stored procedures / SQL Server
          v
SQL Server
Database schema and stored procedures owned by DBA
```

- The UI communicates only with the API.
- The API communicates with MAPI through SI.SG and
  IRequestsHandler.
- The UI must never access MAPI or SQL Server directly.
- API and MAPI use separate Abstracciones components.
- Preserve existing Spanish identifiers, routes, DTOs,
  stored procedure names, and component conventions.
- When instructions refer to "backend", interpret them
  as API and/or MAPI, according to the affected scope.
- When instructions refer to "frontend", interpret them
  as UI.

## Scope Control: Exploration vs. Implementation

### Read-only exploration

During `/opsx:explore` or equivalent analysis activities:

- Review requirements, specifications, architecture,
  contracts, source code, and relevant documentation.
- Identify affected components and files.
- Identify technical dependencies and unresolved decisions.
- Prepare an impact assessment when requested.
- Do not create branches or modify application code.
- Do not execute commands with unauthorized side effects.
- Do not modify databases, environments, Azure DevOps,
  dependencies, or deployment infrastructure.
- Do not create artifacts unless explicitly authorized.

### OpenSpec documentation

When the user authorizes OpenSpec documentation work:

- Create or update only the authorized artifacts.
- Follow the active OpenSpec workflow and schema.
- Read applicable standards before creating artifacts.
- Do not interpret documentation authorization as
  permission to implement source code.
- Do not execute implementation tests or deployments
  unless separately authorized.

### Authorized implementation

Before implementing tasks:

- Confirm explicit implementation authorization.
- Identify the components and repositories in scope.
- Verify relevant design decisions and prerequisites.
- Create required feature branches before source changes.
- Execute all applicable mandatory verification activities.
- Record results and update affected documentation.
- Request authorization before privileged, external,
  or otherwise unauthorized mutating operations.

### Unavailable tools and blocked activities

- Record unavailable tests as BLOCKED / NOT VERIFIED.
- Explain the blocker and its impact.
- Never fabricate successful test results.
- Never mark blocked mandatory activities as completed.
- Continue only with independent, authorized work.
- Never use production data for development testing.

## 1. Read OpenSpec Configuration and Documentation

> **VES configuration:** `openspec/config.yaml` contains the
> active project context, artifact-specific rules, and
> operation guidance.
>
> Before creating or updating `tasks.md`, read the current
> configuration and all applicable component standards.
>
> This document defines the mandatory verification and
> execution procedures. It must remain consistent with
> `config.yaml` and the active OpenSpec workflow.
>
> If conflicting instructions are detected, report the
> conflict before generating or modifying affected tasks.
> Do not silently override either source.


Before creating or updating `tasks.md`, read:

- `openspec/config.yaml`
- The active change's proposal, specifications, and design
- `docs/base-standards.md`
- `docs/documentation-standards.md`
- `docs/development_guide.md`
- The standards applicable to affected components
- The README.md, AGENT.md, and SPEC.md of each affected
  component, when these files exist

The current `openspec/config.yaml` defines project context,
artifact-specific rules, and operation guidance.

This document defines mandatory execution and verification
procedures that complement that configuration.

If instructions conflict, report the contradiction before
generating or executing affected tasks. Do not silently
override an applicable requirement.

### Backend references

For API changes, consult:

- `docs/backend-standards.md`
- `docs/backend-examples.md`, when present
- `VES/Bccr.Supen.Ves.Api/Documentacion/ComoCrearUnNuevoEndpoint.md`
- `VES/Bccr.Supen.Ves.Api/Documentacion/Deploy.md`

For MAPI changes, consult:

- `docs/backend-standards.md`
- `docs/backend-examples.md`, when present
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/ComoImplementarUnMAPI.md`
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/VerificacionEntorno.md`

Consult `docs/backend-examples.md` when present and relevant.

### Frontend references

For UI changes, consult:

- `docs/frontend-standards.md`
- `docs/frontend-examples.md`, when present
- `VES/Bccr.Supen.Ves.UI/Documentacion/Deploy.md`
- `VES/Bccr.Supen.Ves.UI/Documentacion/DEVELOPMENT.md`
- `VES/Bccr.Supen.Ves.UI/Documentacion/USABILIDAD.md`

For visual design, review the applicable assets under:

- `VES/Bccr.Supen.Ves.UI/Prototipo-UI/`

In particular:

- `data-load-design-system.html`
- `DESIGN-HANDOFF.md`
- `DESIGN-SYSTEM.md`
- `DESIGN-MANIFEST.json`

Verify that prototype guidance reflects the current
implemented UI before treating it as authoritative.

### Mandatory UI component reuse

Before creating UI implementation tasks:

- Inspect `Codigo/src/componentes`.
- Identify existing reusable components.
- Prefer the shared `Botonera` for standard actions
  such as Abrir, Nuevo, Editar, Eliminar, and Descargar,
  when supported by the current implementation.
- Verify applicable security options and permissions.
- Do not invent buttons, permission identifiers,
  or authentication behavior.
- Identify the reused shared component in the task.
- Follow existing MUI v7 patterns and accessibility
  requirements.

### Local authentication and logging

- Confirm the effective authentication configuration.
- When `RequiereJwt=false`, do not claim that HTTP
  401/403 behavior has been verified if the local
  environment bypasses those checks.
- Record unavailable authorization scenarios as
  NOT VERIFIED.
- Do not introduce mocked security without approval.
- Do not suppress required application logging.
- If BCCR Event Log configuration causes a
  SecurityException, follow the approved environment
  setup or record the blocker.


## 2. Mandatory Task Planning and Implementation Steps

### 2.1 Review prerequisites before generating tasks

Before creating or updating `tasks.md`:

1. Read the current specifications and `design.md`.
2. Review all unresolved design questions.
3. Identify the affected UI, API, and MAPI components.
4. Identify dependencies on security, architecture,
   infrastructure, external services, and DBA activities.
5. Verify existing API routes, contracts, and DTOs.
6. Distinguish approved requirements from assumptions.
7. Identify any tasks blocked by unresolved decisions.

Decisions that determine functionality, API contracts,
security behavior, or architecture must be resolved
before the implementation plan is finalized.

Technical investigations may remain as preliminary tasks
when their expected results and dependent tasks are explicit.

Do not convert unresolved questions into assumed
implementation requirements.

### 2.2 Mandatory task organization

Organize `tasks.md` according to technical dependencies.

- Use numbered Markdown headings for task groups.
- Every tracked task must use `- [ ] X.Y`.
- Each task must identify the affected component.
- Each task must have observable completion criteria.
- Include the command, test, behavior, or artifact
  that verifies its completion.
- Keep tasks small enough for a single work session;
  follow the maximum duration defined in `config.yaml`.
- Separate independent work from blocked activities.
- Include tests and documentation in the implementation
  group responsible for the corresponding change.
- Do not defer component-specific testing or
  documentation until the final group.
- Reserve the final group for cross-component
  integration, E2E testing when applicable,
  verification evidence, and consistency checks.
- Omit components not affected by the change.

### 2.3 Step 0: Implementation Preparation and Feature Branch

This is the first task group of an authorized implementation.

Before modifying application source code:

1. Confirm implementation authorization.
2. Identify the affected repositories.
3. Verify repository-specific Git branching rules.
4. Confirm that required technical decisions are resolved.
5. Create and switch to the appropriate feature branch.
6. Verify the active branch with:

   `git branch --show-current`

Approved branch naming follows repository conventions:

- `feature/[ticket-id]`
- `feature/[change-name]`

Documented default base branches:

- UI: `dev`
- API: `main`
- MAPI: `dev`

Verify these defaults against each component's
README.md or AGENT.md before creating branches.

For changes affecting multiple components, create
the necessary branch in each affected repository.

Do not create branches in unrelated repositories.

Read-only exploration and OpenSpec documentation
may occur before this step.

### 2.4 Mandatory verification activities

The following activities are mandatory when applicable
to the authorized change.

#### Review and update existing tests

- Identify tests affected by the implementation.
- Update tests made obsolete by approved changes.
- Preserve existing test frameworks and conventions.
- Add regression tests for relevant defects.
- Use RED-GREEN-REFACTOR for suitable behavior changes.
- Verify observable behavior and relevant edge cases.

#### Execute unit tests and builds

- Execute focused tests for each affected component.
- Execute the required broader tests and builds.
- Record passed, failed, skipped, and blocked results.
- Document command execution and verification evidence.
- Do not report tests as successful unless executed.

#### Execute manual endpoint tests

- Execute applicable curl tests for changed API contracts.
- Verify MAPI contracts directly when they change.
- Validate status codes, responses, and error handling.
- Include relevant boundary and invalid-input cases.
- Use authorized non-production environments.
- Verify persistent state and restore test data safely, unless the
  explicit non-production exception in section 4.4 applies.

#### Execute E2E tests

- Use Playwright MCP for applicable UI workflows.
- Test the complete UI -> API -> MAPI interaction.
- Verify success, validation, error, and recovery flows.
- Include accessibility checks when relevant.
- Record BLOCKED if required tools are unavailable.
- Do not substitute unexecuted tests with assertions.

#### Update technical documentation

- Update documentation affected by implemented behavior.
- Keep API and MAPI contracts consistent.
- Preserve existing Spanish names and identifiers.
- Update specifications when approved requirements change.
- Document changes within the relevant component group.
- Do not modify unrelated documentation.

#### Final integration verification

The final group may include:

- Cross-component contract verification.
- Broader build and regression verification.
- Manual curl integration tests.
- Applicable Playwright MCP E2E tests.
- Verification of test-data restoration or an authorized exception.
- Review of verification reports.
- Final consistency and traceability checks.
- Identification of unresolved blockers.

Do not use the final group to postpone tests or
documentation owed by earlier implementation groups.

### 2.5 Test framework restrictions

Use the existing frameworks for each component.

UI:

- Vitest
- React Testing Library
- Existing React 19 / JavaScript / JSX conventions

API:

- MSTest for existing unit-test projects
- xUnit only in existing xUnit-based projects,
  such as applicable integration-test projects

MAPI:

- MSTest for DA.Pruebas, BW.Pruebas,
  and MAPI.UnitTests, where present

Do not introduce Jest, Cypress, or a replacement
framework without explicit approval.

Do not introduce EF Core migrations or database
schema changes outside the approved DBA process.

### 2.6 Test report convention

For capability-specific verification evidence, use:

`openspec/changes/<change-name>/specs/<capability>/reports/`

Use the established filename pattern:

`YYYY-MM-DD-step-N+1-unit-test-and-db-verification.md`

The historical `step-N+1` identifier is retained
for compatibility with existing VES reports.
It does not require placing all unit tests
at the end of the implementation.

For manual or E2E reports, use a descriptive filename
that identifies the date and verification activity.

Each verification report must identify:

- Change name and capability.
- Affected components.
- Date and responsible agent.
- Commands or scenarios executed.
- Expected and actual results.
- Passed, failed, skipped, and blocked checks.
- Environment and relevant limitations.
- Database verification and restoration results.
- Outstanding issues and final outcome.

Do not include secrets, tokens, private certificates,
credentials, or connection strings in reports.


## 3. Unit Testing and Database Verification

### 3.1 Agent responsibility

The coding agent MUST execute applicable unit tests
and builds for every authorized implementation change.

The agent must:

- Prepare the authorized test environment.
- Execute targeted tests for modified behavior.
- Execute the required broader test suites.
- Verify database state when applicable.
- Generate verification reports.
- Record failures and blockers accurately.
- Mark testing tasks complete only when their
  defined verification requirements are satisfied.

Testing must not be delegated to the user.

If the environment does not allow execution,
record the activity as BLOCKED / NOT VERIFIED.

### 3.2 Database verification policy

- Isolated unit tests must not require live SQL Server.
- Unit tests must use suitable isolation or mocks.
- For isolated unit tests, record database verification
  as "N/A - isolated unit tests".
- Database baselines are required only for authorized
  integration, manual, or E2E activities that may
  modify persistent data.
- Use authorized read-only application operations
  or DBA-provided mechanisms to inspect database state.
- Capture relevant baseline indicators before testing.
- Compare the same indicators after testing.
- Do not execute unauthorized SQL modifications.
- Do not alter schema or stored procedures.
- Do not generate EF Core migrations.
- Restore state only through approved application
  operations or an authorized DBA procedure.

### 3.3 Prepare the test environment

Before running tests:

1. Identify affected components and test projects.
2. Verify the required .NET and Node.js toolchains.
3. Verify that approved dependencies are available.
4. Determine whether any test requires external services.
5. Verify configuration without exposing secrets.
6. Record the test commands to be executed.
7. Capture a database baseline only when required.

Do not require SQL Server, production certificates,
or external services for isolated unit tests.

Private package feeds or network dependencies
must be handled using authorized access.

### 3.4 Execute targeted unit tests

Run tests covering the changed functionality first.

For API and MAPI, use the appropriate existing
test projects and supported `dotnet test` options.

Example:

```powershell
dotnet test <test-project>.csproj --filter "<filter>"
```

For UI, use the existing Vitest configuration.

Example:

```powershell
npx vitest run <test-path>
```

Verify:

- Tests fail for the expected reason during RED,
  when TDD is applicable.
- The corresponding implementation makes them pass.
- No unexpected regression is introduced.
- Validation and error cases are covered.
- Relevant boundary conditions are tested.
- Failures are not hidden or misclassified.

### 3.5 Execute required component builds and suites

Run commands from the applicable component's
`Codigo/` directory, subject to its verified guide.

#### UI

```powershell
npm run lint
npm test
npm run build:local
```

Do not use these commands as local validation:

```text
npm run build:pruebas
npm run build:produccion
```

Those commands may change the package version or
perform environment-specific build actions.

#### API

```powershell
dotnet build Bccr.Supen.Ves.Api.sln
dotnet test Bccr.Supen.Ves.Api.sln
```

#### MAPI

```powershell
dotnet build Bccr.Supen.Ves.Mapi.sln --no-restore
dotnet test Bccr.Supen.Ves.Mapi.sln
```

If required packages have not been restored,
perform only the approved restore procedure.

When coverage is required, use the collector
supported by the existing test infrastructure.

For changes affecting multiple components,
execute the required suites of each affected component.

Verify cross-component contracts, including:

- Routes and HTTP verbs.
- API versions.
- Request and response DTOs.
- Serialization behavior.
- Validation and error responses.
- Authentication and authorization.
- Client certificate requirements, when applicable.

### 3.6 Database state verification

For tests that may modify persistent data:

1. Capture authorized pre-test state indicators.
2. Use isolated, synthetic test data when possible, or data
   specifically authorized under section 4.4.
3. Execute the approved scenarios.
4. Capture post-test state indicators.
5. Restore data using the approved procedure, unless the
   non-production exception in section 4.4 applies.
6. Confirm that no unintended mutations remain.
7. Document restoration results or the authorized exception.

Examples of relevant indicators:

- Record counts.
- Document identifiers and metadata.
- Document content or file hashes.
- Status and publication values.
- Relationships and audit information.

Use only indicators that are relevant and
available through authorized mechanisms.

Do not assume that restoring visible values
also restores audit records or related entities.

### 3.7 Verify repository state

After executing validation commands, inspect:

```powershell
git status
git diff
```

Check that test execution has not unintentionally:

- Modified source code.
- Updated project dependencies.
- Changed package versions.
- Generated unapproved files.
- Modified environment configuration.
- Introduced unrelated repository changes.

Report unexpected changes before proceeding.

### 3.8 Unit test verification report

Save reports under:

`openspec/changes/<change-name>/specs/<capability>/reports/`

Use the filename:

`YYYY-MM-DD-step-N+1-unit-test-and-db-verification.md`

Use this report structure:

```markdown
# Unit Test and Database Verification Report

## Identification

- Date:
- Change:
- Capability:
- Agent:
- Affected components:
- Environment:

## Commands Executed

- Command:
- Execution result:

## Targeted Test Results

- Passed:
- Failed:
- Skipped:
- Blocked:

## Broader Test Suite Results

- Passed:
- Failed:
- Skipped:
- Blocked:
- Build warnings:
- Runtime:

## Database Verification

- Baseline required: Yes / No
- Pre-test state:
- Post-test state:
- State restored: Yes / No / N/A
- Restoration procedure:
- Verification evidence:

## Outstanding Issues

- Blockers:
- Failed scenarios:
- Unverified scenarios:

## Final Outcome

- Status: PASS / FAIL / BLOCKED
- Evidence location:
- Notes:
```

### 3.9 Completion criteria

A verification task may be marked complete only when:

- The required commands were executed.
- Expected tests passed.
- Failures were resolved or handled under an
  explicitly approved exception.
- Database state was verified where applicable.
- Required cleanup was completed and verified.
- The verification report was created.
- No mandatory blocker is represented as PASS.

If any mandatory verification remains blocked,
leave its task unfinished and document the reason.

## 4. Manual Endpoint Testing with curl

### 4.1 Agent responsibility

The coding agent MUST execute applicable manual
endpoint tests for authorized implementation changes.

Do not delegate endpoint testing to the user.

Test the API endpoints used by the UI.

When a change adds or modifies a MAPI contract,
test the affected MAPI endpoint directly as well.

Use the existing routes, HTTP methods, API versions,
DTOs, and authentication mechanisms.

Do not invent endpoints or change existing contracts
solely to simplify testing.

### 4.2 Prepare the environment

Start required services in dependency order:

1. MAPI.
2. API.
3. UI, only when required for the scenario.

Confirm the effective URLs, ports, and profiles using:

- Process startup output.
- `launchSettings.json`.
- API `ApiEndpoints` configuration.
- UI `Codigo/config/{environment}.json`.
- Applicable component documentation.

The API may use an approved shared development MAPI
when the team procedure explicitly allows it.

Verify applicable health endpoints, when implemented:

- MAPI: `/healthcheckVES`
- API: `/healthcheck?api-version=1`

Use the actual route and version configuration.

Never assume a service is available merely because
a development URL appears in documentation.

### 4.3 Authentication and transport security

- Use approved non-production credentials.
- Preserve existing authorization requirements.
- Use approved client certificates when mTLS is required.
- Never include credentials, tokens, or certificates
  in reports or committed files.
- Do not disable authentication to make tests pass.
- Do not change shared or production security settings.
- Use curl `-k` only for explicitly authorized local
  development with untrusted development certificates.
- Do not promote development-only bypass configuration
  to testing, staging, or production environments.

When `RequiereJwt=false` bypasses authentication locally,
record tests requiring real authentication as NOT VERIFIED.

### 4.4 Safe test data and database restoration

These rules apply to every state-changing test.

- Prefer isolated, synthetic test records.
- Never test destructive behavior against production.
- Do not modify existing business records without explicit
  authorization and a verified restoration plan, unless the
  non-production exception below applies.
- Verify restoration feasibility before running the test, unless
  the non-production exception below applies.
- Restore data only through approved application operations
  or an authorized DBA procedure.
- Do not assume that recreating a deleted record restores
  its identity, relationships, files, or audit history.
- Check identifiers, related records, binary content,
  metadata, and traceability when applicable.
- Never execute unauthorized mutating SQL for cleanup.
- If safe restoration cannot be guaranteed and the exception
  below does not apply, stop the destructive scenario and mark it
  BLOCKED.
- Document the final persistent state and cleanup evidence.

#### Authorized non-production exception

An explicitly authorized state-changing test may leave specified
non-production data changed or deleted without restoration only when:

1. The effective environment and data have been verified as
   non-production before the operation.
2. The user explicitly identifies and authorizes the target data,
   operation, and its expected persistent effects, and explicitly
   accepts that restoration will not be performed.
3. The known scope includes relevant associated records and files;
   unresolved potentially unintended effects block the operation.
4. Pre-test and post-test state are captured through authorized
   means, unintended changes are checked, and the final persistent
   state and lack of restoration are recorded in the test evidence.

Authorization for one target or operation does not authorize others,
schema changes, or direct SQL. If any condition is unmet, follow the
normal restoration requirements and mark unsafe scenarios BLOCKED.

For tests that modify documents, preserve and verify
the original metadata and file contents when restoration
is required and supported.

### 4.5 Test GET endpoints

For each affected GET endpoint:

1. Identify its approved contract.
2. Verify the effective URL and API version.
3. Execute the appropriate curl request.
4. Verify the expected HTTP status.
5. Verify the response body structure.
6. Verify returned values and filtering behavior.
7. Test applicable error scenarios.
8. Record the command and summarized response.

Example:

```powershell
curl.exe -X GET "<endpoint-url>" `
  -H "Accept: application/json"
```

Adjust headers and authentication to the actual contract.

Do not assume that every GET endpoint must return
the same status code for missing data.

### 4.6 Test POST endpoints

For applicable creation operations:

1. Use explicitly authorized synthetic test data.
2. Verify the request contract and content type.
3. Execute the request using curl.
4. Verify the expected success status and response.
5. Verify that the resource was created correctly.
6. Execute approved restoration if required.
7. Verify the resulting persistent state.
8. Record commands, results, and cleanup evidence.

Example for JSON:

```powershell
curl.exe -X POST "<endpoint-url>" `
  -H "Content-Type: application/json" `
  --data-binary "@request.json"
```

For file uploads, use the approved multipart field
names and the actual endpoint contract.

Example:

```powershell
curl.exe -X POST "<endpoint-url>" `
  -F "archivo=@C:\temp\archivo-prueba.pdf"
```

Do not manually force a multipart Content-Type boundary;
let curl construct the multipart request.

### 4.7 Test PUT and PATCH endpoints

For applicable update operations:

1. Preserve the approved pre-test state.
2. Verify the endpoint's actual HTTP method.
3. Execute the authorized update request.
4. Verify HTTP status and response contract.
5. Re-read the affected resource.
6. Verify changes were applied only to the target.
7. Restore the original state using an approved procedure, unless
   the exception in section 4.4 applies.
8. Verify the final state and record restoration or exception evidence.

Example:

```powershell
curl.exe -X PUT "<endpoint-url>" `
  -H "Content-Type: application/json" `
  --data-binary "@request.json"
```

Some existing VES update operations may use POST
rather than PUT or PATCH.

Use the method defined by the verified contract.

### 4.8 Test DELETE endpoints

For applicable deletion operations:

1. Use an isolated resource created specifically
   for the test whenever possible.
2. Verify that deletion and its effects are authorized.
3. Confirm the approved cleanup strategy or the exception in section 4.4.
4. Execute the DELETE operation.
5. Verify status and observable behavior.
6. Check associated records and audit effects.
7. Restore test state through an approved procedure unless the
   exception in section 4.4 applies.
8. Record the final state and verification evidence.

Example:

```powershell
curl.exe -X DELETE "<endpoint-url>"
```

Do not delete existing business records merely to demonstrate
successful endpoint behavior without the authorization and safeguards
in section 4.4.

If the original state cannot be restored reliably and the exception
in section 4.4 does not apply, mark the scenario BLOCKED.

### 4.9 Test errors and boundary conditions

Include applicable scenarios such as:

- Invalid field values.
- Missing required fields.
- Nonexistent resource identifiers.
- Invalid or missing authorization.
- Unsupported file extensions.
- Unsupported MIME types.
- File-size boundary conditions.
- Invalid multipart requests.
- Network or dependency failures.
- Invalid response mappings from MAPI.
- Rejected operations and expected conflicts.
- Missing or unavailable binary content.

Verify error bodies and HTTP status mappings
against the approved API contract.

Do not expose internal SQL errors, secrets,
stack traces, or other sensitive details.

For file uploads, distinguish:

- Maximum accepted file size.
- Total multipart HTTP request size.
- Effective API and MAPI request limits.
- Hosting and gateway request limits.

Do not assume that a file of 25 MiB produces
an HTTP request of exactly 25 MiB.

### 4.10 Manual test report

For each affected capability, record:

- Date, change, capability, and component.
- Authorized test environment.
- Actual endpoint and HTTP method.
- Sanitized curl command.
- Request type and relevant parameters.
- Expected and actual HTTP status.
- Expected and actual response behavior.
- Test-data identifiers.
- Persistent-state verification.
- Cleanup and restoration evidence.
- Failed, skipped, or blocked scenarios.
- Final outcome.

Store the report in the capability's `reports/`
directory under the active OpenSpec change.

### 4.11 Manual test completion

Mark a manual testing task complete only when:

- All applicable mandatory scenarios were executed.
- Expected results were verified.
- Required persistent-state restoration succeeded, or the exception
  in section 4.4 and final state were documented.
- Evidence was documented.
- No unverified mandatory scenario was treated as PASS.

An unavailable environment, unsafe restoration path without an
applicable exception, or missing authorization must be recorded as BLOCKED.

Do not mark the corresponding task complete.

## 5. E2E Testing with Playwright MCP

### 5.1 When E2E testing is mandatory

Playwright MCP testing is mandatory when an authorized
change affects:

- UI workflows.
- UI-to-API integration.
- User-facing forms or navigation.
- Business operations performed through the UI.
- Other browser interactions defined in the approved scope.

Playwright MCP is an agent tool used to control a browser.

Do not introduce Cypress, Jest, or a new E2E project
dependency merely to satisfy this requirement.

Preserve the existing UI test stack:

- React 19.
- JavaScript / JSX.
- Vite.
- Vitest.
- React Testing Library.
- Material UI v7.

### 5.2 Agent responsibility

The coding agent MUST execute applicable E2E tests
using the available Playwright MCP tools.

Do not delegate E2E verification to the user.

If Playwright MCP is not available:

- Report the missing capability.
- Mark the E2E task BLOCKED / NOT VERIFIED.
- Do not invent browser execution results.
- Do not claim the workflow passed.
- Continue only with authorized independent tasks.

### 5.3 Prepare the environment

Start services in dependency order:

1. MAPI.
2. API.
3. UI.

Use the actual project commands and verified profiles.

For UI development, consult the existing package scripts
and component development documentation.

Development configurations may use URLs such as:

- `http://localhost:3000`
- `http://localhost:62525/`

These are examples, not guaranteed active endpoints.

Confirm actual URLs from configuration and process output.

Before testing:

- Verify that all required services are available.
- Verify the applicable API and MAPI connectivity.
- Confirm the effective authorization model.
- Prepare isolated test data or specifically authorized data under
  section 4.4.
- Confirm safe cleanup and restoration procedures, or the authorized
  exception in section 4.4.
- Verify that Playwright MCP tools are available.
- Use an authorized test user when required.

Do not expose credentials, tokens, or certificates.

### 5.4 Navigate to the application

Use the appropriate Playwright MCP capabilities to:

1. Open the UI URL.
2. Wait for the page to reach a usable state.
3. Capture an initial accessibility or page snapshot.
4. Verify the expected screen is displayed.
5. Confirm that required controls are available.

Use the actual tool names exposed by the connected
Playwright MCP server.

Do not assume every MCP installation has identical tools.

### 5.5 Execute complete user workflows

For each approved scenario:

1. Navigate through the relevant UI screens.
2. Select or locate the appropriate test record.
3. Use the existing shared controls and Botonera.
4. Enter valid test values.
5. Execute the relevant business operation.
6. Verify success feedback and navigation behavior.
7. Verify resulting data through the application.
8. Confirm that the UI uses API endpoints only.
9. Record observable outcomes and supporting evidence.

Use available browser interactions such as:

- Navigation.
- Clicking controls.
- Filling form fields.
- Reading snapshots.
- Inspecting visible messages.
- Checking network requests.
- Waiting for asynchronous application behavior.

Do not assume internal application behavior solely
from what appears on the screen.

### 5.6 Validate error and recovery behavior

Include relevant scenarios such as:

- Required-field validation.
- Invalid or unsupported values.
- Network failures.
- Business conflicts.
- Missing resources.
- Unsupported file types.
- Oversized file uploads.
- Unauthorized actions when verifiable.
- Recovery after a rejected request.
- Preservation of entered data after an error.

Verify that messages are understandable and do not
expose sensitive implementation details.

### 5.7 Accessibility and usability checks

Verify applicable UI requirements, including:

- Controls can be reached using the keyboard.
- Labels identify form inputs.
- Focus behavior is predictable.
- Error messages are announced appropriately.
- Buttons expose meaningful accessible names.
- Required fields are clearly identified.
- Loading and disabled states are understandable.
- Standard components are reused consistently.

Use the current frontend and usability standards
for detailed acceptance criteria.

Do not claim full accessibility compliance based
on a limited set of automated checks.

### 5.8 Verify persistence and integration

After a successful operation:

- Re-read the affected resource using approved operations.
- Verify that data persists as expected.
- Verify that only the intended resource was modified.
- Verify the UI displays the updated state.
- Verify API and MAPI responses are consistent.
- Verify binary content when the workflow changes files.
- Check applicable navigation and state preservation.

Avoid direct SQL verification unless separately authorized.

### 5.9 Restore the environment

After state-changing E2E tests:

- Follow the safe database restoration policy.
- Restore test data where required.
- Verify restored metadata, files, and related records, or document
  the authorized exception and final state.
- Confirm no unintended changes remain.
- Close browser sessions as appropriate.
- Document any failed cleanup or restoration.

If a required operation cannot be safely restored and the exception
in section 4.4 does not apply, stop the destructive scenario and
report it as BLOCKED.

### 5.10 E2E test report and completion

Store the E2E report under the affected capability's
`reports/` directory.

Include:

- Change and capability.
- Test environment.
- Playwright MCP tools used.
- User workflows executed.
- Expected and actual results.
- UI validation and accessibility findings.
- API integration observations.
- Persistence verification.
- Cleanup and restoration evidence.
- Screenshots or snapshots when appropriate.
- Failed, blocked, and unverified scenarios.

Mark an E2E testing task complete only when
the required scenarios have been executed,
verified, and documented.

## 6. Technical Documentation Maintenance

### 6.1 Documentation requirements

Every implementation group must update its affected
technical documentation.

Follow:

`docs/documentation-standards.md`

Only modify documents that become inaccurate,
incomplete, or misleading because of an approved change.

Do not update unrelated documents merely to satisfy
a generic checklist.

### 6.2 API documentation

When API contracts change, review and update:

- `docs/api-spec.yml`
- `docs/data-model.md`, when DTO contracts change
- Applicable API README.md, AGENT.md, and SPEC.md
- `ComoCrearUnNuevoEndpoint.md`, when its instructions change
- Other relevant component documentation

Document the actual verified:

- Routes and HTTP verbs.
- API versions.
- Request and response DTOs.
- Validation rules.
- Authentication and authorization.
- Error response bodies and HTTP status codes.
- File upload and download contracts.

### 6.3 MAPI documentation

When MAPI behavior or contracts change, review:

- Applicable MAPI README.md, AGENT.md, and SPEC.md
- `docs/data-model.md`, when DTO contracts change
- `ComoImplementarUnMAPI.md`, when guidance changes
- `SCHEMA.md`, only when verified SQL structures,
  stored procedures, or their documented contracts change

Remember that API and MAPI Abstracciones are separate.

Do not treat one component's DTOs as a shared library
or assume that both sides use identical identifiers.

Never modify database schema or stored procedures
outside the authorized DBA process.

### 6.4 UI documentation

When UI behavior changes, review:

- Applicable UI README.md, AGENT.md, and SPEC.md
- `Documentacion/DEVELOPMENT.md`
- `Documentacion/USABILIDAD.md`
- Relevant screen and component documentation
- Approved design system artifacts when affected

Document changes to:

- Screens and workflows.
- Shared component usage.
- Client-side validation.
- API integration behavior.
- Accessibility and usability.
- Error and recovery behavior.
- Relevant build or environment configuration.

### 6.5 OpenSpec artifact consistency

When approved behavior changes during implementation:

1. Identify the affected specification or scenario.
2. Update the approved requirement as necessary.
3. Update relevant design decisions.
4. Update dependent implementation tasks.
5. Verify consistency before implementing the changed scope.

Do not silently redefine approved functionality
inside application code.

### 6.6 Documentation verification

Before completing documentation tasks:

- Verify the affected files exist.
- Verify links and referenced paths.
- Review changed Markdown and YAML.
- Confirm documented contracts match verified behavior.
- Preserve Spanish conventions and existing identifiers.
- Distinguish planned behavior from implemented behavior.
- Record any verification that could not be performed.
- Inspect repository diffs for unintended modifications.

Mark documentation tasks complete only when
the required updates and checks are finished.


## 7. Verification Checklist

Before finalizing `tasks.md`, verify:

### Scope and architecture

- [ ] The change scope and affected components are identified.
- [ ] The applicable implementation authorization is confirmed.
- [ ] All relevant OpenSpec artifacts have been reviewed.
- [ ] Unresolved decisions affecting scope are identified.
- [ ] UI -> API -> MAPI -> SQL Server is preserved.
- [ ] API and MAPI Abstracciones remain separate.
- [ ] Existing component conventions are respected.

### Planning and branching

- [ ] Tasks are ordered by technical dependencies.
- [ ] Each task identifies an affected component.
- [ ] Each task has observable completion criteria.
- [ ] Tasks follow the required duration limits.
- [ ] Feature branches are created before source changes.
- [ ] Repository-specific base branches are verified.
- [ ] Unrelated repositories are not modified.
- [ ] Blocked dependencies are explicitly identified.

### Testing and documentation

- [ ] Each implementation group includes applicable tests.
- [ ] Each implementation group includes documentation updates.
- [ ] Existing test frameworks are preserved.
- [ ] Unit tests do not require live SQL Server.
- [ ] Applicable build and test commands are identified.
- [ ] Manual curl tests are included when applicable.
- [ ] Playwright MCP E2E tests are included when applicable.
- [ ] Accessibility checks are included for relevant UI changes.
- [ ] Verification reports follow the approved convention.
- [ ] Blocked or skipped checks are never reported as passed.
- [ ] No unrelated documentation changes are required.

### Data protection and final checks

- [ ] Test data is isolated and synthetic when possible.
- [ ] Destructive tests have an approved restoration strategy or meet
      the authorized non-production exception in section 4.4.
- [ ] Database baselines are captured only when necessary.
- [ ] No unauthorized SQL or schema modifications are planned.
- [ ] Production data and credentials remain protected.
- [ ] The final group covers cross-component verification.
- [ ] Verification evidence and unresolved blockers are recorded.
- [ ] All tasks use valid OpenSpec checkbox formatting.

## 8. When These Rules Apply

These procedures apply when:

- Creating `tasks.md` through an OpenSpec workflow.
- Updating an existing OpenSpec task artifact.
- Generating implementation tasks from approved
  specifications and design decisions.
- Implementing an authorized OpenSpec change.
- Executing applicable verification and testing activities.
- Updating technical documentation affected by implementation.
- Reviewing task completion and verification evidence.

Applicable workflows may include:

- `/opsx:propose`
- `/opsx:continue`
- `/opsx:ff`
- `/opsx:apply`

Use only workflows or skills supported by the installed
OpenSpec version and the current agent environment.

The command `openspec instructions tasks` displays
instructions for task generation; it does not itself
execute implementation or rewrite existing task files.

## 9. Example tasks.md Structure

The following example illustrates a change that affects
MAPI, API, and UI.

It is illustrative and must be adapted to the actual
components, contracts, and dependencies of each change.

### Example

```markdown
# Tasks

## 0. Implementation Preparation

- [ ] 0.1 Confirm implementation authorization and
      verify unresolved dependencies. Verify: approved
      scope and dependency status are documented.

- [ ] 0.2 Create feature branches in affected repositories.
      Verify: `git branch --show-current` reports the
      expected branch in each affected repository.

## 1. MAPI Implementation

- [ ] 1.1 Review MAPI contracts and affected existing tests.
      Verify: changed contracts and test cases are identified.

- [ ] 1.2 Implement approved DA behavior using the existing
      data access architecture. Verify: targeted DA tests pass.

- [ ] 1.3 Implement BW validation and business rules.
      Verify: targeted BW tests pass.

- [ ] 1.4 Implement the affected MAPI Controller operation.
      Verify: applicable controller tests pass.

- [ ] 1.5 Execute required MAPI validation and generate
      verification evidence. Verify: report exists.

- [ ] 1.6 Update affected MAPI documentation.
      Verify: documented contracts match verified behavior.

## 2. API Implementation

- [ ] 2.1 Review API contracts and affected existing tests.
      Verify: required scenarios are identified.

- [ ] 2.2 Implement approved API Abstracciones and SI.SG
      behavior. Verify: targeted tests pass.

- [ ] 2.3 Implement the affected API Controller operation.
      Verify: route, version, validation, and responses pass
      the applicable tests.

- [ ] 2.4 Execute required API validation and generate
      verification evidence. Verify: report exists.

- [ ] 2.5 Update affected API documentation.
      Verify: documented contracts match verified behavior.

## 3. UI Implementation

- [ ] 3.1 Review UI requirements and existing Vitest/RTL
      coverage. Verify: relevant test scenarios are identified.

- [ ] 3.2 Implement the approved workflow using existing
      shared components. Verify: targeted UI tests pass.

- [ ] 3.3 Verify validation, error handling, keyboard
      interaction, and accessibility. Verify: applicable
      test results are recorded.

- [ ] 3.4 Execute required UI validation and generate
      verification evidence. Verify: report exists.

- [ ] 3.5 Update affected UI documentation.
      Verify: workflows and component usage are accurate.

## 4. Cross-Component Integration Verification

- [ ] 4.1 Verify API and MAPI contract compatibility.
      Verify: routes, DTOs, status codes, and serialization
      match the approved interfaces.

- [ ] 4.2 Execute authorized curl integration tests.
      Verify: required scenarios and responses are documented.

- [ ] 4.3 Execute applicable Playwright MCP E2E tests.
      Verify: required workflows and outcomes are documented.

- [ ] 4.4 Verify safe restoration of test data or the authorized
      exception in section 4.4.
      Verify: pre-test and post-test states are reconciled.

- [ ] 4.5 Review required test and build evidence.
      Verify: all applicable reports are available.

- [ ] 4.6 Complete final consistency and blocker review.
      Verify: incomplete requirements and verification
      activities are explicitly identified.
```

### Example interpretation

- Each group owns its unit tests and affected documentation.
- TDD may be applied within individual implementation tasks.
- The final group verifies integration across components.
- Manual and E2E tests are executed by the agent.
- No task is marked complete without required evidence.
- Missing tools or authorization produce BLOCKED status.
- Unaffected components must be omitted.
- Specific test cases must come from approved specifications.

## 10. Agent Execution Requirements

### 10.1 Execute required tests

The coding agent MUST execute applicable verification
activities using authorized tools and environments.

The agent must:

1. Run relevant component builds and unit tests.
2. Execute applicable curl endpoint tests.
3. Execute applicable Playwright MCP E2E tests.
4. Verify expected and actual outcomes.
5. Perform authorized test-data restoration, unless the exception
   in section 4.4 applies.
6. Generate the required verification reports.

Do not delegate mandatory execution to the user.

When tools or access are unavailable, report BLOCKED
and leave the affected task unfinished.

### 10.2 Track task completion accurately

Use the following OpenSpec checkbox conventions:

- `[ ]` means incomplete.
- `[x]` means completed.

Mark a task complete only after its defined
verification requirements have been satisfied.

For testing tasks, confirm that:

- Required tests have actually executed.
- Results have been verified.
- Relevant persistent state has been restored, or the exception in
  section 4.4 and final state have been documented.
- Verification evidence has been recorded.
- No unresolved mandatory blocker is concealed.

Never use a completed checkbox to indicate
partial progress or an unverified assumption.

### 10.3 Preserve scope and authorizations

The agent MUST NOT:

- Modify unauthorized application components.
- Change production environments.
- Execute unauthorized mutating SQL.
- Modify DBA-owned stored procedures or schemas.
- Introduce unrelated dependencies.
- Disable authentication to bypass tests.
- Replace approved frameworks without authorization.
- Use real business data when synthetic data is required.
- Include secrets or credentials in reports.
- Invent test execution results.
- Mark blocked verification tasks as completed.

### 10.4 Document verification evidence

Every applicable report must identify:

- Commands or tools executed.
- Test cases or workflows exercised.
- Expected and actual results.
- Errors and failures encountered.
- Blockers and environmental limitations.
- Test-data restoration actions.
- Final verification status.
- Supporting artifact locations.

Document only results that were actually observed.

### 10.5 Maintain technical documentation

Follow `docs/documentation-standards.md`.

Update only the documents affected by the change.

Verify technical consistency between:

- OpenSpec specifications.
- OpenSpec design.
- Implementation tasks.
- API and MAPI contracts.
- UI behavior.
- Tests and verification reports.
- Component documentation.

## 11. Failure to Follow Mandatory Requirements

If an agent cannot satisfy a mandatory requirement:

1. Stop the affected task when required.
2. Record the missing requirement or blocker.
3. Explain the impact on dependent tasks.
4. Preserve the completed work and available evidence.
5. Request authorization or clarification when necessary.
6. Do not claim that an incomplete verification passed.

A task is not complete merely because code was generated.

Implementation completion requires the applicable
tests, integration verification, documentation,
and evidence defined by the approved scope.

This document and `openspec/config.yaml` must remain
consistent with the active OpenSpec workflow.

