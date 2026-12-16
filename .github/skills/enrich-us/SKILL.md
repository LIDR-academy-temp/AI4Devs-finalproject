---
name: enrich-us
description: Analyze and enrich Azure DevOps Features and User Stories, discover functional requirements, propose use cases and UX prototypes, and prepare validated input for OpenSpec.
author: Personal
version: 2.0.0
---

# enrich-us Skill

## 1. Purpose

Transform an initial, potentially incomplete user request,
Feature, or User Story into a clear, verifiable, and
traceable functional definition.

This skill supports the functional discovery stage
before OpenSpec proposal generation.

Its responsibilities are:

- Understand the original business need.
- Retrieve and analyze related Azure Boards work items.
- Review existing project documentation and behavior.
- Identify actors, business rules, and missing requirements.
- Enrich user stories and acceptance criteria.
- Produce functional use cases when justified.
- Evaluate the need for early UX prototypes.
- Identify functional and technical dependencies.
- Separate confirmed requirements from assumptions.
- Prepare requirements for stakeholder validation.
- Preserve traceability with Azure Boards and OpenSpec.

This skill MUST NOT implement application code or
generate downstream OpenSpec artifacts.

## 2. Invocation

Analyze and enrich the following request or work item:

$ARGUMENTS

Accepted inputs include:

- Azure DevOps Work Item ID.
- Azure DevOps Work Item URL.
- Feature or User Story title.
- Existing user story text.
- General business request.
- Description of a desired feature or improvement.

Do not assume the input is complete.

The purpose of this skill is to help discover and
clarify missing information.

## 3. Model Selection

This workflow requires advanced reasoning because
it combines business analysis, architecture, requirements
discovery, and traceability.

Follow the model selection policy defined in:

`docs/base-standards.md`

When that policy explicitly requires an advanced
planning model:

- Verify the active model when that information is
  available through the current execution environment.
- Use an advanced-reasoning model, equivalent to
  the planning tier specified by the project.
- If the active model is demonstrably noncompliant,
  stop and request a model change.
- Continue with another model only when the user
  explicitly authorizes an exception.
- Do not claim to have verified the active model
  when that information is unavailable.

Do not silently ignore the project model policy.

## 4. Operational Boundaries

### 4.1 Read-only analysis

During initial investigation, the agent MAY:

- Read project documentation.
- Search and inspect repository files.
- Read Azure DevOps work items.
- Review existing OpenSpec artifacts.
- Inspect applicable application code.
- Analyze existing tests and contracts.
- Identify inconsistencies and dependencies.

The agent MUST NOT:

- Modify source code.
- Create Git branches.
- Execute database mutations.
- Install dependencies.
- Change environment configuration.
- Modify Azure DevOps without authorization.
- Generate downstream OpenSpec artifacts.
- Commit, push, merge, or create pull requests.

Use read-only commands during investigation.

### 4.2 Authorized skill outputs

This skill may create or update:

`openspec/changes/<change-name>/historia.md`

This is the primary documentary output of the skill.

The creation or update of this file is authorized
by invocation of the skill, after completing the
required analysis.

The following artifacts are optional and require
explicit authorization before creation:

- `analisis-funcional/casos-de-uso.md`
- `analisis-funcional/decisiones-pendientes.md`
- HTML prototype files.
- External prototypes, including Lovable projects.

Do not create optional files merely because the
corresponding analysis is useful.

Their proposed content may be presented in the
response without creating files.

### 4.3 Azure DevOps write permissions

Azure DevOps lookup is read-only by default.

Writing to Azure Boards requires explicit authorization
in the current user request.

Authorization to enrich `historia.md` does not
authorize modifying Azure Boards.

Authorization to update an existing work item does not
automatically authorize:

- Creating new work items.
- Modifying unrelated work items.
- Changing iteration or ownership.
- Changing priority or workflow state.
- Closing Features, User Stories, or Tasks.
- Deleting or replacing historical content.

Only perform explicitly authorized operations.

## 5. Project Standards and Sources

### 5.1 Source-of-truth hierarchy

Read first:

`docs/base-standards.md`

Follow its documented source-of-truth hierarchy.

Do not replace verified project conventions
with generic development practices.

When applicable, consult:

- `openspec/config.yaml`
- `docs/backend-standards.md`
- `docs/frontend-standards.md`
- `docs/backend-examples.md`
- `docs/frontend-examples.md`
- `docs/documentation-standards.md`
- `docs/api-spec.yml`
- `docs/data-model.md`
- `docs/development_guide.md`
- `docs/openspec-tasks-mandatory-steps.md`

For MAPI and SQL-related requirements, consult:

`VES/Bccr.Supen.Ves.Mapi/Documentacion/SCHEMA.md`

Consult relevant component documentation:

- README.md
- AGENT.md
- SPEC.md
- Applicable Documentacion files

Read required documents according to their actual
availability, project policy, and relevance.

When project policy explicitly requires consulting
a document, do not silently skip it.

If a required document is unavailable, report
that limitation instead of inventing its contents.

