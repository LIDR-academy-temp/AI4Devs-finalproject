# qa-payments-lab

> **Status: first delivery (design draft).** This document describes the product and its planned design. Sections are written ahead of the code; anything marked *(planned)* is not built yet and will be updated as the project is implemented.

## Table of contents

0. [Project card](#0-project-card)
1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)

---

## 0. Project card

### **0.1. Full name:**

Monika Meneses

### **0.2. Project name:**

qa-payments-lab

### **0.3. Short project description:**

qa-payments-lab is a local web playground for QA engineers and developers who test Stripe card payments. You pick a named scenario (successful payment, a specific card decline, a refund, a dispute), the app runs it against your own Stripe **sandbox**, and then checks the result against the expectations the scenario declares: final PaymentIntent status, decline code, and the webhook events that must arrive. Every run is stored with the raw API requests and responses and the webhooks received, so a failed check comes with the evidence for a bug report.

### **0.4. Project URL:**

Local tool, no hosted instance. It runs on `http://localhost:5173` (frontend) and `http://localhost:3001` (API) *(planned)*.

### 0.5. Repository URL:

`https://github.com/mmeneses-ml/AI4Devs-finalproject` *(public repository)*

---

## 1. Product overview

### **1.1. Objective:**

**Problem.** Testing Stripe card payments by hand is slow and hard to repeat. A tester has to remember which test card produces which decline, create the PaymentIntent, find the result in the Dashboard, wait for webhooks, and compare everything against what was expected. The result is rarely written down, so the same checks are redone from scratch after every change, and bug reports lack the exact request and response.

**Solution.** qa-payments-lab turns each of those manual checks into a **saved, repeatable scenario with declared expectations**. One click runs it, the app evaluates pass or fail, and it keeps the full evidence.

**Who it is for.** QA engineers and developers who test Stripe integrations in a sandbox.

**Value.**
- Repeatable payment checks instead of tribal knowledge about test cards.
- Pass/fail results against explicit expectations, not eyeballing the Dashboard.
- Evidence for bug reports: raw request, raw response and webhook payloads in one place.
- Safe by construction: it only accepts Stripe test keys and runs on your own machine.

### **1.2. Main features:**

MVP scope *(planned)*:

| # | Feature | Description |
|---|---|---|
| 1 | **Scenario library** | Seeded scenarios grouped by family: *success* (Visa, Mastercard, Amex), *declines* (generic, insufficient funds, expired card, incorrect CVC, lost card, stolen card), *refunds* (full, partial) and *disputes*. Each scenario has a test payment-method token, amount, currency and the action to perform. |
| 2 | **Declarative expectations** | Each scenario lists what must be true: final PaymentIntent status, decline code, amount refunded, and the webhook event types that must arrive (for example `payment_intent.payment_failed`). |
| 3 | **One-click run** | The backend creates and confirms a PaymentIntent in the sandbox with a stable idempotency key, performs the refund or triggers the dispute if the scenario asks for it, and waits for the expected webhooks (with a timeout). |
| 4 | **Pass/fail report** | A run is `passed`, `failed` or `error`, with one check line per expectation showing expected versus actual. |
| 5 | **API exchange inspector** | Every request the app sent to Stripe and every response, with secrets redacted, plus a *Copy cURL* button. |
| 6 | **Webhook inbox** | Webhooks forwarded by the Stripe CLI are signature-verified, stored, linked to their run, and redeliveries are flagged. |
| 7 | **Run history** | All runs are stored in SQLite and can be filtered by scenario and status. |
| 8 | **Safety guards** | Only `sk_test_` / `rk_test_` keys are accepted, the server binds to `127.0.0.1`, and a live-mode response stops the run. |

Out of the MVP, kept as roadmap: 3D Secure scenarios (needs a browser step with Stripe.js), recurring billing with Subscriptions and test clocks, a UI editor for custom scenarios, and CI-friendly CLI runs.

### **1.3. Design and user experience:**

Screenshots and a short video walkthrough will be added once the frontend exists *(planned)*. The intended flow is a single-page app with three views.

**View 1: Scenarios** (landing page). Pick a scenario and run it.

