# Prompts

> Main prompts used while creating the project with an AI coding assistant, across the development lifecycle. 
>
> **Note for this first delivery.** From section 2 onward the project is only designed, not built, so the prompts there are the ones used to draft the corresponding `readme.md` sections. They are marked *(draft prompt)* plus the assistant's key answers and the impact on the project, as each part is implemented.

## Table of contents

1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)

---

## 1. Product overview

**Prompt 1: Set up the assistant as a product coach first**

```
As a PO specialist I want you to listen to an idea I have and help me develop it by asking me questions and giving me recommendations.
```

**Prompt 2: Describe the idea**

```
I want to develop a product that could be useful for my manual testing work inside my company.  I work as a QA payments testing engineer for Stripe implementations and my idea is to create a small and simple playground to allow me perform card payments testing or recurring billing testing inside my own Stripe sandbox including test clocks, safety guards, offline tests.
```

**Prompt 3: Settle scope**

```
Focus: one-off card payments (not recurring billing yet).
QA scenario layer with saved scenarios and expected outcomes: yes, as the core feature.
Scenario families: successful payment, card declines, refunds and disputes (no 3D Secure yet).
Card input: server-side test payment-method tokens only, no Stripe.js.
Credentials: test key in .env plus Stripe CLI "stripe listen" for webhooks.
Pass/fail: declarative expectations per scenario.
Audience: any QA/dev testing Stripe, so generic and open source.
Stack: no preference, recommend one.
Project name: qa-payments-lab.
```

---

## 2. System architecture

### **2.1. Architecture diagram:**

**Prompt 1 *(draft prompt)*:**

```
Role: senior software architect. Context: a local tool where a React SPA calls a Node/Fastify API
that runs Stripe sandbox payment scenarios, stores results in SQLite, and receives webhooks
forwarded by the Stripe CLI. Draw a Mermaid architecture diagram. Name the architectural
pattern, justify why it fits a single-user local tool, and list the benefits and the trade-offs.
```

**Prompt 2 *(draft prompt)*:**

```
Review the diagram and the trade-offs you listed. What would break if the Stripe CLI listener is
not running, and what should the UI do in that case? Update the trade-offs section.
```

### **2.2. Main components:**

**Prompt 1 *(draft prompt)*:**

```
List the main components of qa-payments-lab with the technology for each and a one-line
responsibility: frontend, API, scenario runner, expectation checker, Stripe client wrapper,
webhook handler, persistence. Keep the expectation checker a pure function so it is easy to test.
```

### **2.3. High-level project structure:**

**Prompt 1 *(draft prompt)*:**

```
Propose the folder structure for an npm-workspaces monorepo with backend/ and frontend/. The
backend must be layered (routes, services, repositories) and separate the Stripe client from the
runner. Explain the purpose of each folder in one line.
```

### **2.4. Infrastructure and deployment:**

**Prompt 1 *(draft prompt)*:**

```
This tool only runs locally. Describe the infrastructure with a Mermaid diagram (browser, Vite
dev server, Fastify, SQLite file, Stripe CLI, Stripe sandbox), the setup steps, and what a CI
pipeline on GitHub Actions should run. Mention Docker Compose only as a future option.
```

### **2.5. Security:**

**Prompt 1 *(draft prompt)*:**

```
Act as an application security reviewer for a local tool that holds a Stripe secret key. List the
security practices it must implement: test-key-only guard, localhost binding and origin checks,
webhook signature verification on the raw body, secret redaction in stored traces, idempotency
keys, input validation. Give one concrete example for each.
```

**Prompt 2 *(draft prompt)*:**

```
Challenge your own list: what could still leak the secret key or let a web page on another origin
trigger a run? Add mitigations for anything you find.
```

### **2.6. Tests:**

**Prompt 1 *(draft prompt)*:**

```
Propose a test strategy for this project: unit tests (expectation checker, key guard, redaction,
signature verification), integration tests with a fake Stripe client and in-memory SQLite, and
Playwright end-to-end tests. Name 3 concrete test cases per level, including failure cases.
```

---

## 3. Data model

**Prompt 1 *(draft prompt)*:**

```
Design the SQLite data model for qa-payments-lab: scenarios (with JSON expectations), runs, run
checks, recorded API calls and webhook events. Produce a Mermaid erDiagram with primary keys,
foreign keys and constraints, then describe each entity with attribute names, types, NOT NULL,
UNIQUE, CHECK and ON DELETE rules.
```

**Prompt 2 *(draft prompt)*:**

```
Webhook redeliveries should be stored and flagged, not deduplicated away, and events not caused
by a run must still be kept. Adjust the webhook_events constraints and foreign key accordingly
and explain the reasoning.
```

---

## 4. API specification

**Prompt 1 *(draft prompt)*:**

```
Write an OpenAPI 3.0 spec for the three main endpoints: GET /api/scenarios, POST
/api/scenarios/{id}/runs and POST /webhooks/stripe. Include the error responses (404, 409, 503,
400) and reusable schemas. Add one request/response example for running a scenario that ends in
status "failed".
```

---

## 5. User stories

**Prompt 1 *(draft prompt)*:**

```
Role: product owner for a QA tool. Write the 3 most important user stories in the
"As a / I want / so that" format with Given/When/Then acceptance criteria, priority and estimate:
(1) run a scenario and see pass/fail, (2) verify expected webhooks arrived, (3) inspect raw
request/response evidence.
```

**Prompt 2 *(draft prompt)*:**

```
Review the stories against the INVEST criteria and point out any that are too big or vague. Split
or tighten them if needed.
```

---

## 6. Work tickets

**Prompt 1 *(draft prompt)*:**

```
Write three development tickets with enough detail to implement them start to finish: backend
(scenario runner and expectation checker), frontend (scenario list and run detail), and database
(schema, migrations, seeds). For each: description, ordered tasks, acceptance criteria,
dependencies, estimate and definition of done.
```

**Prompt 2 *(draft prompt)*:**

```
Check the backend ticket for hidden risks around Stripe: what happens on a declined card (the
SDK throws), on a redirect-based payment method, and on a missing webhook. Add those cases to the
tasks and acceptance criteria.
```

---

## 7. Pull requests

**Prompt 1 *(draft prompt)*:**

```
Given the three tickets, draft the pull request descriptions: title in Conventional Commits
style, branch, summary, list of changes, safety notes, how it was tested and a checklist.
```

**Prompt 2 *(draft prompt)*:**

```
Once the code exists, review the diff of this pull request for bugs, leaked secrets and missing
tests, then rewrite the description so it reflects what was actually changed and tested.
```
