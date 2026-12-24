# Prompts

> Main prompts used while creating the project with an AI assistant.
>
> **This file only logs prompts that were really used.** The first version had draft prompts in sections 2 to 7 that were never run. Following the review, they were removed. Sections 2 to 6 of the readme were rewritten with the two prompts in [section 0](#0-prompts-of-this-revision), so each section below records what the assistant proposed and what changed in the project, not an invented prompt.

## Table of contents

0. [Prompts of this revision](#0-prompts-of-this-revision)
1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)
8. [AI across the development lifecycle](#8-ai-across-the-development-lifecycle)
9. [Prompting techniques](#9-prompting-techniques)

---

## 0. Prompts of this revision

**Prompt A: Redefine the product**
Used to generate the UI prototype, [stripe_webhook_studio.html](stripe_webhook_studio.html).

```
I want to create a tool that helps me test the webhook receiver of the stripe payment integration from different platforms, using Stripe CLI and being able to set the sandbox key of the platform in test, the subscribed events and being able to configure different test scenarios grouped in different categories like positive, negative, edgecases, reliability, security. for example test unsubscribed events, valid/invalid/missing signatures, duplicated events, resent failed events, out of order events, disputes, renewals, refunds, card payments, ach, google/android pay, refused, 3ds, expired sessions, successful payments, cancelling, past_due, exhausted retries, trials, comped, etc. I want to be able to control the test category, the scenario, the test data, use of stripe test clocks, and being able to have a way to copy or download a file with clear evidence of the results
```

**Impact.** The product changed focus: from checking what Stripe does to checking what each platform's receiver does.

**Prompt B: Improve delivery 1 with the feedback and the prototype**
Tool: Claude Code, Claude Opus 5.6. Attachments: the review PDF and the HTML prototype. Original in Spanish; prompt A was quoted inside it and is not repeated here.

```
Ayudame a mejorar mi entrega 1 de proyecto final que encontraras en el Readme.md y prompts de la carpeta AI4Devs-finalproject

Por lo cual te voy a adjuntar dos cosas que quiero que apliques en la mejora:

* el documento de feedback de mi primera entrega
* un html con una mejora de la idea de la herramienta que quiero hacer en donde especifique los features que quiero hacer con el siguiente prompt:

[prompt A]

Recuerda que hay un ejemplo de entrega final en la carpeta AI4Devs-finalproject-Example1-main, tomalo como ejemplo para esta primera entrega que consiste en:

Entrega 1 — Documentación técnica (0% código): Configuración inicial de tu Readme.md y Prompts.md. Incluye: ficha del proyecto, descripción general (objetivo y funcionalidades), arquitectura (diagrama y componentes), modelo de datos, especificación de la API, historias de usuario y tickets de trabajo (backend, frontend y base de datos), stack tecnológico y registro inicial de prompts.
```

**How the assistant worked.** It read the review, the prototype's code, the previous readme and the example project. It then checked the Stripe details against the official documentation and the CLI's own help before writing.

**Impact.** Rewritten readme, this log and a new [CLAUDE.md](CLAUDE.md).

---

### Delivery 2: working code

**Prompt C: Build delivery 2**
Tool: Claude Code, Claude Opus 5.6. Original in Spanish.

```
Ayudame generar mi entrega 2 de proyecto final que encontraras en la carpeta AI4Devs-finalproject. Estos son los requistos:

* Entrega 2 — Código funcional: Archivos actualizados + scaffolds de tu arquitectura conectados + el flujo principal parcialmente operativo: al menos una funcionalidad operativa de extremo a extremo (ya hace algo real, aunque el flujo aún no esté completo). La Entrega 2 incluye todo lo de la Entrega 1.
```

**How the assistant worked.** It read the readme, CLAUDE.md, this log and the prototype. It chose the fixture scenarios as the functionality to finish, because they cross the whole architecture without a Stripe key, and left the listener and the sandbox and clock sources as connected scaffolds. The case table of the checker was written before its code.

**How it was checked.** 128 unit and integration tests, 5 browser tests, a clean install on Node 24, and ten bugs introduced on purpose in a copy of the code: the tests caught all ten. A screenshot script also revealed a real defect, the evidence of one platform showing for a moment under another; it was fixed and has a test.

**Impact.** `backend`, `frontend`, `demo-receiver`, the CI workflow, and the status table in readme section 1.5.

---

### Delivery 3: final product

**Prompt D: Finish the project**
Tool: Claude Code, Claude Opus 5.6. Original in Spanish. The last two parts were pasted from the course.

```
por favor termina el proyecto final.

Entrega 3 — Entrega Final: Producto con 3 a 5 funcionalidades 100% operativas + suite de tests (unitarios, integración y E2E) + evidencia de funcionamiento (URL, video o acceso al repo con credenciales de prueba) + credenciales de prueba y pasos de verificación en el Readme.md

Requisitos de la Entrega Final
Tests (qué cuenta como "suite básica"):

Unitarios sobre la lógica clave de tus funcionalidades.
Integración sobre la conexión entre componentes (ej. API + base de datos).
Al menos un test E2E que recorra el flujo principal de principio a fin.

Qué cuenta como E2E según el tipo de proyecto:

* CLI: ejecutar el comando real con datos de ejemplo y verificar la salida.
* Sistemas de agentes / LLM: las respuestas del modelo no son deterministas. Testea de forma determinista los componentes alrededor (parseo, herramientas, orquestación) usando respuestas simuladas, y valida las salidas reales con criterios flexibles (estructura, campos obligatorios, reglas) en lugar de comparar texto exacto.

Entrega Final:

* Revisión técnica: código, tests y técnicas de prompting.
* Revisión funcional: comprobación de que el flujo definido funciona correctamente.

Por favor guiate con el ejemplo de entrega final en la carpeta AI4Devs-finalproject-Example1-main
```

**How the assistant worked.** The prompt says what is needed and not how. The assistant took the scope from the repository: the scaffolds that readme section 1.5 listed as pending, and the acceptance criteria of tickets T2, T3, T5, T7 and T8. It checked Stripe's behavior in the official documentation and in the source code of the CLI before writing each recipe.

**Decisions it took**
- **A simulated Stripe.** Reviewers may not have an account, and an automatic test cannot use a key. Screen and evidence say that it is simulated.
- **An event is linked by the active run, not when it arrives**, because it can arrive before the request that caused it returns.
- **Only the event types that the scenario declares are delivered.** A subscription creates many others.

**What it got wrong, and what corrected it**

| Mistake | Found by |
|---|---|
| Used `payment_method_types`, removed from this version of the API | The types of the SDK |
| Showed `"` as the reason when the CLI rejects a key | Running the real Stripe CLI with an invalid key |
| Ticking two events quickly lost the first one | A browser test |
| Clicking the scenario already chosen left the preflight on "Checking…" | Taking the screenshots for the readme |
| The readme promised a check of `livemode` that the code does not make | Comparing the readme with the code |
| One of the 12 bugs introduced on purpose broke the syntax, so it proved nothing | Reading the result instead of counting it |

**How it was checked.** 187 backend tests and 12 browser tests, the 24 scenarios from the UI in a clean copy, the verification steps of the readme followed one by one, and 12 bugs introduced on purpose: the tests caught all of them. **Not checked by the assistant:** a real sandbox. Project rule 7 leaves that to a person, and prompt E shows why it matters.

**Impact.** Listener supervisor, linking of events, recipes, test clocks, `stripe-simulator`, history filters, video and evidence, and the new sections 1.4, 1.5 and 2.6 of the readme.

**Prompt E: A failure in the real sandbox**
Tool: Claude Code, Claude Opus 5.6. Original in Spanish.

```
al probarlo me fallam las pruebas por este escenario: response_status	2xx	400	Failed, revisalo o quitalo, en estons momentos tengo mi sandbox vinculada
```

**How the assistant worked.** It read the stored runs before changing anything. Stripe, the CLI and the linking had worked: only the receiver rejected the signature. The platform had the secret of the Stripe CLI, and the demo receiver knew only its own. Removing the scenario would have hidden the problem, because `sec-valid` failed for the same reason.

**Impact.** The demo receiver accepts the secrets saved in the app and still rejects forged ones. When any receiver rejects a valid signature, the screen says to check the secret first. Two browser tests, seen failing before the fix.

---

## 1. Product overview

Prompts 1 to 3 belong to the first version. They are condensed from the original conversation.

**Prompt 1: Set up the assistant as a product coach first**
Model: Sonnet 5.5 medium effort in plan mode

```
As a PO specialist I want you to listen to an idea I have and help me develop it by asking me questions and giving me recommendations.
```

**Prompt 2: Describe the idea**
Model: Sonnet 5.5 medium effort in plan mode

```
I want to develop a product that could be useful for my manual testing work inside my company.  I work as a QA payments testing engineer for Stripe implementations and my idea is to create a small and simple playground to allow me perform card payments testing or recurring billing testing inside my own Stripe sandbox including test clocks, safety guards, offline tests.
```

**Prompt 3: Settle scope**
Model: Sonnet 5.5 medium effort in plan mode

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

**Revision (prompts A and B).** What the assistant proposed and how it changed the project:

- **Three results instead of two.** `failed` is reserved for the receiver; setup problems are `error`. This answers the optional challenge of the review.
- **Full catalog, in three milestones.** All the scenarios of prompt A stay, but the core works without the rest.
- **Corrections to the prototype**, after checking Stripe's documentation: the Google Pay test token it used is not documented, the generic decline token does not give `insufficient_funds`, and a renewal needs about one more hour on the clock before the invoice is paid.
- **A stated limit.** A 2xx to a duplicated event does not prove idempotency, so the report says so.

---

## 2. System architecture

**Prompt:** B.

**What the assistant proposed**
- Put the tool *between* the Stripe CLI and the receiver, instead of letting the CLI forward directly. Only then can it capture the full response and inject faults.
- Split each scenario into source, delivery plan and expectations.
- Let the app manage `stripe listen`, with a preflight and one error code per cause.
- Answer `202` and poll, instead of holding the request open while webhooks arrive.

**Impact.** New diagrams, a sequence diagram, the table "Reliability of the verdict" and the typed expectation contract. Node 20, already out of support, was replaced by Node 24 LTS.

---

## 3. Data model

**Prompt:** B.

**What the assistant proposed**
- Separate the *event* from its *deliveries*: a duplicate is one event delivered twice.
- Save in each run a snapshot of the scenario and the URL, so old evidence stays true.
- Keep keys out of the database.

**Impact.** From 5 to 8 tables. `webhook_events` became `stripe_events` and `deliveries`; `platforms` and `platform_events` are new.

---

## 4. API specification

**Prompt:** B.

**What the assistant proposed**
- Start from the screen: list each element of the prototype and give it an endpoint.
- Add the three missing queries named in the review: one run, history with filters, list of webhooks.

**Impact.** From 3 endpoints to 14 operations in OpenAPI, with a table that links screen, endpoint and tables.

---

## 5. User stories

**Prompt:** B.

**What the assistant proposed**
- Six stories around the receiver, with failure cases in the acceptance criteria: CLI not listening, backend stopped mid-run, receiver that accepts forged signatures.

**Impact.** Each story names its milestone and tickets.

---

## 6. Work tickets

**Prompt:** B.

**What the assistant proposed**
- A dedicated ticket for the webhook receiver (T3), the main gap in the review. It covers a case that is easy to miss: events that arrive before the tool knows the ID of the object, and disputes, which do not inherit metadata.
- The checker as an independent ticket (T4), with tests before code.

**Impact.** From 3 to 9 tickets, with dependencies, milestones and a traceability table.

---

## 7. Pull requests

**Prompt F: Check the delivery and open the pull request**
Tool: Claude Code, Claude Opus 5.6. Original in Spanish. The checklist was pasted from the course, and a video recorded by hand in a real sandbox was attached.

```
ayudame a hacer el checklist definitivo de mi entrega final y si todo esta bien, crea el pr

Checklist Definitivo
Antes de enviar el formulario, valida esto:

* El `Readme.md` está completo, actualizado e incluye credenciales de prueba y pasos de verificación.
* El `Prompts.md` documenta tu uso de IA de forma clara y representativa (herramientas, modelos, contexto, 3 a 5 prompts clave y criterio humano).
* El código incluye entre 3 y 5 funcionalidades must-have operativas y la suite de tests requerida (unitarios, integración, E2E). (Opción B: sección "Pruebas" en el Readme.)
* Tengo evidencia de funcionamiento lista (URL, video o acceso al repo con credenciales).
* Uso solo credenciales de prueba y no hay secretos en el repositorio.
* La rama tiene el formato correcto: `final-project-[TUS_INICIALES]`.

el archivo de evidencia que quiero usar adicionalmente lo adjunte
```

**How the assistant worked.** It checked each point against the repository instead of the readme: all the tests and the 24 scenarios in a clean copy, a search for secrets in the files and in the git history, and the video, one frame every half second.

**What it found.** The code passed. The documents were behind: they said that two scenarios had been run in a real sandbox, and the stored runs showed five that passed. The video also shows two scenarios in `ERROR`; the cause was an event without subscription, not a defect, and the readme now says so.

**Impact.** Sections 1.3, 1.5, 2.6 and 7 of the readme, the second video, and the branch `final-project-MM`.

---

## 8. AI across the development lifecycle

| Phase | Status | Use of AI |
|---|---|---|
| Analysis | Done | Product coach (prompts 1 to 3) and redefinition (prompt A) |
| Design | Done | Prototype (prompt A), and architecture, model, API, stories and tickets (prompt B) |
| Implementation | Done | Claude Code with [CLAUDE.md](CLAUDE.md), one session per delivery (prompts C to E) |
| Testing | Done, with one part pending | Case table of the checker written first ([checker.test.ts](backend/tests/checker.test.ts)). Bugs introduced on purpose to test the tests. Pending: the review of the cases by a person and 10 of the 15 Stripe scenarios in a real sandbox |
| Deployment | In progress | GitHub Actions workflow generated; it has not run yet |
| Maintenance | Planned | AI review of each pull request: bugs, leaked secrets, missing tests |

---

## 9. Prompting techniques

The product has no language model inside. These are the techniques used to build it, with the place where each one can be seen.

| Technique | How it was used | Where |
|---|---|---|
| Role and questions first | The assistant acted as a product coach and asked before proposing | Prompts 1 and 2 |
| Closed decisions in a list | Each open question got a one-line answer, so there was nothing to guess | Prompt 3 |
| Examples as a guide | The prototype for the behavior, a finished project for the format | Prompts B, C and D |
| Requirements as acceptance criteria | The text of the course was pasted as it was, and used as a checklist at the end | Prompts C and D |
| Permanent context in a file | Stack, structure and seven rules that no prompt has to repeat | [CLAUDE.md](CLAUDE.md) |
| Limits stated as rules | "When in doubt, `error`", "Do not guess Stripe behavior" | [CLAUDE.md](CLAUDE.md), rules 4 and 7 |
| Specification before code | The readme defined contract, model and tickets; the code came later | Readme, sections 2 to 6 |
| Typed contract | Expectations are a Zod schema: a scenario with a mistake does not load | [schema.ts](backend/src/checker/schema.ts) |
| Checks outside the assistant | Types, tests, the real CLI and bugs on purpose, instead of asking it if the work is right | Tables of prompt D |

**What I would change.** Prompts C and D ask for a whole delivery at once. It works because the readme already had the tickets, but it leaves one large change that is hard to review. One prompt and one pull request per ticket, as CLAUDE.md asks, would be better.