```text
+--------------------------------------------------------------+
| qa-payments-lab                       [ SANDBOX ONLY ]  acct_… |
+--------------------------------------------------------------+
| Family: [All v]   Search: [__________]                        |
|                                                               |
|  Success                                                      |
|   Visa succeeds                    $10.00 USD   [ Run ]  PASS |
|   Amex succeeds                    $10.00 USD   [ Run ]  --   |
|  Declines                                                     |
|   Insufficient funds               $10.00 USD   [ Run ]  FAIL |
|   Expired card                     $10.00 USD   [ Run ]  PASS |
|  Refunds                                                      |
|   Partial refund ($4.00 of $10.00) $10.00 USD   [ Run ]  PASS |
|  Disputes                                                     |
|   Dispute opened on charge         $10.00 USD   [ Run ]  --   |
+--------------------------------------------------------------+
```

**View 2: Run detail.** Result, checks and evidence for one run.

```text
+--------------------------------------------------------------+
| Run #42 · Insufficient funds                      [ FAILED ]  |
+--------------------------------------------------------------+
| Checks                                                        |
|  [ok]  payment_intent.status      expected requires_payment…  |
|  [ok]  error.decline_code         expected insufficient_funds |
|  [x ]  webhook payment_intent.payment_failed  not received    |
+--------------------------------------------------------------+
| API exchange   POST /v1/payment_intents   402   [ Copy cURL ] |
|  Request  { amount: 1000, payment_method: pm_card_… }         |
|  Response { error: { code: card_declined, … } }               |
+--------------------------------------------------------------+
```

**View 3: Webhooks.** Every delivery received, newest first, with signature status, duplicate flag, linked run and payload.

### **1.4. Installation instructions:**

*(planned: these are the target steps; they will be verified once the code exists)*