For large references, review the document structure
and read the sections needed to validate the
requirements, unless a full read is mandatory.

### 5.2 Verification registers

Consult applicable verification registers:

- `docs/VERIFICACIONES_PENDIENTES.md`
- `docs/VERIFICACIONES_PENDIENTES_FRONTEND.md`
- `docs/VERIFICACIONES_PENDIENTES_MODELOS.md`
- `docs/VERIFICACIONES_PENDIENTES_TRANSVERSALES.md`

When a referenced file is unavailable, report it.

Treat unresolved CR/V/V-DAT/V-T findings as
verification gaps, not approved requirements.

Do not assume that historical documentation
represents the current implemented system.

### 5.3 Evidence classification

Classify relevant information as:

- CONFIRMED_REQUIREMENT:
  Explicitly approved business requirement.

- VERIFIED_IMPLEMENTATION:
  Behavior observed in current code or tests.

- DOCUMENTED_CONTRACT:
  Contract supported by applicable documentation.

- PROPOSED_REQUIREMENT:
  Recommendation awaiting approval.

- OPEN_DECISION:
  Business or technical decision not yet resolved.

- UNVERIFIED:
  Information lacking sufficient evidence.

- BLOCKED:
  Investigation or validation prevented by
  missing access, tools, or required decisions.

Do not promote a proposal or unverified observation
to a confirmed requirement.

### 5.4 Documentation evidence

In `historia.md`, include an "Archivos consultados"
section.

List only files actually read.

For each file, identify:

- File path.
- Reason for consultation.
- Full or partial read.
- Relevant finding.
- Verification limitations, if any.

A file located by search but not read must not
be recorded as fully consulted.

Do not invent source paths or document contents.


## 6. Azure DevOps Discovery

### 6.1 Connect to Azure Boards

Unless the user explicitly declines the lookup,
use the authorized Azure DevOps MCP connection.

Preferred configured server:

`azure-devops-supen`

Organization:

`supen`

Verify that the MCP connection and required
read operations are available.

Do not assume that the connection is operational.

Do not ask the user for credentials or PAT values
when an authorized connection is already available.

Never include authentication secrets in the output.

### 6.2 Identify the work item

When a Work Item ID or URL is provided:

- Retrieve the exact identified work item.
- Confirm its project, type, and title.

When only a title or general description is provided:

- Search using relevant terms and synonyms.
- Scope the search to the specified project when known.
- Compare plausible matching results.
- Do not assume the first result is correct.

When multiple plausible matches exist:

- Present the candidates and their IDs.
- Request selection before associating a specific item.
- Do not merge unrelated work items.

When no result is found:

- Report what was searched.
- Continue from the supplied request when sufficient.
- Do not claim a new work item is required solely
  because the lookup returned no result.

### 6.3 Retrieve work item context

For the identified work item, inspect available:

- ID and project.
- Work item type.
- Title.
- State.
- Description.
- Acceptance criteria.
- Business value, when present.
- Parent and child relationships.
- Dependencies and related links.
- Relevant discussion and comments.
- Existing tasks and defects.

Follow actual Azure Boards hierarchy links.

For Features:

- Read directly related User Stories or equivalent items.
- Review their acceptance criteria.
- Identify relevant tasks and dependencies.

For User Stories:

- Read directly associated Tasks.
- Review linked defects and dependencies.
- Identify overlap with existing work.

Do not infer parent-child relationships from titles.

Use actual work item types configured in the project.

### 6.4 Preserve the original request

Keep these sources separate:

1. Original user input.
2. Original Azure Boards work item.
3. Related work item information.
4. Existing project documentation.
5. Agent-generated enrichment proposals.

Do not replace the original request with an
interpretation generated by the agent.

Record the original wording in `## Original`.

### 6.5 Identify missing Azure Boards work

Compare the enriched scope against existing items.

For a Feature, identify potentially missing stories.

For a User Story, identify potentially missing tasks.

For each proposed item, provide:

- Proposed title.
- Proposed work item type.
- Proposed parent.
- Purpose and scope.
- Acceptance or completion criteria.
- Dependencies.
- Proposed priority.
- Reason for the proposal.
- Related existing work item IDs.
- Potential duplication or overlap.

Do not invent Azure Boards IDs.

Label proposed work clearly as unapproved.

If an Azure lookup is incomplete, mark the
existence of proposed work items as UNVERIFIED.

Do not create work items during enrichment
unless separately authorized.

## 7. Business and Functional Analysis

### 7.1 Understand the business problem

Analyze the original request and identify:

- Business problem.
- Expected business outcome.
- Beneficiaries.
- Primary user or actor.
- Business context.
- Existing workflow.
- Desired workflow.
- Functional scope.
- Explicit exclusions.
- Relevant regulatory or business constraints.
- Dependencies on other capabilities.

Ask:

- What problem is the user attempting to solve?
- What should change from the user's perspective?
- Which actions must the system support?
- What information must be displayed or modified?
- Which business rules control those actions?
- What would constitute successful completion?

Avoid inventing answers to unresolved questions.

### 7.2 Classify the request

Determine whether the request represents:

- Feature.
- User Story.
- Defect.
- Technical improvement.
- Documentation-only request.
- Mixed functional and technical change.

Adapt the level of detail to the verified
Azure Boards work item type.

Do not force every request into a new User Story
when its actual scope is a Feature or defect.

An initial request may contain only a general objective,
without technical details or acceptance criteria.

Suggested labels or tags (frontend/backend/full-stack/API/MAPI/UI, type:bug/feature/refactor)


### 7.3 Functional completeness analysis

Evaluate whether the request defines:

- Actor or beneficiary.
- Desired capability.
- Business value.
- Trigger or initiating event.
- Preconditions.
- Main success scenario.
- Alternative flows.
- Business rules.
- Field-level requirements when applicable.
- Data validation.
- Error behavior.
- Authorization requirements.
- Expected result.
- Acceptance criteria.
- Definition of Done.

Identify omissions and ambiguities.

Do not assume missing criteria are approved.

### 7.4 Functional requirements before technical design

Distinguish:

FUNCTIONAL REQUIREMENTS:
What the system must do.

TECHNICAL CONSTRAINTS:
Verified limitations of the current platform.

IMPLEMENTATION PROPOSALS:
Possible ways to build the functionality.

The enhanced User Story should primarily
describe functional requirements.

Do not require the user to specify:

- HTTP methods.
- API URLs.
- DTO class names.
- Database table names.
- Stored procedure implementation details.
- Source file names.

These may appear in a separate preliminary
technical impact assessment when verified.

Do not treat implementation proposals as
approved functional requirements.

### 7.5 Existing behavior and impact analysis

Inspect applicable current documentation,
code, contracts, and tests in read-only mode.

Verify:

- Existing functionality.
- Existing UI components.
- Relevant API endpoints.
- Relevant MAPI endpoints.
- Existing DTO contracts.
- Applicable business validation.
- Database dependencies.
- Existing test coverage.
- Related OpenSpec changes.

Preserve the architecture:

UI -> API -> MAPI -> SQL Server.

For API changes:

API Controller -> SI.SG -> IRequestsHandler.

For MAPI changes:

MAPI Controller -> BW -> DA -> EF Core / SQL Server.

API and MAPI Abstracciones are separate.

SQL schema and stored procedures are DBA-owned.

Do not invent routes, properties, tables,
stored procedures, or existing behaviors.

### 7.6 Functional acceptance criteria

Propose testable criteria using Given/When/Then
when this makes behavior clearer.

Include applicable:

- Positive scenarios.
- Validation failures.
- Missing or invalid values.
- Authorization restrictions.
- Business rule violations.
- Boundary conditions.
- Error recovery.
- Persistence requirements.
- Data integrity.
- User feedback.
- Relevant accessibility requirements.

Each acceptance criterion must be:

- Observable.
- Unambiguous.
- Verifiable.
- Relevant to the business objective.
- Traceable to the proposed functionality.

Do not invent measurable targets, dates,
response times, or business thresholds.

Mark missing values as pending decisions.

### 7.7 SMART and Definition of Done

Apply SMART principles proportionally:

- Specific outcome.
- Measurable completion.
- Feasibility and dependencies.
- Business relevance.
- Time-bound commitment only when supplied
  or approved.

Propose an appropriate Definition of Done.

It may include:

- Approved requirements.
- Implemented behavior.
- Unit tests.
- Integration tests.
- Functional acceptance tests.
- Security and accessibility verification.
- Documentation.
- Evidence and review.
- Azure Boards traceability.

Do not claim that any implementation
or testing activity has already occurred.

### 7.8 Clarification and unresolved decisions

For each material ambiguity, identify:

- Question.
- Reason it matters.
- Possible alternatives.
- Functional consequences.
- Affected requirements.
- Decision owner when known.
- Current status.

Prioritize questions that could change:

- Scope.
- Business behavior.
- Security.
- Data integrity.
- Acceptance criteria.
- External contracts.

Ask focused clarification questions when
necessary for reliable functional approval.

When sufficient information exists,
continue preparing the draft and mark
unresolved matters explicitly.

Do not fabricate decisions to make
the story appear complete.


## 8. Functional Use Case Discovery

### 8.1 Evaluate the need for use cases

Use cases are recommended when a request involves:

- Multiple user interactions.
- Several actors or roles.
- Business decisions.
- Complex validation.
- Alternative workflows.
- Exceptions.
- Changes to persistent business data.
- Multiple related capabilities.
- Operations requiring authorization.

Do not create a detailed use case for
every trivial change.

A small, independently verifiable
User Story may only need acceptance criteria.

### 8.2 Identify candidate use cases

Identify the business goals supported
by the request.

For every candidate use case:

- Assign a provisional identifier.
- Give it a business-oriented name.
- Identify the primary actor.
- Identify supporting actors.
- Define the intended business outcome.
- Identify related acceptance criteria.

Use case IDs are local analysis references
until an institutional convention is verified.

Avoid organizing use cases around technical
components such as Controllers or DTOs.


