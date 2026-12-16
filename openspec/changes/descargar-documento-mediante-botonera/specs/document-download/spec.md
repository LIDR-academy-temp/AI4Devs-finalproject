# Spec Delta

## Purpose

Permitir descargar de forma segura el archivo del documento seleccionado desde
la botonera cuando la opción esté disponible para el usuario, manteniendo el
contexto del listado.

## ADDED Requirements

### Requirement: Download offered by the security options

The system SHALL offer Descargar in the common botonera only when the user's
menu security options include that action.

#### Scenario: Descargar option is available
- **WHEN** the user's menu security options include Descargar and a document is selected
- **THEN** the botonera offers the action for that document

#### Scenario: Descargar option is absent
- **WHEN** the user's menu security options do not include Descargar
- **THEN** the botonera does not offer the action

### Requirement: Download selected document

The system SHALL download the file associated with the selected document when
the user invokes Descargar from the botonera and the file is available. The
menu security option determines whether the UI offers the action; the API does
not perform a separate permission check specific to Descargar. The API's
general authentication policy remains in effect.

#### Scenario: Successful download when the option is offered

- **WHEN** the user has selected a document, Descargar is offered in the
  botonera, and the associated file is available
- **THEN** the system downloads the file with its coherent name,
  extension, MIME type, and content

#### Scenario: Download without a selection

- **WHEN** the user invokes Descargar without a selected document
- **THEN** the system does not request a file and informs the user that a
  document must be selected

### Requirement: General authentication and server-side file validation

The API SHALL apply its configured general authentication policy and validate
the document identifier, file availability, and allowed type on the server.
It SHALL return the complete stored file without an application-level size
limit, including files larger than the approved upload maximum. It SHALL NOT
require a separate server-side check of the user's Descargar menu permission.

#### Scenario: Menu option absent but endpoint called directly
- **WHEN** a user whose menu options omit Descargar calls the endpoint directly
- **THEN** the endpoint does not deny the request solely because that option is
  absent; the API's general authentication policy and file validations still
  apply

#### Scenario: General authentication rejected
- **WHEN** a request fails the API's configured general authentication policy
- **THEN** the API rejects the request without returning file content

#### Scenario: Invalid or unavailable document

- **WHEN** the request contains an invalid identifier or references a missing
  document or unavailable file
- **THEN** the server returns a controlled client error and does not generate a
  false or empty download

#### Scenario: Unsupported file type
- **WHEN** the associated file has a type that is not allowed
- **THEN** the server rejects the response with a controlled error and does not
  deliver the file content

#### Scenario: Stored file larger than the upload maximum
- **WHEN** the associated file has an allowed type and exceeds 25 MiB
- **THEN** the server delivers the complete file when its type is allowed,
  even if its size exceeds the upload maximum

### Requirement: Safe file response

The system SHALL return a safe file response whose name, content type, and
security headers correspond to the requested document file without exposing
sensitive implementation details.

#### Scenario: Safe metadata and content

- **WHEN** a file is returned after the configured API authentication and file
  validations
- **THEN** the response uses a sanitized file name, an allowed MIME type, and
  the configured content protection headers

#### Scenario: Controlled server failure

- **WHEN** the file source or an internal dependency fails
- **THEN** the system reports a generic error without exposing credentials,
  tokens, binary content, or technical diagnostics

### Requirement: Preserve list context after download

The system SHALL preserve the document list filter, order, page, selection, and
scroll context when a download is requested or completed.

#### Scenario: Context remains unchanged

- **WHEN** an authorized user downloads a file from a selected row
- **THEN** the list remains on the same filter, order, page, selection, and
  scroll context

### Requirement: Functional download verification

The system SHALL provide evidence for PF-04 covering successful download,
missing menu option, unselected, missing-file, invalid-identifier, general
authentication behavior where verifiable, and source-error cases. A direct
request without the Descargar menu option is not expected to fail solely for
that reason.

#### Scenario: PF-04 evidence is recorded

- **WHEN** the download flow is tested with the PF-04 scenarios
- **THEN** each result is recorded as verified or explicitly blocked, and a
  local mock is not reported as institutional authorization evidence