**Requirements:** Node.js 20+, npm, [Stripe CLI](https://docs.stripe.com/stripe-cli) and a Stripe account with a sandbox.

```bash
# 1. Clone and install
git clone https://github.com/mmeneses-ml/AI4Devs-finalproject.git
cd AI4Devs-finalproject
npm install            # installs backend and frontend workspaces

# 2. Configure credentials (test keys only)
cp .env.example .env
# Edit .env: STRIPE_SECRET_KEY=sk_test_...

# 3. Create the database, apply migrations and load the seed scenarios
npm run db:migrate
npm run db:seed

# 4. Forward sandbox webhooks to the app (terminal 1)
stripe login
stripe listen --forward-to localhost:3001/webhooks/stripe
# Copy the whsec_... it prints into .env as STRIPE_WEBHOOK_SECRET

# 5. Start the app (terminal 2)
npm run dev            # API on :3001, frontend on :5173
```

Open `http://localhost:5173`, pick a scenario and press **Run**.

---

## 2. System architecture

### **2.1. Architecture diagram:**

```mermaid
flowchart LR
    User([QA engineer]) --> SPA[React SPA<br/>Vite · TypeScript]
    SPA -- REST/JSON --> API[Fastify API<br/>Node · TypeScript]
    API --> Runner[Scenario runner<br/>+ expectation checker]
    Runner -- Stripe Node SDK --> Stripe[(Stripe sandbox API)]
    Stripe -- events --> CLI[Stripe CLI<br/>stripe listen]
    CLI -- POST /webhooks/stripe --> API
    API <--> DB[(SQLite)]
```

**Pattern.** A *modular monolith*: one backend process with clear internal modules (routes, scenario runner, expectation checker, webhooks, Stripe client, persistence) and a separate single-page frontend. The frontend never talks to Stripe; only the backend holds the secret key.

**Why this architecture.**
- It is a local developer tool, so one deployable backend and one SQLite file keep setup to a few commands.
- A thin Stripe client module isolates the only external dependency and makes it easy to replace with a mock in tests.
- The Stripe CLI is the webhook destination, so no public URL, tunnel or Dashboard endpoint is needed.

**Benefits.** Simple to install and run, easy to test, one place for all secrets, and low operational cost.

**Trade-offs.** It is single-user and local by design (no authentication, no multi-tenant support). SQLite does not scale to concurrent writers, which is acceptable here. Runs wait for webhooks, so a run takes a few seconds and depends on the Stripe CLI listener being active.

### **2.2. Main components:**

| Component | Technology | Responsibility |
|---|---|---|
| Frontend SPA | React 18, Vite, TypeScript | Scenario list, run trigger, run detail with checks, API exchange and webhook views. |
| API server | Node 20, Fastify, TypeScript | REST endpoints, input validation (JSON schema), local-origin enforcement. |
| Scenario runner | TypeScript module | Executes a scenario against Stripe step by step: create/confirm PaymentIntent, refund, trigger dispute. Records every API call. |
| Expectation checker | Pure TypeScript functions | Compares a run's actual outcome (PaymentIntent, error, received events) with the scenario's expectations and produces check results. |
| Stripe client | Official `stripe` Node SDK, wrapped | Single entry point to Stripe. Rejects non-test keys, sets idempotency keys, redacts secrets in recorded traces. |
| Webhook handler | Fastify route | Verifies `Stripe-Signature` against the raw body, stores each delivery, links it to a run through the PaymentIntent `metadata.run_id`, flags duplicates by event ID. |
| Persistence | SQLite via `better-sqlite3`, SQL migrations | Scenarios, runs, checks, API calls and webhook events. |
| Test tooling | Vitest, Playwright | Unit, integration and end-to-end tests. |

### **2.3. High-level project structure:**

```text
qa-payments-lab/
├── backend/
│   ├── src/
│   │   ├── routes/        # HTTP layer: scenarios, runs, webhooks
│   │   ├── runner/        # scenario execution + expectation checker
│   │   ├── stripe/        # Stripe client wrapper, key guard, redaction
│   │   ├── webhooks/      # signature verification, storage, run linking
│   │   └── db/            # connection, repositories
│   ├── migrations/        # versioned .sql files
│   ├── seeds/             # seed scenarios (JSON)
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── pages/         # Scenarios, RunDetail, Webhooks
│   │   ├── components/    # ScenarioRow, CheckList, ApiExchange…
│   │   └── api/           # typed API client
│   └── e2e/               # Playwright tests
├── .env.example
├── package.json           # npm workspaces
└── readme.md
```

The backend follows a layered structure (routes → services → repositories) so HTTP handling, business rules and storage can be tested separately. The frontend is organized by page with shared components.

### **2.4. Infrastructure and deployment:**

qa-payments-lab is designed to run **locally**; there is no production environment.

```mermaid
flowchart TB
    subgraph Laptop[Developer machine]
      Browser --> Vite[Vite dev server :5173]
      Vite --> Fastify[Fastify API :3001]
      Fastify --> SQLite[(qa-lab.sqlite)]
      StripeCLI[stripe listen] --> Fastify
    end
    Fastify -- HTTPS --> StripeAPI[(Stripe sandbox)]
    StripeAPI -- events --> StripeCLI
```

**Process.** Clone, `npm install`, set `.env`, run migrations and seeds, start `stripe listen` and `npm run dev` (see 1.4). A Docker Compose file for one-command start is on the roadmap. A GitHub Actions workflow *(planned)* will run lint, unit and integration tests on every pull request; end-to-end tests that call the real sandbox stay opt-in.

### **2.5. Security:**

- **Test keys only.** The Stripe client refuses any key that does not start with `sk_test_` or `rk_test_`, and the runner aborts if a response reports `livemode: true`.
- **Local only.** The API binds to `127.0.0.1` and rejects requests whose `Origin` is not the local frontend. The webhook route is authorized by the Stripe signature instead.
- **Webhook signature verification.** `stripe.webhooks.constructEvent` against the raw request body and `STRIPE_WEBHOOK_SECRET`; invalid deliveries are stored as rejected, never processed.
- **Secret handling.** Keys live only in `.env` (git-ignored). Stored API traces have the `Authorization` header removed and card or client-secret fields redacted.
- **Idempotency.** Every create call carries a stable idempotency key per run step, so a retried click cannot create duplicate payments.
- **Input validation.** All request bodies and params are validated with JSON schemas; SQL uses parameterized queries.
- **Dependencies.** Lockfile committed and `npm audit` run in CI *(planned)*.

### **2.6. Tests:**

*(planned)*

- **Unit (Vitest):** the expectation checker (each expectation type, passing and failing cases), key guard (accepts `sk_test_`, rejects `sk_live_`), secret redaction, webhook signature verification (valid, tampered, wrong secret), idempotency-key generation.
- **Integration (Vitest + mocked Stripe):** running a scenario end to end against a fake Stripe client, webhook delivery linking to a run, duplicate webhook flagging, API endpoints with an in-memory SQLite.
- **End to end (Playwright):** open the scenario list, run a scenario with a mocked API, see the pass/fail report and the Copy cURL button. One opt-in suite runs against the real sandbox.

---

## 3. Data model

### **3.1. Data model diagram:**

```mermaid
erDiagram
    SCENARIOS ||--o{ RUNS : "is executed as"
    RUNS ||--o{ RUN_CHECKS : "produces"
    RUNS ||--o{ API_CALLS : "records"
    RUNS |o--o{ WEBHOOK_EVENTS : "receives"

    SCENARIOS {
        TEXT id PK "slug, e.g. decline-insufficient-funds"
        TEXT name "NOT NULL"
        TEXT description
        TEXT family "NOT NULL: success|decline|refund|dispute"
        TEXT payment_method_token "NOT NULL: e.g. pm_card_visa"
        INTEGER amount "NOT NULL, minor units, > 0"
        TEXT currency "NOT NULL, 3 letters"
        TEXT action "NOT NULL: pay|pay_refund|pay_dispute"
        INTEGER refund_amount "nullable, minor units"
        TEXT expectations "NOT NULL, JSON"
        TEXT created_at "NOT NULL, ISO 8601"
    }
    RUNS {
        INTEGER id PK "autoincrement"
        TEXT scenario_id FK "NOT NULL"
        TEXT status "NOT NULL: running|passed|failed|error"
        TEXT payment_intent_id "nullable"
        TEXT error_message "nullable"
        TEXT started_at "NOT NULL"
        TEXT finished_at "nullable"
    }
    RUN_CHECKS {
        INTEGER id PK
        INTEGER run_id FK "NOT NULL"
        TEXT name "NOT NULL, e.g. payment_intent.status"
        TEXT expected "NOT NULL"
        TEXT actual "nullable"
        INTEGER passed "NOT NULL, 0 or 1"
    }
    API_CALLS {
        INTEGER id PK
        INTEGER run_id FK "NOT NULL"
        INTEGER seq "NOT NULL, order within run"
        TEXT method "NOT NULL"
        TEXT path "NOT NULL"
        TEXT idempotency_key "nullable"
        TEXT request_body "JSON, redacted"
        INTEGER response_status "NOT NULL"
        TEXT response_body "JSON, redacted"
        TEXT created_at "NOT NULL"
    }
    WEBHOOK_EVENTS {
        INTEGER id PK
        TEXT stripe_event_id "NOT NULL, indexed"
        TEXT type "NOT NULL"
        INTEGER run_id FK "nullable"
        INTEGER signature_valid "NOT NULL, 0 or 1"
        INTEGER is_duplicate "NOT NULL, 0 or 1"
        TEXT payload "NOT NULL, JSON"
        TEXT received_at "NOT NULL"
    }
```

### **3.2. Main entities:**

**`scenarios`**: a reusable, named test case. Seeded from `backend/seeds/`.
- `id` (TEXT, PK): human-readable slug.
- `name` (TEXT, NOT NULL), `description` (TEXT).
- `family` (TEXT, NOT NULL, CHECK in `success|decline|refund|dispute`): used to group and filter.
- `payment_method_token` (TEXT, NOT NULL): Stripe test payment method, for example `pm_card_visa` or `pm_card_chargeDeclinedInsufficientFunds`.
- `amount` (INTEGER, NOT NULL, CHECK > 0) and `currency` (TEXT, NOT NULL): amount in minor units.
- `action` (TEXT, NOT NULL, CHECK in `pay|pay_refund|pay_dispute`): what the runner does after the payment.
- `refund_amount` (INTEGER, nullable): required when `action = pay_refund` and the refund is partial.
- `expectations` (TEXT/JSON, NOT NULL): for example `{"status":"requires_payment_method","decline_code":"insufficient_funds","events":["payment_intent.payment_failed"]}`.
- Relationships: one scenario has many runs.

**`runs`**: one execution of a scenario.
- `id` (INTEGER, PK, autoincrement), `scenario_id` (FK → `scenarios.id`, NOT NULL, `ON DELETE RESTRICT`).
- `status` (TEXT, NOT NULL, CHECK in `running|passed|failed|error`): `error` means the run could not complete (for example a Stripe outage), which is different from `failed` (a check did not hold).
- `payment_intent_id` (TEXT, nullable), `error_message` (TEXT, nullable).
- `started_at` (NOT NULL), `finished_at` (nullable).
- Relationships: has many `run_checks`, `api_calls` and `webhook_events`.

**`run_checks`**: one evaluated expectation.
- `run_id` (FK → `runs.id`, NOT NULL, `ON DELETE CASCADE`), `name`, `expected` (NOT NULL), `actual` (nullable when nothing was observed), `passed` (NOT NULL).

**`api_calls`**: the recorded Stripe requests and responses (redacted).
- `run_id` (FK → `runs.id`, `ON DELETE CASCADE`), `seq`, `method`, `path`, `idempotency_key`, `request_body`, `response_status`, `response_body`, `created_at`.
- Constraint: `UNIQUE (run_id, seq)`.

**`webhook_events`**: every delivery received, accepted or rejected.
- `stripe_event_id` (NOT NULL, indexed, **not** unique, because redeliveries are stored and flagged with `is_duplicate`).
- `type` (NOT NULL), `run_id` (FK → `runs.id`, nullable, `ON DELETE SET NULL`: events not caused by a run are still kept), `signature_valid`, `is_duplicate`, `payload` (JSON), `received_at`.

---

## 4. API specification

Three main endpoints, in OpenAPI 3.0.

```yaml
openapi: 3.0.3
info:
  title: qa-payments-lab API
  version: 0.1.0
servers:
  - url: http://127.0.0.1:3001
paths:
  /api/scenarios:
    get:
      summary: List scenarios with their latest run result
      parameters:
        - in: query
          name: family
          schema: { type: string, enum: [success, decline, refund, dispute] }
      responses:
        '200':
          description: Scenarios
          content:
            application/json:
              schema:
                type: array
                items: { $ref: '#/components/schemas/Scenario' }
  /api/scenarios/{id}/runs:
    post:
      summary: Run a scenario against the Stripe sandbox and evaluate its expectations
      parameters:
        - in: path
          name: id
          required: true
          schema: { type: string }
      responses:
        '201':
          description: Run finished (status may be passed, failed or error)
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Run' }
        '404': { description: Unknown scenario }
        '409': { description: Another run of this scenario is still in progress }
        '503': { description: Stripe credentials missing or not a test key }
  /webhooks/stripe:
    post:
      summary: Receive webhook deliveries forwarded by the Stripe CLI
      description: Authorized by the Stripe-Signature header, not by origin.
      parameters:
        - in: header
          name: Stripe-Signature
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema: { type: object }
      responses:
        '200': { description: Stored (also returned for duplicates) }
        '400': { description: Invalid signature; delivery stored as rejected }
components:
  schemas:
    Scenario:
      type: object
      properties:
        id: { type: string, example: decline-insufficient-funds }
        name: { type: string }
        family: { type: string }
        amount: { type: integer, example: 1000 }
        currency: { type: string, example: usd }
        lastRun:
          nullable: true
          type: object
          properties:
            id: { type: integer }
            status: { type: string, enum: [running, passed, failed, error] }
    Run:
      type: object
      properties:
        id: { type: integer }
        scenarioId: { type: string }
        status: { type: string, enum: [running, passed, failed, error] }
        paymentIntentId: { type: string, nullable: true }
        checks:
          type: array
          items:
            type: object
            properties:
              name: { type: string }
              expected: { type: string }
              actual: { type: string, nullable: true }
              passed: { type: boolean }
        apiCalls:
          type: array
          items: { type: object }
```

**Example: run a scenario**

```http
POST /api/scenarios/decline-insufficient-funds/runs
```

```json
{
  "id": 42,
  "scenarioId": "decline-insufficient-funds",
  "status": "failed",
  "paymentIntentId": "pi_3Abc…",
  "checks": [
    { "name": "payment_intent.status", "expected": "requires_payment_method", "actual": "requires_payment_method", "passed": true },
    { "name": "error.decline_code", "expected": "insufficient_funds", "actual": "insufficient_funds", "passed": true },
    { "name": "webhook payment_intent.payment_failed", "expected": "received within 10s", "actual": null, "passed": false }
  ],
  "apiCalls": [
    { "seq": 1, "method": "POST", "path": "/v1/payment_intents", "responseStatus": 402 }
  ]
}
```

---

## 5. User stories

**User story 1: Run a scenario and see pass or fail**

> **As a** QA engineer testing Stripe card payments,
> **I want to** run a saved scenario with one click and see whether it passed,
> **so that** I do not have to create payments by hand and compare the result with the Dashboard.

Acceptance criteria:
- *Given* the seeded scenario "Insufficient funds", *when* I press Run, *then* a PaymentIntent is created in my sandbox with the scenario's test token, amount and currency.
- *Given* the run has finished, *then* I see the run status (`passed`, `failed` or `error`) and one check per expectation with expected versus actual values.
- *Given* the Stripe key is missing or is not a test key, *then* no request is sent and I see a clear message.
- *Given* the same scenario is already running, *then* a second run is rejected.

Priority: Must · Estimate: 5 points

**User story 2: Verify that the expected webhooks arrived**

> **As a** developer integrating Stripe webhooks,
> **I want** each scenario to declare the events it must produce and the app to check them,
> **so that** I notice when a handler would miss an event.

Acceptance criteria:
- *Given* a scenario that expects `payment_intent.payment_failed`, *when* the event arrives through `stripe listen`, *then* it is stored, signature-verified and linked to the run.
- *Given* the event does not arrive within the timeout, *then* the check fails with actual "not received".
- *Given* Stripe redelivers an event, *then* it is stored again and flagged as a duplicate, and does not count as a second event for the check.
- *Given* a delivery with an invalid signature, *then* it is stored as rejected and ignored.

Priority: Must · Estimate: 5 points

**User story 3: Inspect the raw evidence of a run**

> **As a** QA engineer writing a bug report,
> **I want to** see the exact request and response sent to Stripe and copy them as cURL,
> **so that** the report can be reproduced without rerunning the whole scenario.

Acceptance criteria:
- *Given* a finished run, *when* I open its detail, *then* I see every Stripe API call in order with method, path, status, request and response.
- *Given* the stored traces, *then* the secret key and client secrets never appear.
- *When* I press Copy cURL, *then* a cURL command with a placeholder for the key is copied.

Priority: Should · Estimate: 3 points

---

## 6. Work tickets

**Ticket 1 (Backend): Scenario runner and expectation checker**

- **Type / Priority / Estimate:** Feature · High · 8 points. **Depends on:** Ticket 3.
- **Description:** Implement the service behind `POST /api/scenarios/{id}/runs`. It loads a scenario, executes it against Stripe, records the evidence and evaluates the expectations.
- **Tasks:**
  1. Stripe client wrapper in `backend/src/stripe/`: reject keys that are not `sk_test_`/`rk_test_`, add idempotency keys, record each call into `api_calls` with redaction.
  2. Runner in `backend/src/runner/`: create a `runs` row (`running`); create and confirm a PaymentIntent with `payment_method`, `amount`, `currency`, `confirm: true`, `metadata.run_id` and `automatic_payment_methods` configured to avoid redirect payment methods; for card errors, read the PaymentIntent from the error object; for `pay_refund` create the refund; for `pay_dispute` wait for `charge.dispute.created`.
  3. Wait for the expected webhook events by polling `webhook_events` for the run, with a configurable timeout (default 10 s).
  4. Pure `evaluate(expectations, observed)` function in `backend/src/runner/checker.ts` returning check results; persist them into `run_checks`.
  5. Set the final status: `passed` if all checks pass, `failed` if any fails, `error` on infrastructure failures; always set `finished_at`.
  6. Route with JSON-schema validation, returning 404, 409 (already running) and 503 (no valid key).
- **Acceptance criteria:** all user story 1 criteria; the checker has unit tests for every expectation type; no secret appears in `api_calls`; a retried request with the same idempotency key does not create a second PaymentIntent.
- **Definition of done:** unit and integration tests passing with a mocked Stripe client, lint clean, API documented in section 4.

**Ticket 2 (Frontend): Scenario list and run detail screens**

- **Type / Priority / Estimate:** Feature · High · 5 points. **Depends on:** Ticket 1 (can start with a mocked API).
- **Description:** Build the two main views of the SPA.
- **Tasks:**
  1. Vite + React + TypeScript project in `frontend/`, typed API client in `frontend/src/api/`.
  2. `Scenarios` page: list grouped by family, family filter, **Run** button per row, latest status badge (`passed`, `failed`, `error`, none), global "Sandbox only" badge.
  3. `RunDetail` page: status header, `CheckList` (expected versus actual with pass/fail icons), `ApiExchange` (request/response blocks and **Copy cURL**).
  4. Loading, empty and error states, including the 503 "no valid test key" message. The Run button is disabled while that scenario is running.
  5. Accessibility basics: keyboard-operable buttons, status not conveyed by color alone, responsive layout down to tablet width.
- **Acceptance criteria:** user story 1 and 3 criteria on the UI; a Playwright test runs a scenario against a mocked API and asserts the visible pass/fail report and the cURL copy.
- **Definition of done:** components typed, no console errors, Playwright test passing, screenshots added to section 1.3.

**Ticket 3 (Database): Schema, migrations and seed scenarios**

- **Type / Priority / Estimate:** Task · High · 3 points. **Depends on:** none.
- **Description:** Create the SQLite schema from section 3 and seed the scenario library.
- **Tasks:**
  1. SQL migration `001_init.sql` creating `scenarios`, `runs`, `run_checks`, `api_calls` and `webhook_events` with the primary keys, foreign keys, `CHECK` constraints, `UNIQUE (run_id, seq)` and `ON DELETE` rules defined in 3.2; enable `PRAGMA foreign_keys = ON`.
  2. Indexes: `runs(scenario_id, started_at)`, `webhook_events(stripe_event_id)`, `webhook_events(run_id)`.
  3. A small migration runner (`npm run db:migrate`) that applies pending files in order and records them in a `schema_migrations` table.
  4. Seed file with at least 12 scenarios: 3 success (Visa, Mastercard, Amex), 6 declines (generic, insufficient funds, expired card, incorrect CVC, lost card, stolen card), 2 refunds (full, partial) and 1 dispute; each with expectations. `npm run db:seed` must be idempotent (upsert by `id`).
  5. Repository functions for scenarios and runs with parameterized queries.
- **Acceptance criteria:** migrating an empty database works and is repeatable; seeding twice leaves 12 rows; inserting a run with an unknown scenario fails on the foreign key; an invalid `family` or `amount <= 0` is rejected.
- **Definition of done:** tests against an in-memory database, schema matches the diagram in 3.1.

---

## 7. Pull requests

*(Drafts of the planned pull requests. They will be replaced with the real ones as the project is built.)*

**Pull Request 1: `feat(db): schema, migrations and seed scenarios`**

- **Branch:** `feature/db-schema-and-seeds` → `main`
- **Summary:** Adds the SQLite schema, a migration runner and the seeded scenario library.
- **Changes:** `backend/migrations/001_init.sql`, migration runner, seed JSON with 12 scenarios, scenario and run repositories, tests.
- **How it was tested:** unit tests on an in-memory database for constraints and idempotent seeding; manual `db:migrate` and `db:seed` twice on a clean checkout.
- **Checklist:** [x] migrations repeatable · [x] foreign keys enforced · [x] seed idempotent · [ ] docs updated in section 3

**Pull Request 2: `feat(runner): run scenarios and evaluate expectations`**

- **Branch:** `feature/scenario-runner` → `main`
- **Summary:** Implements the Stripe client wrapper, the runner, the expectation checker and `POST /api/scenarios/{id}/runs`.
- **Changes:** `backend/src/stripe/`, `backend/src/runner/`, `backend/src/routes/runs.ts`, tests with a fake Stripe client.
- **Safety notes:** non-test keys are rejected before any request; traces are redacted; idempotency keys on every create.
- **How it was tested:** unit tests for the checker and key guard; integration test running the "insufficient funds" scenario against the fake client; one manual run against a real sandbox.
- **Checklist:** [x] no secrets in stored traces · [x] 404/409/503 paths covered · [ ] section 4 matches the implementation

**Pull Request 3: `feat(web): scenario list and run detail screens`**

- **Branch:** `feature/frontend-runner` → `main`
- **Summary:** Adds the React SPA with the scenario list, run detail, checks and API exchange inspector.
- **Changes:** `frontend/src/pages/`, `frontend/src/components/`, typed API client, Playwright test, screenshots for the readme.
- **How it was tested:** Playwright test with a mocked API (run, see report, copy cURL); manual check in the browser at desktop and tablet widths.
- **Checklist:** [x] loading/empty/error states · [x] status not shown by color alone · [ ] screenshots added to section 1.3