Before assigning identifiers to proposed use cases,
verify the naming and numbering conventions defined
by the selected institutional template.

If no convention exists, use provisional identifiers
such as CU-01, CU-02, and CU-03.

Do not reuse identifiers already assigned to
different use cases in the same functional scope.

### 8.3 Use Case Template Discovery and Selection

Before generating a detailed functional use case,
the agent MUST search for an existing approved use
case template in the current project or repository.

#### Step 1: Search for existing templates

Search relevant locations, including:

- Project documentation under `docs/`.
- Institutional documentation available in the workspace.
- Existing requirements and analysis folders.
- Existing functional analysis artifacts.
- Approved use cases from previous changes.
- Templates referenced by `AGENT.md` or project standards.

Search using relevant filenames and terms such as:

- `caso-de-uso`
- `casos-de-uso`
- `use-case`
- `usecase`
- `plantilla`
- `template`
- `requisitos-funcionales`

Do not assume a template exists.

Do not invent template paths or claim that a document
was reviewed when it was not actually read.

#### Step 2: Evaluate available templates

When one or more templates are found:

1. Read the relevant templates.
2. Verify whether they are approved or authoritative.
3. Check consistency with applicable project standards.
4. Identify their required sections and conventions.
5. Prefer the current approved institutional template.
6. If multiple authoritative templates conflict,
   report the conflict before selecting one.

Preserve the selected template's:

- Document structure.
- Section names.
- Required fields.
- Identifier conventions.
- Terminology.
- Traceability requirements.
- Approval and version-control information.

Do not replace an applicable approved template with
a generic format merely for convenience.

#### Step 3: Use industry-standard structure when absent

If no applicable approved template exists, generate
the use case using a structured format based on
recognized requirements engineering practices.

Use ISO/IEC/IEEE 29148 principles for requirements
quality and traceability, and UML use case concepts
for actors, goals, and system interactions.

The fallback structure is a project-defined template
informed by these practices, not an official
ISO/IEC/IEEE 29148 document template.

Use the following format:

### CU-XX: <Use case name>

**Identification**
- Use case ID:
- Name:
- Version:
- Status: PROPOSED / APPROVED / BLOCKED
- Related User Story:
- Related Azure Boards Work Item ID:

**Business Context**
- Business objective:
- Scope:
- Primary actor:
- Supporting actors:
- Stakeholders:
- Trigger:

**Conditions**
- Preconditions:
- Success postconditions:
- Failure postconditions:
- Assumptions and dependencies:

**Main Success Scenario**
1. <Actor action>
2. <System response>
3. <Actor action>
4. <System validation or processing>
5. <Successful outcome>

**Alternative Flows**
- AF-01: <Condition and alternative sequence>
- AF-02: <Condition and alternative sequence>

**Exception Flows**
- EX-01: <Exception and expected system behavior>
- EX-02: <Exception and expected system behavior>

**Business Rules**
- BR-01: <Rule and verification status>

**Data and Validation**
- Input information:
- Output information:
- Required fields:
- Validation constraints:
- Data integrity considerations:

**Non-Functional Requirements**
- Security:
- Accessibility:
- Usability:
- Performance:
- Auditability and traceability:

**Acceptance and Verification**
- Related acceptance criteria:
- Expected observable results:
- Relevant test scenarios:

**Traceability**
- Original request:
- historia.md:
- Azure Boards ID:
- Related OpenSpec capability:
- Related prototype:
- Related use cases:

**Open Decisions**
- Pending questions:
- Required approvals:
- Verification gaps:

#### Step 4: Adapt the structure to the story

Include sections only when they are applicable,
except for identification, actors, objective,
preconditions, flows, postconditions,
acceptance criteria, and traceability.

Preserve all mandatory sections required by an
approved institutional template.

Do not add speculative business rules,
technical contracts, or system behavior.

Mark missing information as:

- PENDING_CONFIRMATION
- UNVERIFIED
- NOT_APPLICABLE

Use the terminology and language conventions
defined by the project.

#### Step 5: Record template provenance

For each generated use case, record:

- Template name.
- Template source path.
- Template version, when available.
- Whether the template is institutional
  or based on industry practices.
- Deviations from the selected template.
- Reasons for those deviations.

When no institutional template was found, state:

"Template source: Project-defined fallback
based on requirements engineering practices
and UML use case concepts."

Do not claim that an exhaustive search of
external institutional repositories occurred
when those sources were unavailable.

#### Step 6: Validate the generated use cases

Verify that:

- Each use case represents a business goal.
- Actors and responsibilities are identifiable.
- The main success flow is coherent.
- Alternative and exception flows are defined
  when applicable.
- Preconditions and postconditions are consistent.
- Business rules are traceable.
- Acceptance criteria are observable and testable.
- No unapproved behavior has been introduced.
- Existing project terminology is preserved.
- Related use cases are not unnecessarily duplicated.
- The use case is ready for functional review.

Do not mark a use case as APPROVED unless an
authorized stakeholder explicitly approves it.

### 8.4 Use case diagrams

Consider a use case diagram when it helps
explain relationships between:

- Actors.
- Business capabilities.
- Related use cases.
- Included or extended behavior.

A diagram is optional.

Use a maintainable textual representation
such as Mermaid or PlantUML when supported.

Do not add UML relationships without
a verified functional reason.

Do not create diagram files unless
optional artifact creation is authorized.

### 8.5 Consistency with acceptance criteria

Every relevant use case must be traceable
to acceptance criteria.

Review whether:

- The main flow is supported.
- Alternative flows are covered.
- Exception behavior is defined.
- Permission requirements are identified.
- Success and failure outcomes are observable.

Use cases complement acceptance criteria.

They do not replace OpenSpec specifications.

## 9. UX Discovery and Prototyping

### 9.1 Determine whether prototyping is useful

Evaluate the need for a prototype when
the request affects:

- New screens.
- Existing screen behavior.
- User navigation.
- Forms and editable fields.
- Document management workflows.
- Search, filtering, or pagination.
- User confirmation and error messages.
- Accessibility or usability.
- Multi-step operations.

Classify the prototype need as:

- NOT_REQUIRED
- LOW_FIDELITY_HTML
- INTERACTIVE_PROTOTYPE

Include the reason for the classification.

Do not make prototypes mandatory for
backend-only or documentation-only changes.

### 9.2 Early prototype purpose

An early prototype is a functional
communication and validation artifact.

It should help stakeholders understand:

- What the user sees.
- What actions are available.
- How navigation behaves.
- Which fields are editable.
- How validations appear.
- How errors are communicated.
- What happens after successful actions.

It must NOT be treated as:

- Approved application code.
- A validated architecture.
- An automatically approved requirement.
- A production-ready UI.
- Evidence that functionality already exists.

### 9.3 HTML prototype requirements

When an HTML prototype is authorized:

- Use standalone HTML when practical.
- Prefer a simple and portable structure.
- Use synthetic example data.
- Avoid external services unless authorized.
- Do not introduce unnecessary dependencies.
- Make navigation and workflow states understandable.
- Clearly identify proposed behavior.
- Include form labels and visible validation feedback.
- Represent loading, success, and error states
  when relevant.
- Preserve existing VES terminology.
- Respect verified existing visual patterns.

For VES UI changes, inspect applicable:

- `docs/frontend-standards.md`
- `docs/frontend-examples.md`
- `Documentacion/USABILIDAD.md`
- `Documentacion/DEVELOPMENT.md`
- Existing shared UI components.
- Current design system and approved prototypes.

Prefer existing shared components conceptually,
including the standard Botonera when applicable.

Do not invent authorization options or
represent unverified controls as existing.

### 9.4 Lovable and external prototyping

An external prototype may be proposed when:

- Interaction complexity justifies it.
- Stakeholders need realistic navigation.
- Multiple UI states require demonstration.
- The user approves the use of the platform.

Before using an external platform:

- Obtain explicit authorization.
- Verify permitted information-sharing practices.
- Do not upload confidential institutional data
  without required organizational approval.
- Do not upload real credentials or certificates.
- Use synthetic data and sanitized requirements.
- Do not assume the platform can access local files.
- Do not claim a prototype was generated
  if the required integration is unavailable.

Treat external prototype output as
a design proposal requiring review.

### 9.5 Prototype validation

When a prototype is available, evaluate:

- Alignment with the business objective.
- Completeness of the main workflow.
- Alternative and error flows.
- Navigation clarity.
- Visibility of available actions.
- Field labels and validation messages.
- Consistency with existing UI patterns.
- Accessibility considerations.
- Unintended changes in scope.

Record feedback as:

- APPROVED
- CHANGES_REQUESTED
- NOT_REVIEWED
- BLOCKED

Do not treat the absence of feedback
as prototype approval.

### 9.6 Prototype versioning and traceability

When optional file creation is authorized,
use the following suggested structure:

`openspec/changes/<change-name>/analisis-funcional/`

Possible artifacts:

- `casos-de-uso.md`
- `decisiones-pendientes.md`
- `prototipos/<prototype-name>.html`

These are project-specific analysis artifacts,
not standard OpenSpec spec-driven artifacts.

Store only the artifacts that are
needed and explicitly authorized.

Record:

- Prototype identifier.
- Related use cases.
- Related acceptance criteria.
- Version or date.
- Validation status.
- Outstanding feedback.
- Relevant Azure Boards reference.

If the prototype changes business requirements,
the new requirements must be explicitly approved
before being promoted to OpenSpec.


## 10. Enhanced User Story Generation

### 10.1 Required output structure

Always produce a response containing:

- `## Original`
- `## Enhanced`

Under `## Enhanced`, include the
applicable sections described below.

Preserve the original meaning of the request.

Do not silently introduce new functionality.

### 10.2 Recommended historia.md structure

Use the following structure for the
primary enrichment artifact:

# Historia de usuario enriquecida

## Identificación

- Cambio OpenSpec:
- Proyecto Azure DevOps:
- Work Item ID:
- Tipo:
- Título:
- Estado actual:
- Fecha de análisis:

## Original

<Original user request or Azure Boards story>

## Enhanced

### Problema y objetivo de negocio

<Business need and expected value>

### Historia de usuario propuesta

Como <actor>
quiero <capacidad>
para <beneficio esperado>.

### Alcance funcional

<Approved or proposed functionality>

### Fuera de alcance

<Explicit exclusions and limitations>

### Actores y permisos funcionales

<Actors and verified or proposed permissions>

### Reglas de negocio

<Business rules with confirmation status>

### Datos y campos involucrados

<Fields, validations, and verified constraints>

### Criterios de aceptación

- AC-01: <Observable acceptance criterion>
- AC-02: <Observable acceptance criterion>

### Flujos principales y alternativos

<Summary of main and alternative workflows>

### Casos de uso propuestos

<Use case references and summaries>

### Evaluación de prototipo

- Necesidad:
- Tipo recomendado:
- Justificación:
- Estado de aprobación:
- Referencia, si existe:

### Requisitos no funcionales

<Applicable security, performance,
accessibility, and observability requirements>

### Definición de terminado

<Appropriate functional and delivery criteria>

### Análisis preliminar de impacto

<Verified or proposed UI, API, MAPI,
data contract, and dependency impacts>

### Dependencias y riesgos

<Relevant constraints and blockers>

### Decisiones pendientes

<Questions requiring confirmation>

### Proposed Azure DevOps work items

<Proposed work items, overlaps, and rationale>

### Relación con OpenSpec

<Information prepared for proposal,
specs, design, and tasks>

### Archivos consultados

<Actual files read and relevant evidence>

### Estado de validación funcional

<Functional validation status>

### Historial de decisiones

<Approved decisions and their provenance>

### Notas de trazabilidad

<Azure Boards IDs and related artifacts>

### 10.3 Original content protection

The `## Original` section must preserve:

- The original request.
- The original business intent.
- Existing acceptance criteria.
- Existing documented restrictions.

Do not silently rewrite the original
as though it were the user's exact wording.

When Azure Boards and direct user input differ,
identify both sources.

### 10.4 Enhanced content rules

The `## Enhanced` section must:

- Be clearer than the original.
- Preserve approved business scope.
- Add missing proposed acceptance criteria.
- Identify alternative and exception flows.
- Distinguish proposed requirements.
- Identify unresolved decisions.
- Use existing VES terminology.
- Avoid unverified technical details.
- Remain suitable for stakeholder review.

Do not describe proposed functionality
as already implemented.

### 10.5 Quality criteria

Evaluate the enriched story against:

- Clarity.
- Completeness.
- Consistency.
- Testability.
- Traceability.
- Feasibility.
- Business relevance.
- Appropriate scope.
- Dependency visibility.

Do not label a story fully ready
when critical decisions remain unresolved.

## 11. Functional Validation Gate

### 11.1 Purpose

Functional validation occurs after enrichment
and before the OpenSpec proposal is considered
ready to establish an approved scope.

This gate prevents ambiguous requirements
from being silently converted into
implementation commitments.

### 11.2 Review required decisions

Review:

- Business objective.
- Actors and roles.
- Functional scope.
- Explicit exclusions.
- Editable or required fields.
- Business validation rules.
- Authorization requirements.
- Main and alternative flows.
- Exceptions and error behavior.
- Data integrity.
- Acceptance criteria.
- Relevant use cases.
- Prototype feedback, when applicable.
- Important dependencies.
- Impacts on other approved stories.

### 11.3 Validation states

Classify the enriched story as:

DRAFT:
Initial enrichment prepared.

PENDING_FUNCTIONAL_REVIEW:
Ready for stakeholder examination.

CHANGES_REQUESTED:
Stakeholder requested corrections.

APPROVED_FOR_OPENSPEC:
Relevant functional scope and acceptance
criteria have been explicitly approved.

BLOCKED:
Critical unresolved decisions prevent
reliable formalization.

Use these labels as skill-level traceability
states unless the project explicitly defines
equivalent Azure Boards workflow states.

Do not assume that these are valid
Azure Boards `System.State` values.

### 11.4 Approval requirements

A story may be classified as
APPROVED_FOR_OPENSPEC only when:

- Authorized approval is available.
- Main functional scope is agreed.
- Important acceptance criteria are approved.
- Critical business ambiguities are resolved.
- Remaining technical dependencies are recorded.
- Proposed scope expansions are explicitly accepted.

Record the source of approval.

Do not infer approval from silence,
lack of objections, or an existing work item state.

### 11.5 Handling unresolved decisions

If the story cannot yet be approved:

- Preserve the draft.
- Record unresolved decisions.
- Indicate their consequences.
- Propose reasonable alternatives.
- Request relevant stakeholder input.
- Avoid generating unapproved requirements.

For an explicitly selected demonstration in an identified, authorized
non-production environment, apply the demonstration policy in
`openspec/config.yaml`. Present each unresolved decision and its impact.
If the user explicitly ignores that specific decision for the demonstration,
record the provisional assumption, decision and affected scenarios as
DEMO ONLY in the authorized story output, preserving existing approved
decisions and the original text. The user may then use that labeled output
for a demonstration handoff; do not classify the unresolved decision as
approved or the story as APPROVED_FOR_OPENSPEC on that basis. Unverified
contracts and omitted checks remain unverified. Board writes remain subject
to the demonstration policy and this skill's authorization boundaries.

Technical investigations may be proposed
for later OpenSpec planning when they do
not require inventing business behavior.

## 12. OpenSpec Handoff

### 12.1 Identify the OpenSpec change

When the enriched story relates to OpenSpec:

- Identify the change name.
- Use the supplied change name when available.
- Otherwise derive a provisional kebab-case name.
- Check existing change directories.
- Avoid duplicate changes.
- Preserve verified existing references.

### 12.2 Save historia.md

Store the complete enriched story in:

`openspec/changes/<change-name>/historia.md`

When the file exists:

- Read the existing contents.
- Preserve original source material.
- Preserve approved decisions.
- Reconcile the new analysis with the existing version.
- Avoid erasing historical context.
- Record significant revisions.

The creation or update of `historia.md`
is part of the authorized skill output.

### 12.3 Downstream artifact ownership

This skill MUST NOT generate or modify:

- `proposal.md`
- `specs/<capability>/spec.md`
- `design.md`
- `tasks.md`

These artifacts belong to the appropriate
OpenSpec spec-driven workflows.

For later stages, provide:

PROPOSAL INPUT:
Business motivation, approved scope,
affected capabilities, and exclusions.

SPECS INPUT:
Functional requirements, acceptance criteria,
business rules, use cases, and exception behavior.

DESIGN INPUT:
Verified technical constraints, affected
components, UI prototype references,
and unresolved architecture decisions.

TASKS INPUT:
Known dependencies, required verification,
documentation implications, and traceability needs.

Do not pre-generate implementation tasks
as if they were approved OpenSpec tasks.

### 12.4 Traceability

Preserve traceability between:

- Original request.
- Azure Boards Work Item ID.
- Enhanced historia.md.
- Acceptance criterion IDs.
- Use case IDs.
- Prototype references.
- OpenSpec change.
- Subsequent capability specifications.

Use only actual, verified Azure Boards IDs.

Do not invent links to artifacts
that have not been created.


## 13. Azure Boards Synchronization

### 13.1 Default behavior

Azure Boards is read-only by default.

Enrichment may recommend updates,
but recommendations are not authorization
to modify work items.

Do not modify Azure Boards unless the
current user request explicitly authorizes it.

### 13.2 Approved write-back

When the user explicitly authorizes
updating an existing work item:

1. Verify the exact Work Item ID.
2. Re-read the current work item.
3. Confirm the fields in scope.
4. Check for relevant changes since analysis.
5. Preserve original requirements and history.
6. Update only authorized fields.
7. Verify the write operation succeeded.
8. Re-read the updated item when possible.
9. Report the actual result.

Do not claim successful synchronization
until the tool confirms the write.

### 13.3 Preserving existing content

When updating descriptions:

- Preserve the original user story.
- Clearly distinguish original content
  from enhanced content.
- Avoid duplicating existing acceptance criteria.
- Preserve previously approved decisions.
- Use readable formatting supported
  by Azure DevOps.

When fields contain approved requirements,
do not replace them merely because an
alternative agent-generated version exists.

Use the approved enrichment as the basis
for authorized updates.

### 13.4 Allowed work item operations

Place acceptance criteria according to work item type:

- For a User Story, use `Microsoft.VSTS.Common.AcceptanceCriteria`.
- For every other type, including Epic, Feature, and Task, put acceptance or
  verification criteria in `System.Description`, not in the acceptance
  criteria field.

This field-placement rule does not itself authorize a work item update. Apply
the explicit-authorization and field-scope rules below.

Only when explicitly authorized,
the skill may update an identified work item's:

- Description.
- Acceptance criteria.
- Functional clarification.
- Direct enrichment traceability references.
- Other specifically approved fields.

Do not automatically change:

- Assigned To.
- Priority.
- Area Path.
- Iteration Path.
- State.
- Parent-child hierarchy.
- Existing related links.
- Work Item type.

Any such change requires specific authorization.

Do not create new Features, User Stories,
Tasks, or Bugs unless separately authorized.

### 13.5 OpenSpec synchronization

When an approved enriched story corresponds
to an existing OpenSpec change:

- Record the change name.
- Preserve the relevant Work Item ID.
- Update authorized traceability fields.
- Do not create fake URLs or IDs.
- Do not claim that proposal, specs, design,
  or tasks were synchronized unless verified.

If Azure DevOps is unavailable:

- Preserve the enrichment locally.
- Mark synchronization as BLOCKED.
- Explain the unavailable operation.
- Do not simulate a successful write.

## 14. Mandatory Execution Workflow

Execute the following workflow in order.

### Phase 1: Preparation

1. Apply the model selection policy.
2. Read `docs/base-standards.md`.
3. Identify the request type and intended scope.
4. Read applicable project standards.
5. Identify the relevant OpenSpec context.

### Phase 2: Azure Boards discovery

1. Use the available authorized MCP connection.
2. Search or fetch the requested work item.
3. Verify the correct item and project.
4. Retrieve relevant related work items.
5. Preserve the original request and context.

### Phase 3: Functional analysis

1. Analyze the business problem.
2. Review existing project functionality.
3. Identify actors and business rules.
4. Identify missing requirements.
5. Propose measurable acceptance criteria.
6. Analyze relevant constraints and dependencies.
7. Separate facts, proposals, and open decisions.

### Phase 4: Use cases and UX

1. Evaluate whether detailed use cases are needed.
2. Prepare use case descriptions when justified.
3. Evaluate whether prototyping would add value.
4. Recommend HTML or interactive prototyping
   according to the complexity of the workflow.
5. Do not create optional artifact files
   without explicit authorization.

### Phase 5: Enrichment

1. Prepare `## Original`.
2. Prepare `## Enhanced`.
3. Include relevant acceptance criteria.
4. Include proposed Azure Boards work items.
5. Include functional and technical dependencies.
6. Include decision and validation status.
7. Preserve source and evidence traceability.

### Phase 6: Documentary output

1. Determine the associated OpenSpec change.
2. Review any existing historia.md.
3. Create or update historia.md.
4. Preserve approved requirements and history.
5. Verify that the saved file exists.
6. Do not modify downstream OpenSpec artifacts.

### Phase 7: Optional Azure synchronization

1. Verify explicit write authorization.
2. Identify the exact work item.
3. Re-read the current item.
4. Update only authorized fields.
5. Verify the resulting work item.
6. Report failures, conflicts, or blockers.

### Phase 8: Final report

Report:

- Original request source.
- Azure Boards item identified, if any.
- Documents and code consulted.
- Main functional findings.
- Proposed enhanced story.
- Acceptance criteria.
- Proposed use cases.
- Prototyping recommendation.
- Outstanding decisions.
- Proposed Azure Boards work items.
- Files actually created or modified.
- Azure Boards changes actually executed.
- Validation status.
- Recommended next OpenSpec action.

## 15. Final Verification Checklist

Before reporting completion, verify:

### Source and scope

- [ ] The original request is preserved.
- [ ] The correct Azure Boards item was identified,
      or the search limitation was recorded.
- [ ] Existing approved requirements were preserved.
- [ ] Relevant project standards were consulted.
- [ ] The evidence classification is accurate.

### Functional enrichment

- [ ] The business objective is clear.
- [ ] Actors are identified.
- [ ] Functional scope and exclusions are explicit.
- [ ] Applicable business rules are documented.
- [ ] Acceptance criteria are observable.
- [ ] Alternative and exception flows are considered.
- [ ] Critical ambiguities are recorded.
- [ ] No unapproved requirement is presented as approved.

### Use cases and prototyping

- [ ] Use case needs were evaluated.
- [ ] Necessary use cases are traceable to criteria.
- [ ] Prototyping needs were evaluated.
- [ ] Prototype proposals are distinguished
      from approved requirements.
- [ ] Optional files were created only if authorized.
- [ ] External tools received no unauthorized data.

### OpenSpec traceability

- [ ] The correct change directory was identified.
- [ ] historia.md was created or updated when applicable.
- [ ] Existing approved decisions were preserved.
- [ ] No downstream OpenSpec artifact was modified.
- [ ] Azure Boards IDs are verified, not invented.
- [ ] The functional validation state is explicit.

### Execution integrity

- [ ] No application code was modified.
- [ ] No unauthorized database operation occurred.
- [ ] No unauthorized Azure Boards write occurred.
- [ ] No Git branch, commit, push, or PR was created.
- [ ] No unexecuted test was reported as passed.
- [ ] Missing tools or documents were reported.
- [ ] Only actual results are reported as completed.

## 16. Failure and Blocker Handling

If a mandatory investigation cannot be completed:

1. Identify the missing input, tool, or permission.
2. Explain which conclusions are affected.
3. Mark the relevant information as UNVERIFIED
   or BLOCKED.
4. Continue only with independent, authorized work.
5. Do not fabricate facts or tool results.
6. Preserve the original request and available evidence.

If a critical business decision remains unresolved,
the story may be saved as a draft but must not
be classified as APPROVED_FOR_OPENSPEC.

If optional prototype tools are unavailable,
recommend a feasible alternative without claiming
that the requested prototype has been created.

## 17. Completion Criteria

The enrich-us workflow is complete when:

- The original request has been preserved.
- The functional analysis has been documented.
- The proposed enhanced story is available.
- Relevant acceptance criteria are defined.
- Use case and prototyping needs are assessed.
- Critical unresolved decisions are identified.
- historia.md has been saved when applicable.
- Azure Boards synchronization status is reported.
- The readiness state for OpenSpec is explicit.

Completion of enrichment does not automatically
mean approval for implementation.

The next step is functional approval and,
when applicable, the OpenSpec proposal workflow.

Never initiate implementation as a consequence
of enrichment alone.