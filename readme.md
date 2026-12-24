# Stripe Webhook Studio

> **Status: final delivery.** Five features work from end to end, with all 24 scenarios. You can try everything on your machine in two commands, **without a Stripe account**: see [Quick start](#quick-start).
>
> **One thing is partly pending.** All 24 scenarios were tested against a simulated Stripe that ships with the repository. In a real Stripe sandbox, 5 of the 15 scenarios that use Stripe have passed so far: see [section 1.5](#15-status-of-the-final-delivery).

## Quick start

You need Node.js 24 or later. Nothing else: no account, no key, no Docker.

```bash
git clone https://github.com/mmeneses-ml/AI4Devs-finalproject.git
cd AI4Devs-finalproject
```

```bash
npm install
```

```bash
npm run demo
```

Open <http://localhost:5173> and follow the [verification steps](#verification-steps). If you prefer to look first, there is a [37-second video](docs/demo.mp4) against the simulated Stripe, a [one-minute video](docs/demo-sandbox.mp4) against a real sandbox, and an [exported evidence file](docs/evidence-sample.md).

## Table of contents

0. [Project card](#0-project-card)
1. [Product overview](#1-product-overview)
2. [System architecture](#2-system-architecture)
3. [Data model](#3-data-model)
4. [API specification](#4-api-specification)
5. [User stories](#5-user-stories)
6. [Work tickets](#6-work-tickets)
7. [Pull requests](#7-pull-requests)
8. [Review feedback traceability](#8-review-feedback-traceability)

Related files: [prompts.md](prompts.md) (prompt log), [CLAUDE.md](CLAUDE.md) (context for the AI coding assistant), [stripe_webhook_studio.html](stripe_webhook_studio.html) (navigable UI prototype).

---

## 0. Project card

### **0.1. Full name:**

Monika Meneses

### **0.2. Project name:**

Stripe Webhook Studio (formerly `qa-payments-lab`)

### **0.3. Short project description:**

Stripe Webhook Studio is a local tool for QA engineers and developers who need to prove that a platform handles Stripe webhooks correctly. You register a platform (receiver URL, sandbox key, subscribed events), pick a scenario from five categories (positive, negative, edge cases, reliability, security) and run it. The tool produces the event in your Stripe **sandbox** or builds a signed one, delivers it to the receiver, and checks the answer against the expectations the scenario declares. Every run leaves evidence you can copy or download as Markdown or JSON.

### **0.4. Project URL:**

Local tool by design: it handles Stripe keys, so there is no hosted instance. `npm run demo` starts it on `http://localhost:5173` (UI) and `http://127.0.0.1:3001` (API).

### 0.5. Repository URL:

<https://github.com/mmeneses-ml/AI4Devs-finalproject> (public, no credentials needed)

---

## 1. Product overview

### **1.1. Objective:**

**Problem.** A Stripe integration depends on its webhook receiver: it is what marks an order as paid, renews a subscription or reacts to a dispute. Testing it by hand is slow and leaves gaps:

- The easy cases (a payment succeeds) get tested. The ones that cause incidents (a duplicated event, a forged signature, events out of order, a renewal that fails 30 days later) rarely do, because they are hard to provoke.
- Each platform has its own URL, key, signing secret and subscribed events, so the setup is repeated every time.
- The proof ends up as loose screenshots and terminal output, which is weak evidence for a bug report or a release sign-off.

**Solution.** One workspace where each platform is a saved profile and each check is a repeatable scenario with declared expectations. The tester controls the category, the scenario, the test data and, for billing, the simulated date.

**Who it is for.** QA engineers and developers who test Stripe integrations on one or more platforms.

**Value.**
- **Coverage of the hard cases.** Signatures, duplicates, ordering and billing cycles are one click away.
- **A verdict you can trust.** `failed` means the receiver misbehaved. A problem in the test setup, such as the Stripe CLI not listening, is reported as `error` and never blamed on the platform.
- **Evidence ready to share.** Request headers, payload, response, latency and expected versus actual, in one file.
- **Safe by design.** It accepts test keys only, runs on your machine and never writes secrets into evidence.

### **1.2. Main features:**

The final delivery has **five features**, all operational:

| Feature | What you can do | Parts in the table below | Covered by |
|---|---|---|---|
| **A. Platforms and listener** | Save the profile of each platform and let the app run the Stripe CLI for it | 1, 2, 8 | `listener`, `api`, `main-flow` |
| **B. Scenarios on Stripe objects** | Run 15 scenarios that create payments, refunds, disputes and subscriptions, and move time forward with test clocks | 3, 4, 5 | `stripe`, `sandbox-scenarios`, `clock-scenarios`, `main-flow` |
| **C. Fault injection** | Run 9 scenarios with forged, expired or missing signatures, duplicates, delays and disorder | 3, 6, 11 | `units`, `runs`, `studio` |
| **D. A verdict you can trust** | Get `passed`, `failed` or `error`, with expected and actual side by side | 7, 8 | `checker`, `linking`, `sandbox-scenarios` |
| **E. Evidence and history** | Filter past runs, resend an event, export Markdown or JSON without secrets | 9, 10 | `api`, `runs`, `main-flow` |

In detail:

| # | Feature | Description |
|---|---|---|
| 1 | **Platform profiles** | Name, receiver URL, sandbox key, signing secret and subscribed events for each platform. Switching platform switches everything. |
| 2 | **Managed Stripe CLI listener** | The app starts and supervises `stripe listen` with the subscribed events of the active platform, reads its signing secret and shows its state and logs. It restarts the CLI if it dies. |
| 3 | **Scenario catalog** | 24 seeded scenarios in 5 categories. Run one, or all in a category. |
| 4 | **Test data control** | Editable JSON overrides per run (amount, currency, metadata) and payment method presets. |
| 5 | **Stripe test clocks** | Start date and days to advance for trials, renewals, `past_due` and exhausted retries. |
| 6 | **Fault injection** | Valid, invalid, missing and expired signatures; duplicated, delayed and reordered deliveries; unsubscribed events. |
| 7 | **Typed expectations and verdict** | Each run ends as `passed`, `failed` or `error`, with one line per expectation. |
| 8 | **Preflight check** | Before each run, only what the scenario needs: receiver reachable and, for real Stripe events, key valid, listener ready and events subscribed. |
| 9 | **Evidence** | Response, headers and payload of every delivery. Copy as Markdown, download `.md` or `.json`. |
| 10 | **History and resend** | Past runs filtered by platform, category, scenario and status. Any stored event can be resent. |
| 11 | **Demo receiver** | A small built-in receiver, seeded as three platforms, one per mode (healthy, always 500, accepts bad signatures) to learn the tool and to prove that it detects a broken receiver. |

#### Scenario catalog

*Source*: **Sandbox** = real Stripe objects, event forwarded by the Stripe CLI · **Clock** = the same, moved forward in time with a test clock · **Fixture** = event built from a stored sample and signed by the tool. *M* = milestone (see below).

| ID | Scenario | Source | Event delivered | Receiver must answer | M |
|---|---|---|---|---|---|
| **Positive** | | | | | |
| `pos-card` | Card payment succeeds | Sandbox, `pm_card_visa` | `payment_intent.succeeded` | 2xx | 1 |
| `pos-gpay` | Google Pay / Android Pay payment | Fixture ¹ | `charge.succeeded` with wallet `google_pay` | 2xx | 2 |
| `pos-ach` | ACH debit settles | Sandbox, `pm_usBankAccount_success` | `payment_intent.processing`, then `payment_intent.succeeded` | 2xx | 2 |
| `pos-trial` | Trial converts to paid | Clock, 14 days + 2 h ² | `customer.subscription.trial_will_end`, `invoice.paid` | 2xx | 3 |
| `pos-renewal` | Monthly renewal | Clock, 31 days + 2 h ² | `invoice.paid` | 2xx | 3 |
| `pos-comped` | Comped ($0) renewal, 100% coupon | Clock, 31 days + 2 h ² | `invoice.paid` with `amount_paid = 0` | 2xx | 3 |
| **Negative** | | | | | |
| `neg-refused` | Card refused, insufficient funds | Sandbox, `pm_card_visa_chargeDeclinedInsufficientFunds` | `payment_intent.payment_failed` | 2xx | 1 |
| `neg-3ds` | 3DS required and not completed | Sandbox, `pm_card_authenticationRequired`, off-session ³ | `payment_intent.payment_failed` with `authentication_required` | 2xx | 2 |
| `neg-expired` | Checkout session expired | Sandbox, session created and expired through the API | `checkout.session.expired` | 2xx | 2 |
| `neg-pastdue` | Renewal fails, subscription `past_due` | Clock, `pm_card_chargeCustomerFail` | `invoice.payment_failed`, `customer.subscription.updated` | 2xx | 3 |
| `neg-exhausted` | Payment retries exhausted | Clock, advanced until retries end | `customer.subscription.deleted` or `.updated` ⁴ | 2xx | 3 |
| **Edge cases** | | | | | |
| `edge-refund-partial` | Partial refund | Sandbox | `charge.refunded`, `amount_refunded` < `amount` | 2xx | 2 |
| `edge-refund-full` | Full refund | Sandbox | `charge.refunded`, `refunded = true` | 2xx | 2 |
| `edge-dispute` | Dispute opened | Sandbox, `pm_card_createDispute` | `charge.dispute.created` | 2xx | 2 |
| `edge-cancel-end` | Cancel at period end | Sandbox | `customer.subscription.updated`, `cancel_at_period_end = true` | 2xx | 2 |
| `edge-cancel-now` | Cancel immediately | Sandbox | `customer.subscription.deleted` | 2xx | 2 |
| **Reliability** | | | | | |
| `rel-duplicate` | Same event delivered twice | Fixture | `invoice.paid` × 2, same event ID | 2xx both times ⁵ | 1 |
| `rel-resent` | First delivery lost, then resent | Fixture | `payment_intent.succeeded`, delayed, new signature | 2xx | 1 |
| `rel-outoforder` | Events out of order | Fixture | `customer.subscription.deleted` before `.created` | 2xx both times ⁵ | 1 |
| **Security** | | | | | |
| `sec-valid` | Valid signature (control case) | Fixture | `payment_intent.succeeded` | 2xx | 1 |
| `sec-invalid` | Forged signature | Fixture | `payment_intent.succeeded` | 4xx | 1 |
| `sec-missing` | `Stripe-Signature` header missing | Fixture | `payment_intent.succeeded` | 4xx | 1 |
| `sec-expired` | Correct signature, timestamp 10 min old | Fixture | `payment_intent.succeeded` | 4xx | 1 |
| `sec-unsubscribed` | Event type the platform is not subscribed to | Fixture | `account.updated`, or another unsubscribed type | 2xx, ignored ⁵ | 1 |

1. Stripe's testing page lists no server-side test payment method for Google Pay, and producing a real one needs a browser with a wallet. The wallet appears on the charge, not on the PaymentIntent, so the scenario uses `charge.succeeded`.
2. A renewal invoice stays in draft for about one hour before Stripe finalizes and charges it. Advancing only to the renewal date never produces `invoice.paid`, so the runner advances two more hours: one for that wait and one of margin.
3. A challenge the customer fails or abandons needs a real browser. Confirming off-session produces a real authentication failure without one.
4. It depends on the account's billing settings: after the last retry Stripe cancels the subscription, marks it `unpaid` or leaves it `past_due`. The tester declares which one applies in the platform profile.
5. **Known limit.** A 2xx proves the receiver accepted the event, not that it processed it once or in the right order. The report states this next to the result, so nobody reads a pass as proof of idempotency. Checking the side effect is the first item in the roadmap.

#### Scope and order of work

The full catalog is in the final delivery. It was split so that each milestone was usable on its own and the scope could be cut from the bottom. Nothing had to be cut:

| Milestone | Content | Why in this order |
|---|---|---|
| **M1: core** | Platforms, listener, delivery engine, checker, evidence, and 10 scenarios (card, refused, reliability, security) | The full value in one flow. Eight of the ten scenarios need no Stripe object, so they are fast and deterministic. |
| **M2: more payments** | Google Pay, ACH, 3DS, expired session, refunds, disputes, cancellations. History filters. | Same engine, more recipes. |
| **M3: time travel** | Test clocks and the 5 billing scenarios | The slowest and least predictable part. Nothing else depends on it. |

**Out of scope, kept as roadmap:** checking the side effect in the platform (a read-only URL queried before and after the run), scenario editor in the UI, runs from CI, browser-based 3DS challenges, Stripe Connect events, thin events, multiple users.

### **1.3. Design and user experience:**

The navigable prototype is [stripe_webhook_studio.html](stripe_webhook_studio.html): download it and open it in a browser. Its data is simulated. The real UI:

**[Video of the main flow, 37 seconds](docs/demo.mp4)**: register a platform, pay with a card, renew a subscription with a test clock, check the signatures, catch a receiver with a bug and preview the evidence. Stripe is simulated.

**[Video against a real Stripe sandbox, 62 seconds](docs/demo-sandbox.mp4)**: the Stripe dashboard on the left and the tool on the right. The listener is restarted, one card payment succeeds and one is refused for insufficient funds. Both runs end as `PASSED`, and both payments appear in the dashboard. In the first list, *ACH debit settles* and *Trial converts to paid* show `ERROR` from an earlier run: the platform was not subscribed to an event they need (`EVENT_NOT_SUBSCRIBED`).

A healthy receiver passes the security category:

![Security category passed against the healthy demo receiver](docs/screenshot-healthy.png)

A receiver that accepts a forged signature fails, with expected and actual side by side:

![Forged signature scenario failed, expected 4xx and actual 200](docs/screenshot-forged-signature.png)

A month of billing in seconds, with a test clock:

![Monthly renewal passed, with the test clock panel](docs/screenshot-test-clock.png)

A refund, with the requests that were sent to Stripe:

![Full refund passed, with the Stripe API tab open](docs/screenshot-stripe-refund.png)

Layout of the design:

```text
+----------------------------------------------------------------------------------+
| Stripe Webhook Studio                                            [+ New Platform]|
+--------------------+----------------------------------+--------------------------+
| 1 PLATFORM         | 2 SCENARIO                       | 3 EVIDENCE               |
| [Core Billing   v] | Positive Negative Edge Rel. Sec. | [Copy MD][.MD][.JSON]    |
| Receiver URL       |                                  | Total 12  Pass 10        |
| Sandbox key  ****  | > Invalid signature     [Run]    | Fail 1    Error 1        |
| Signing secret     |   Missing signature     [Run]    |--------------------------|
| Subscribed events  |----------------------------------| FAIL 200 (expected 4xx)  |
|  [x] invoice.paid  | Test clock [ ]  +30 days         | Invalid signature  41 ms |
|  [ ] account.upd.. | Test data { "amount": 4900 }     |  Response|Headers|Payload|
| Listener: READY    | [Run Scenario] [Run All]         |  [Resend]                |
+--------------------+----------------------------------+--------------------------+
```

**Main journey**
1. Create a platform with its receiver URL and test key. The app starts the listener. The receiver can use its own signing secret or the one of the CLI, which `stripe listen --print-secret` prints: the app never shows it.
2. The preflight turns green. If it does not, it says which part is missing and how to fix it.
3. Pick a category and a scenario, adjust the test data or the clock, and press **Run**.
4. Follow the run in the evidence panel: status, expected versus actual, response, headers and payload.
5. Copy the Markdown into the bug report, or download the file.

**Where the design departs from the prototype**

| Prototype | Design | Reason |
|---|---|---|
| Verdict is PASS or FAIL | `passed`, `failed` or `error` | Separates a broken receiver from a broken test setup. |
| Exact status, 200 or 400 | Status class, 2xx or 4xx | Stripe accepts any 2xx as success, and a receiver may reject with 401 or 403. |
| Preset `pm_card_googlePay` | Fixture | It is not among Stripe's documented test payment methods. |
| Preset `pm_card_chargeDeclined` for insufficient funds | `pm_card_visa_chargeDeclinedInsufficientFunds` | The first is not a documented token, and a generic decline has another decline code. |
| "Simulated Receiver" selector in the header | Demo receiver, registered as one more platform | In the real tool the receiver is real. |
| Signing secret shown on screen | Hidden after saving | No secret leaves the backend. |
| "Clear Log" | Clears the view, keeps the history | Evidence is not deleted by accident. |

### **1.4. Installation instructions:**

**Requirements:** Node.js 24 or later and npm. Google Chrome, only for the browser tests. The [Stripe CLI](https://docs.stripe.com/stripe-cli) and a sandbox, only to test with the real Stripe.

There are two ways to run it. They keep separate data, so simulated evidence never mixes with real evidence.

| | `npm run demo` | `npm run dev` |
|---|---|---|
| Stripe | Simulated, on your machine | Your own sandbox |
| Data | `data/demo/` | `data/` |
| Scenarios you can run at once | All 24 | The 9 fixtures; the other 15 after adding a key |
| Screen and evidence | Say that Stripe is simulated | Nothing to say |

#### Test credentials

There is no login. The tool only listens on your machine.

| What | Value | Notes |
|---|---|---|
| Sandbox key for the demo | `sk_test_simulated` | Not a secret: only the simulator accepts it. The three demo platforms already have it. |
| Key that Stripe rejects | `sk_test_rejected` | To see how a bad key is explained. |
| Signing secret of the demo receiver | Any one you save in the app | The demo platforms already have a random one, created on your machine. |

#### Verification steps

Start `npm run demo` and open <http://localhost:5173>. A yellow bar says that Stripe is simulated.

| # | Do this | Expected result |
|---|---|---|
| 1 | Keep the platform **Demo: healthy**. In *Stripe CLI listener*, press **Start listener** | The state changes to **Ready**. *Logs* shows the line of the CLI with the secret as `whsec_***` |
| 2 | **Positive** → *Card payment succeeds* → **Run scenario** | `PASSED`. The tab *Stripe API* shows `POST /v1/payment_intents → 200` |
| 3 | *Monthly renewal* → **Run scenario** | `PASSED` in a few seconds, with two `invoice.paid`: the first payment and the renewal |
| 4 | **Security** → **Run all in category** | 5 passed. The receiver answers 4xx to the forged, expired and missing signatures |
| 5 | Change the platform to **Demo: accepts bad signatures** and repeat step 4 | 2 passed, **3 failed**: expected `4xx`, actual `200`. The tool caught the bug |
| 6 | Change to **Demo: always 500** and repeat step 4 | **5 failed** |
| 7 | Stay there, without starting its listener. **Positive** → *Card payment succeeds* → **Run scenario** | `ERROR`, `LISTENER_NOT_READY`. It is **not** `FAILED`: the setup is wrong, not the receiver |
| 8 | Back to **Demo: healthy**. In the evidence pane press **Preview**, then **.MD** | The same report on screen and in the file, without keys or secrets |

To check the other categories, press **Run all in category** in each one with **Demo: healthy**: the 24 scenarios pass. The same flow runs by itself with `npm run test:e2e`.

#### With your own sandbox

1. Install the Stripe CLI. You do not need `stripe login`: the app passes the key.
2. Create the data and start the app:

   ```bash
   npm run db:seed
   ```

   ```bash
   npm run dev
   ```

3. Press **New platform** and fill in the receiver URL, a test key (`sk_test_…` or `rk_test_…`) and the signing secret your receiver uses. The listener starts when you save.
4. Tick the events that your platform handles. If a scenario needs one more, the preflight names it.
5. Run the scenarios. Objects are created in your sandbox with `metadata.run_id`; test clocks are deleted at the end of each run.

The security and reliability categories work without a key, so you can test your own receiver with only its URL and its signing secret.

#### Tests

```bash
npm test
```

```bash
npm run test:e2e
```

`npm run test:unit` and `npm run test:integration` run each level alone; `npm run lint` and `npm run typecheck` complete the checks. None needs a key or the network. [Section 2.6](#26-tests) has the detail.

#### Variables

All optional: `PORT` (3001), `UI_PORT` (5173), `DEMO_PORT` (4200, set it before the first start), `SIMULATOR_PORT` (4242, only for the demo), `STUDIO_DATA_DIR` (`data/`) and `STUDIO_SIMULATED_STRIPE`, which `npm run demo` sets by itself.

#### Common problems

| You see | Reason and solution |
|---|---|
| `EADDRINUSE`, or the page does not open | Another program uses the port. Example: `PORT=3101 UI_PORT=5273 DEMO_PORT=4300 SIMULATOR_PORT=4342 npm run demo`. If you had already started the demo, delete `data/demo/` first: the platforms remember the port of the receiver |
| `LISTENER_NOT_READY` | Press **Start listener**. The listener does not start by itself when the app opens |
| `EVENT_NOT_SUBSCRIBED` | Tick the event that the preflight names |
| `response_status`, expected `2xx`, actual `400`, with a valid signature | Your receiver uses another signing secret. Copy the one it has into **Edit platform**, or choose there the one of the Stripe CLI. The demo receiver accepts any secret saved in the app |
| `better-sqlite3` does not install | Check `node --version`: it needs 24 or later |

### **1.5. Status of the final delivery:**

**What works end to end.** UI → API → queue → preflight → Stripe SDK → Stripe → CLI → ingest → link to the run → signature and delivery → receiver → checker → SQLite → evidence on screen, in Markdown and in JSON.

| Part | State |
|---|---|
| Database, migrations and seeds (T1) | Done. The 9 fixtures are handwritten from the API reference, not captured from a sandbox |
| Platforms, secrets, listener supervisor, preflight (T2) | Done |
| Ingest, linking of events, delivery engine, resend (T3) | Done |
| Checker (T4) | Done |
| Runner, history, evidence (T5) | Done. Used with the simulator and with a real sandbox |
| Three-pane UI (T6) | Done |
| Payment recipes, history filters, clock panel (T7) | Done against the simulator. In a real sandbox, `neg-expired` passed and the rest are pending |
| Test clock source (T8) | Done against the simulator. In a real sandbox, `pos-renewal` and `pos-comped` passed and the rest are pending |
| Demo receiver and CI (T9) | Demo receiver done. The workflow has not run on GitHub yet, and blocking a merge needs a branch rule that is not set |

**What was verified, and how**

| Verified | How |
|---|---|
| The 24 scenarios pass against a healthy receiver | From the UI, in a clean copy after `npm ci` |
| A broken receiver is detected | The two broken demo platforms fail as the steps above say |
| The path from a real sandbox works | `pos-card` and `neg-refused` with the real CLI: Stripe created the payment, the event came back and was linked to its run, and its fields were the expected ones. In the first runs the receiver answered 400, because it had another signing secret. After the fix both passed ([video](docs/demo-sandbox.mp4)), and so did `neg-expired`, `pos-comped` and `pos-renewal` |
| The app understands an error of the real Stripe CLI | Version 1.57.0 with an invalid key: the state is `failed` and the reason is shown |
| Tests detect errors | 12 bugs introduced on purpose in copies of the code: the tests caught the 12 |

**What was not verified: the other 10 Stripe scenarios in a real sandbox.** `pos-ach` and `pos-trial` were started, but the preflight stopped them with `EVENT_NOT_SUBSCRIBED` before they reached Stripe; the other 8 have not been started. Requests and events of the simulator follow Stripe's documentation, but a simulator written for this project cannot prove how Stripe behaves. These are the points to look at first:
- `neg-3ds`: the documentation does not state the exact event and code for an off-session payment with `pm_card_authenticationRequired`.
- `pos-ach`: whether the mandate data that the tool sends is enough.
- Restricted keys (`rk_test_`): which permissions `stripe listen` needs.

If one of them differs, the run ends as `error`, never as `failed`.

**Open decision: `client_secret` in the local database.** A PaymentIntent event carries a `client_secret`. Resending an event needs its exact text, because the signature is computed over it, so the database keeps it whole. The file is git-ignored and only its owner can read it (`0600`), and the value is removed from every API response, log and export. The alternative is to store it redacted and give up resending real events.

---

## 2. System architecture

### **2.1. Architecture diagram:**

```mermaid
flowchart LR
    QA([QA engineer]) --> SPA[React SPA]
    SPA -- "REST/JSON" --> API[Fastify API]
    subgraph Backend[Backend: modular monolith]
      API --> Runner[Scenario runner]
      Runner --> Sources[Event sources<br/>sandbox, clock, fixture]
      Ingest[Ingest endpoint] --> Engine[Delivery engine<br/>sign, duplicate, reorder, delay]
      Sources -- "fixture events" --> Engine
      Engine --> Checker[Expectation checker<br/>pure function]
      Checker --> Evidence[Evidence exporter]
      Sup[Listener supervisor]
    end
    Sources -- "Stripe Node SDK" --> Stripe[(Stripe sandbox)]
    Stripe -- events --> CLI[Stripe CLI<br/>stripe listen]
    Sup -- "starts and watches" --> CLI
    CLI -- "POST /ingest/stripe/{platformId}" --> Ingest
    Engine -- "POST + Stripe-Signature" --> Receiver[Platform webhook receiver<br/>system under test]
    Receiver -- "status, body, latency" --> Engine
    Backend <--> DB[(SQLite)]
```

In `npm run demo` and in the tests, [stripe-simulator](stripe-simulator) takes the place of the two Stripe boxes: a small HTTP server with the part of the API that the scenarios use, and a program that behaves like `stripe listen`. The rest is the same code: same SDK, same signatures, same ingest.

**The key decision: the tool sits between the Stripe CLI and the receiver.** `stripe listen` could forward straight to the platform, but then nobody would capture the full response and no fault could be injected. By forwarding to the tool, every event, real or fixture, goes out through the same delivery engine. That gives one place to sign, duplicate, reorder, measure and record.

**A run, step by step**

```mermaid
sequenceDiagram
    autonumber
    actor QA
    participant UI
    participant API
    participant Stripe
    participant CLI as Stripe CLI
    participant R as Receiver
    QA->>UI: Run "Card refused"
    UI->>API: POST /api/runs
    API->>API: Preflight: key, listener, receiver, events
    API-->>UI: 202 Accepted, run queued
    API->>Stripe: Create and confirm PaymentIntent, metadata.run_id
    Stripe-->>CLI: payment_intent.payment_failed
    CLI->>API: POST /ingest/stripe/{platformId}
    API->>API: Verify signature, store event, link to run
    API->>R: Deliver, signed with the platform secret
    R-->>API: 200 in 38 ms
    API->>API: Evaluate expectations, store checks
    loop every second until the run ends
      UI->>API: GET /api/runs/{id}
      API-->>UI: status, checks, deliveries
    end
```

**Pattern.** Modular monolith with layers (routes → services → repositories). The runner combines three independent parts: *where the event comes from* (source), *how it is delivered* (delivery plan) and *what must hold* (expectations). A new scenario is a new combination in a JSON file, not new code.

**Why this architecture**
- It is a local, single-user tool: one process and one SQLite file keep the setup to a few commands.
- Stripe, the CLI and the receiver sit behind small adapters, so tests can replace them.
- The checker is a pure function: the part that decides the verdict is the easiest to test.

**Trade-offs**
- Single user, no authentication. Acceptable because it only listens on `127.0.0.1`.
- Sandbox and clock scenarios depend on Stripe and the network, so they are slower than fixtures.
- Fixtures can age when Stripe changes an event. Each one records the API version it was written for.
- Re-signing means the receiver sees the tool's signature, not the CLI's. Both use the same algorithm. The secret is the one the receiver has, which can be the one of the CLI.

**Reliability of the verdict**

| Situation | How it is detected | Result |
|---|---|---|
| Receiver answers something else, or exceeds the time limit | Checker | `failed` |
| Key missing or not a test key | Preflight | `error`, `INVALID_KEY` |
| Listener not running or not ready | Preflight, and state watched during the run | `error`, `LISTENER_NOT_READY` |
| Receiver down, connection refused | Preflight, and at delivery | `error`, `RECEIVER_UNREACHABLE` |
| Needed event not in the subscribed list | Preflight | `error`, `EVENT_NOT_SUBSCRIBED` |
| Event never arrived | On timeout, ask Stripe's Events API: if the event exists, the CLI did not forward it; if not, the scenario did not provoke it | `error`, `EVENT_NOT_FORWARDED` or `EVENT_NOT_CREATED` |
| Stripe object is not in the expected state | Checker, on setup expectations | `error`, `SETUP_MISMATCH` |
| Backend stopped in the middle of a run | On startup, `queued` and `running` runs are closed | `error`, `INTERRUPTED` |

**Waiting for events.** `POST /api/runs` answers `202` at once and the UI polls the run, so no HTTP request stays open. Each scenario declares its own `timeoutMs`: 5 s for fixtures, 30 s for payments, 90 s for ACH and disputes, 180 s for clocks. These are starting values, to be tuned with real measurements.

### **2.2. Main components:**

| Component | Technology | Responsibility |
|---|---|---|
| Web UI | React 19, Vite, TypeScript, Tailwind CSS | Three-pane workspace: platform, scenario, evidence. |
| API | Node 24 LTS, Fastify 5, TypeScript | REST endpoints, validation, origin check. |
| Scenario runner | TypeScript | One run at a time per platform. Applies overrides, calls the source, waits, evaluates, closes the run. |
| Event sources | `stripe` Node SDK, JSON fixtures | `sandbox` creates objects in Stripe, `clock` also creates and advances a test clock, `fixture` builds the event from a sample. The first two wait for their events and link them to the run. |
| Listener supervisor | Node `child_process`, Stripe CLI | Starts, restarts and stops `stripe listen`; tracks `stopped`, `starting`, `ready` and `failed`. |
| Ingest endpoint | Fastify route, raw body | Verifies the CLI signature, stores the event and answers quickly. The active run then looks for its own events. |
| Delivery engine | Node `fetch`, `crypto` | Signs, applies the delivery plan, posts to the receiver, records request, response and latency. |
| Expectation checker | Pure TypeScript, Zod 4 | `evaluate(expectations, observation)` returns checks and verdict. No I/O, no clock, no database. |
| Evidence exporter | TypeScript | Renders runs as Markdown or JSON, with secrets redacted. |
| Persistence | SQLite, `better-sqlite3`, SQL migrations | Platforms, scenarios, runs, events, deliveries, checks and API calls. |
| Simulated Stripe | Node `http`, about five files | Replaces Stripe and its CLI in the demo and in the tests: payments, refunds, disputes, subscriptions, test clocks and signed events. |
| Demo receiver | Fastify, about one file | Modes `healthy`, `broken_500`, `lax_signature`. Target for end-to-end tests. |
| Quality | Vitest, Playwright, ESLint, GitHub Actions | Tests, lint and CI. |
| AI assistant | Claude Code with [CLAUDE.md](CLAUDE.md) | Implementation, tests first, and pull request review. |

**Expectation contract.** Expectations are the core of the product, so they are a typed schema and not free JSON. The type decides the verdict: *receiver* expectations can fail a run, *setup* expectations can only turn it into an error.

```ts
const StatusMatch = z.union([
  z.enum(['2xx', '3xx', '4xx', '5xx']),
  z.number().int().min(100).max(599),
]);

export const Expectation = z.discriminatedUnion('type', [
  // Receiver expectations: not met -> run "failed"
  z.object({
    type: z.literal('response_status'),
    delivery: z.union([z.literal('all'), z.number().int().positive()]).default('all'),
    anyOf: z.array(StatusMatch).min(1),            // ['2xx'] or [400, 401]
  }),
  z.object({ type: z.literal('response_time'), maxMs: z.number().int().positive() }),

  // Setup expectations: not met -> run "error"
  z.object({ type: z.literal('event_received'), eventType: z.string(), count: z.number().int().positive().default(1) }),
  z.object({
    type: z.literal('event_field'),                // payment status, decline code, refunded amount...
    eventType: z.string(),
    path: z.string(),                              // 'last_payment_error.decline_code'
    equals: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  }),
]);
```

Example, scenario `neg-refused`:

```json
{
  "id": "neg-refused",
  "category": "negative",
  "name": "Card refused, insufficient funds",
  "milestone": 1,
  "source": { "type": "sandbox", "recipe": "payment", "data": { "amount": 4900, "currency": "usd", "payment_method": "pm_card_visa_chargeDeclinedInsufficientFunds" } },
  "delivery": { "signature": "valid", "copies": 1, "order": "as_received", "delayMs": 0 },
  "timeoutMs": 30000,
  "expectations": [
    { "type": "event_received", "eventType": "payment_intent.payment_failed" },
    { "type": "event_field", "eventType": "payment_intent.payment_failed", "path": "last_payment_error.decline_code", "equals": "insufficient_funds" },
    { "type": "response_status", "anyOf": ["2xx"] },
    { "type": "response_time", "maxMs": 5000 }
  ],
  "limitation": null
}
```

### **2.3. High-level project structure:**

```text
AI4Devs-finalproject/
├── backend/
│   ├── src/
│   │   ├── domain/        # scenario definition, errors and URL rules shared by the rest
│   │   ├── routes/        # HTTP layer: platforms, scenarios, runs, events, evidence, ingest
│   │   ├── runner/        # run lifecycle, queue, preflight, startup recovery
│   │   ├── sources/       # sandbox, clock and fixture event sources
│   │   ├── delivery/      # signing, delivery plan, HTTP client
│   │   ├── checker/       # Zod schemas and pure evaluate()
│   │   ├── stripe/        # SDK wrapper, recipes, key guard, CLI listener supervisor
│   │   ├── evidence/      # Markdown and JSON export, redaction
│   │   └── db/            # connection and repositories
│   ├── migrations/        # versioned .sql files
│   ├── seeds/             # scenarios/*.json and fixtures/*.json
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── panes/         # Platform, Scenario, Evidence
│   │   ├── components/    # shared UI
│   │   └── api/           # typed client
│   └── e2e/               # Playwright
├── demo-receiver/         # receiver with healthy and broken modes
├── stripe-simulator/      # simulated Stripe API and CLI, for the demo and the tests
├── scripts/               # demo.ts, starts everything against the simulator
├── docs/                  # video, screenshots and a sample of the evidence
├── .github/workflows/     # CI
├── data/                  # SQLite file and secrets, git-ignored
├── CLAUDE.md
├── prompts.md
└── readme.md
```

### **2.4. Infrastructure and deployment:**

The tool runs **locally**; there is no production environment.

```mermaid
flowchart TB
    subgraph Laptop[Developer machine]
      Browser --> Vite[Vite :5173]
      Vite --> API[Fastify 127.0.0.1:3001]
      API --> DB[(data/studio.sqlite)]
      API -- spawns --> CLI[stripe listen]
      CLI --> API
      API --> Demo[Demo receiver :4200]
      API --> Local[Platform on localhost]
    end
    API -- HTTPS --> Stripe[(Stripe sandbox)]
    Stripe -- events --> CLI
    API -. "HTTPS, only if allowed in the profile" .-> Staging[Platform in staging]
```

For each platform the supervisor runs the equivalent of:

```bash
STRIPE_API_KEY=sk_test_... stripe listen --events payment_intent.succeeded,invoice.paid --forward-to http://127.0.0.1:3001/ingest/stripe/1
```

The key travels as an environment variable, not as an argument, so it does not show in the process list. `--events` is mandatory: current CLI versions reject `--forward-to` without an event selection.

**With the simulator**, `STUDIO_SIMULATED_STRIPE` points the SDK and the CLI to `http://127.0.0.1:4242`. Any other host is rejected at startup, because the key is sent there.

**CI** ([ci.yml](.github/workflows/ci.yml), ticket T9). GitHub Actions on every pull request: lint, type check, unit and integration tests, `npm audit`, and Playwright against the demo receiver and the simulated Stripe. OpenAPI validation is pending, and the workflow has not run on GitHub yet. None of it needs a Stripe key. Tests against the real sandbox are run by hand.

### **2.5. Security:**

- **Test keys only.** Keys must start with `sk_test_` or `rk_test_`; anything else is rejected before any request. A test key cannot reach live data.
- **Secrets apart from data.** Keys and signing secrets live in `data/secrets.json` (git-ignored, permissions `0600`), not in the database. The API returns only the last four characters. They are stored unencrypted, which is a deliberate limit of a local tool.
- **Local only.** The API listens on `127.0.0.1` and rejects requests with a foreign `Origin` or `Host`, so another web page cannot launch runs.
- **Controlled targets.** Receivers on `localhost` are allowed. Any other host requires HTTPS and an explicit "this is a non-production environment" confirmation in the profile.
- **Signatures.** Events from the CLI are verified over the raw body before being accepted; invalid ones are stored as rejected and never delivered.
- **Redaction.** `Authorization`, `client_secret`, keys and `whsec_` values are removed from logs, headers and requests to Stripe before saving, and again before exporting. One exception, the exact text of an event, is explained in [section 1.5](#15-status-of-the-final-delivery).
- **Idempotency.** Every object created in Stripe uses an idempotency key derived from run, creation time and step, so a retry of the SDK never creates two.
- **Input validation.** Zod on every body and parameter, parameterized SQL, and no shell: the CLI is started with an argument list.

### **2.6. Tests:**

**187 backend tests and 12 browser tests.** They need no key and no network.

| Level | Command | Tests | What it covers |
|---|---|---|---|
| Unit (Vitest) | `npm run test:unit` | 89 | Pure logic: [checker](backend/tests/checker.test.ts), [signing, key guard, redaction, URL rules](backend/tests/units.test.ts), [linking of events and clock steps](backend/tests/linking.test.ts) |
| Integration (Vitest) | `npm run test:integration` | 98 | API with SQLite, a real HTTP receiver, the official SDK against the simulated Stripe, and a real child process as CLI |
| End to end (Playwright) | `npm run test:e2e` | 12 | The whole product in a browser. [main-flow.spec.ts](frontend/e2e/main-flow.spec.ts) goes from creating a platform to the downloaded evidence |
| Real sandbox | By hand | 5 of 15 scenarios | One run of each `sandbox` and `clock` scenario. Passed: `pos-card`, `neg-refused`, `neg-expired`, `pos-comped` and `pos-renewal` |

Some cases worth reading:

- A decline code mismatch gives `error`, not `failed`; `sk_live_` is rejected; a signature 10 minutes old fails Stripe's official verifier.
- [listener.test.ts](backend/tests/listener.test.ts): the CLI is killed and starts again by itself, a rejected key is not retried, and the key never appears in the arguments of the process.
- [sandbox-scenarios.test.ts](backend/tests/sandbox-scenarios.test.ts): Stripe has the event but the CLI did not bring it → `EVENT_NOT_FORWARDED`; Stripe never created it → `EVENT_NOT_CREATED`; the CLI dies in the middle → `LISTENER_NOT_READY`.
- No key, signing secret or client secret in API, API calls, logs or evidence.
- `lax_signature` **must fail**. The broken modes of the demo receiver show that the tool detects failures and does not just turn green.

**How the tests were tested.** Twelve bugs were introduced on purpose, one at a time, in copies of the code. The tests caught all of them.

**Role of AI in testing.** The assistant proposed the cases and wrote the tests. The product itself has no language model, so the same input gives the same verdict. [prompts.md](prompts.md) tells how it was directed and checked.

---

## 3. Data model

### **3.1. Data model diagram:**

```mermaid
erDiagram
    PLATFORMS ||--o{ PLATFORM_EVENTS : "subscribes to"
    PLATFORMS ||--o{ RUNS : "is tested by"
    PLATFORMS ||--o{ STRIPE_EVENTS : "receives"
    SCENARIOS ||--o{ RUNS : "is executed as"
    RUNS |o--o{ STRIPE_EVENTS : "produces"
    RUNS |o--o{ DELIVERIES : "groups"
    RUNS ||--o{ RUN_CHECKS : "is judged by"
    RUNS ||--o{ API_CALLS : "records"
    STRIPE_EVENTS ||--o{ DELIVERIES : "is sent as"

    PLATFORMS {
        INTEGER id PK
        TEXT name UK "NOT NULL"
        TEXT receiver_url "NOT NULL"
        INTEGER allow_remote "NOT NULL, 0 or 1, default 0"
        TEXT secret_source "NOT NULL: cli|manual"
        TEXT key_last4 "nullable"
        TEXT dunning_outcome "NOT NULL: canceled|unpaid|past_due"
        TEXT created_at "NOT NULL, ISO 8601"
        TEXT archived_at "nullable"
    }
    PLATFORM_EVENTS {
        INTEGER platform_id PK, FK
        TEXT event_type PK "e.g. invoice.paid"
    }
    SCENARIOS {
        TEXT id PK "slug, e.g. sec-invalid"
        TEXT category "NOT NULL: positive|negative|edge|reliability|security"
        TEXT name "NOT NULL"
        TEXT source_type "NOT NULL: sandbox|clock|fixture"
        TEXT definition "NOT NULL, JSON validated with Zod"
        INTEGER milestone "NOT NULL: 1|2|3"
    }
    RUNS {
        INTEGER id PK
        TEXT batch_id "nullable, groups Run All"
        INTEGER platform_id FK "NOT NULL"
        TEXT scenario_id FK "NOT NULL"
        TEXT status "NOT NULL: queued|running|passed|failed|error"
        TEXT error_code "nullable"
        TEXT error_message "nullable"
        TEXT definition_snapshot "NOT NULL, JSON with overrides applied"
        TEXT receiver_url "NOT NULL, copied at launch"
        TEXT test_clock_id "nullable"
        TEXT created_at "NOT NULL"
        TEXT finished_at "nullable"
    }
    STRIPE_EVENTS {
        INTEGER id PK
        INTEGER platform_id FK "NOT NULL"
        INTEGER run_id FK "nullable"
        TEXT stripe_event_id "NOT NULL"
        TEXT type "NOT NULL"
        TEXT origin "NOT NULL: cli|fixture"
        INTEGER signature_valid "NOT NULL, 0 or 1"
        INTEGER times_received "NOT NULL, default 1"
        TEXT raw_body "NOT NULL, exact bytes received"
        TEXT received_at "NOT NULL"
    }
    DELIVERIES {
        INTEGER id PK
        INTEGER event_id FK "NOT NULL"
        INTEGER run_id FK "nullable"
        INTEGER seq "NOT NULL, order sent within the run"
        INTEGER attempt "NOT NULL, over 1 means duplicate"
        TEXT signature_mode "NOT NULL: valid|invalid|missing|expired"
        TEXT request_headers "NOT NULL, JSON, redacted"
        INTEGER response_status "nullable"
        TEXT response_headers "nullable, JSON"
        TEXT response_body "nullable, first 64 KB"
        INTEGER latency_ms "nullable"
        TEXT network_error "nullable: timeout|refused|dns|tls"
        TEXT sent_at "NOT NULL"
    }
    RUN_CHECKS {
        INTEGER id PK
        INTEGER run_id FK "NOT NULL"
        TEXT scope "NOT NULL: receiver|setup"
        TEXT name "NOT NULL"
        TEXT expected "NOT NULL"
        TEXT actual "nullable"
        INTEGER passed "NOT NULL, 0 or 1"
    }
    API_CALLS {
        INTEGER id PK
        INTEGER run_id FK "NOT NULL"
        INTEGER seq "NOT NULL"
        TEXT method "NOT NULL"
        TEXT path "NOT NULL"
        TEXT idempotency_key "nullable"
        TEXT request_body "JSON, redacted"
        INTEGER response_status "nullable"
        TEXT response_body "JSON, redacted"
        TEXT created_at "NOT NULL"
    }
```

### **3.2. Main entities:**

**`platforms`**: a system under test. `name` is `UNIQUE`. Secrets are not here: they are in `data/secrets.json`, indexed by platform ID. `secret_source` says whether the signing secret comes from the CLI or was typed in, as happens with a staging endpoint registered in Stripe. Platforms are archived, not deleted, because their runs are evidence.

**`platform_events`**: subscribed event types. Composite primary key (`platform_id`, `event_type`), `ON DELETE CASCADE`. It feeds the `--events` flag of the listener and the preflight.

**`scenarios`**: the catalog, loaded from `backend/seeds/`. `definition` holds source, delivery plan, expectations, timeout and limitation, validated against the [expectation contract](#22-main-components) when seeding and when reading. `CHECK` on `category`, `source_type` and `milestone`.

**`runs`**: one execution of a scenario against a platform.
- `platform_id` and `scenario_id` are `NOT NULL`, `ON DELETE RESTRICT`.
- `definition_snapshot` and `receiver_url` are copied when launched, so old evidence stays true even if the scenario or the platform changes.
- `error_code` is mandatory when `status = 'error'` and null otherwise (`CHECK`).
- Partial unique index on `platform_id` where `status = 'running'`: one active run per platform, the rest wait in `queued`.

**`stripe_events`**: each distinct event, real or fixture.
- `UNIQUE (platform_id, stripe_event_id)` for events with a valid signature. If the CLI forwards the same event again, `times_received` goes up and no second row is created.
- `run_id` is nullable, `ON DELETE SET NULL`: sandbox activity that no run caused is kept as unassigned and never counts for a verdict.
- `raw_body` keeps the exact text, because the signature is computed over it. It can contain a `client_secret` ([section 1.5](#15-status-of-the-final-delivery)).

**`deliveries`**: each HTTP attempt against a receiver. This is the main evidence.
- `event_id` is `NOT NULL`, `ON DELETE CASCADE`; `run_id` is nullable (manual resends).
- `UNIQUE (run_id, seq)`. An event with more than one delivery is a duplicate, shown as "attempt 2".
- Either `response_status` or `network_error` has a value, never both (`CHECK`).

**`run_checks`**: one evaluated expectation. `scope` tells whether a miss means `failed` (receiver) or `error` (setup). `ON DELETE CASCADE`.

**`api_calls`**: requests to Stripe made by a run, redacted. `UNIQUE (run_id, seq)`, `ON DELETE CASCADE`. Empty for fixture scenarios.

**Indexes:** `runs(platform_id, created_at)`, `runs(scenario_id, status)`, `runs(batch_id)`, `stripe_events(run_id)`, `deliveries(event_id)`.

---

## 4. API specification

Every element of the screen has its endpoint. The three marked ★ are the core of the product.

| Screen element | Endpoint | Tables |
|---|---|---|
| Platform selector, New Platform, URL, key and event editing | `GET` `POST /api/platforms`, `PATCH /api/platforms/{id}` | `platforms`, `platform_events` |
| Listener state, logs and restart button | `GET` `POST /api/platforms/{id}/listener` | none, in memory |
| Preflight | `GET /api/platforms/{id}/preflight` | `platforms`, `platform_events` |
| Category tabs and scenario list | `GET /api/scenarios` | `scenarios`, `runs` |
| Run Scenario, Run All in Category | ★ `POST /api/runs` | `runs` |
| Evidence card | ★ `GET /api/runs/{id}` | `runs`, `run_checks`, `deliveries`, `api_calls` |
| Evidence list, history, filters, counters | `GET /api/runs` | `runs` |
| Webhooks received | `GET /api/events` | `stripe_events`, `deliveries` |
| Resend button | `POST /api/events/{id}/deliveries` | `deliveries` |
| Copy MD, Preview, .MD, .JSON | `GET /api/evidence` | `runs` and children |
| *(Stripe CLI, no screen)* | ★ `POST /ingest/stripe/{platformId}` | `stripe_events` |

```yaml
openapi: 3.0.3
info:
  title: Stripe Webhook Studio API
  version: 1.0.0
  description: Local API. All errors use the Error schema. A foreign Origin or Host gets 403.
servers:
  - url: http://127.0.0.1:3001
security: []   # no authentication: local only, Origin and Host checked (section 2.5)
tags:
  - name: platforms
  - name: scenarios
  - name: runs
  - name: events
paths:
  /api/platforms:
    get:
      tags: [platforms]
      operationId: listPlatforms
      summary: List active platforms
      responses:
        '200':
          description: Platforms, secrets masked
          content:
            application/json:
              schema: { type: array, items: { $ref: '#/components/schemas/Platform' } }
    post:
      tags: [platforms]
      operationId: createPlatform
      summary: Create a platform
      description: With a key and at least one event, the listener starts.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              allOf:
                - $ref: '#/components/schemas/PlatformInput'
                - type: object
                  required: [name, receiverUrl]
      responses:
        '201':
          description: Created
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Platform' }
        '409': { $ref: '#/components/responses/Conflict' }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/platforms/{id}:
    parameters:
      - $ref: '#/components/parameters/Id'
    patch:
      tags: [platforms]
      operationId: updatePlatform
      summary: Update or archive a platform
      description: A new key starts the listener. New events restart it if it was running. Rejected while a run is active.
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/PlatformInput' }
      responses:
        '200':
          description: Updated
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Platform' }
        '404': { $ref: '#/components/responses/NotFound' }
        '409': { $ref: '#/components/responses/Conflict' }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/platforms/{id}/listener:
    parameters:
      - $ref: '#/components/parameters/Id'
    get:
      tags: [platforms]
      operationId: getListener
      summary: State and last log lines of the Stripe CLI listener
      responses:
        '200':
          description: Listener
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Listener' }
        '404': { $ref: '#/components/responses/NotFound' }
    post:
      tags: [platforms]
      operationId: controlListener
      summary: Start, restart or stop the listener
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [action]
              properties:
                action: { type: string, enum: [start, restart, stop] }
      responses:
        '202':
          description: Accepted, poll the state with GET
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Listener' }
        '404': { $ref: '#/components/responses/NotFound' }
        '409': { $ref: '#/components/responses/Conflict' }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/platforms/{id}/preflight:
    parameters:
      - $ref: '#/components/parameters/Id'
    get:
      tags: [platforms]
      operationId: getPreflight
      summary: Check key, listener, receiver and subscribed events
      parameters:
        - { in: query, name: scenarioId, schema: { type: string }, description: Adds the checks this scenario needs }
      responses:
        '200':
          description: Result of each check
          content:
            application/json:
              schema:
                type: object
                required: [ready, checks]
                properties:
                  ready: { type: boolean }
                  checks:
                    type: array
                    items:
                      type: object
                      required: [name, ok]
                      properties:
                        name: { type: string, enum: [key, listener, receiver, events] }
                        ok: { type: boolean }
                        errorCode: { $ref: '#/components/schemas/RunErrorCode' }
                        hint: { type: string, example: Start the listener from the platform panel }
        '404': { $ref: '#/components/responses/NotFound' }
  /api/scenarios:
    get:
      tags: [scenarios]
      operationId: listScenarios
      summary: List the catalog with the last result for a platform
      parameters:
        - { in: query, name: category, schema: { $ref: '#/components/schemas/Category' } }
        - { in: query, name: platformId, schema: { type: integer } }
      responses:
        '200':
          description: Scenarios
          content:
            application/json:
              schema: { type: array, items: { $ref: '#/components/schemas/Scenario' } }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/runs:
    post:
      tags: [runs]
      operationId: createRuns
      summary: Queue one scenario or a whole category
      description: >-
        Answers at once. A failed preflight does not reject the request: the run
        is stored with status error and its code, so it stays in the history.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [platformId]
              properties:
                platformId: { type: integer }
                scenarioId: { type: string, description: 'Send scenarioId or category, not both' }
                category: { $ref: '#/components/schemas/Category' }
                overrides:
                  type: object
                  description: Only with scenarioId
                  properties:
                    data: { type: object, additionalProperties: true }
                    clock:
                      type: object
                      properties:
                        startDate: { type: string, format: date }
                        advanceDays: { type: integer, minimum: 1, maximum: 365 }
      responses:
        '202':
          description: Runs queued
          content:
            application/json:
              schema:
                type: object
                required: [batchId, runs]
                properties:
                  batchId: { type: string, nullable: true }
                  runs: { type: array, items: { $ref: '#/components/schemas/RunSummary' } }
        '404': { $ref: '#/components/responses/NotFound' }
        '422': { $ref: '#/components/responses/Invalid' }
    get:
      tags: [runs]
      operationId: listRuns
      summary: Run history, newest first
      parameters:
        - { in: query, name: platformId, schema: { type: integer } }
        - { in: query, name: scenarioId, schema: { type: string } }
        - { in: query, name: category, schema: { $ref: '#/components/schemas/Category' } }
        - { in: query, name: status, schema: { $ref: '#/components/schemas/RunStatus' } }
        - { in: query, name: batchId, schema: { type: string } }
        - { in: query, name: from, schema: { type: string, format: date-time } }
        - $ref: '#/components/parameters/Cursor'
        - $ref: '#/components/parameters/Limit'
      responses:
        '200':
          description: One page of runs and the counters for the same filters
          content:
            application/json:
              schema:
                type: object
                required: [items, nextCursor, stats]
                properties:
                  items: { type: array, items: { $ref: '#/components/schemas/RunSummary' } }
                  nextCursor: { type: string, nullable: true }
                  stats:
                    type: object
                    properties:
                      total: { type: integer }
                      passed: { type: integer }
                      failed: { type: integer }
                      error: { type: integer }
                      avgLatencyMs: { type: integer, nullable: true }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/runs/{id}:
    parameters:
      - $ref: '#/components/parameters/Id'
    get:
      tags: [runs]
      operationId: getRun
      summary: One run with checks, deliveries and Stripe API calls
      responses:
        '200':
          description: Run
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Run' }
        '404': { $ref: '#/components/responses/NotFound' }
  /api/events:
    get:
      tags: [events]
      operationId: listEvents
      summary: Webhooks received or generated, newest first
      parameters:
        - { in: query, name: platformId, schema: { type: integer } }
        - { in: query, name: runId, schema: { type: integer } }
        - { in: query, name: type, schema: { type: string } }
        - { in: query, name: unassigned, schema: { type: boolean }, description: Only events that no run caused }
        - $ref: '#/components/parameters/Cursor'
        - $ref: '#/components/parameters/Limit'
      responses:
        '200':
          description: One page of events
          content:
            application/json:
              schema:
                type: object
                required: [items, nextCursor]
                properties:
                  items: { type: array, items: { $ref: '#/components/schemas/Event' } }
                  nextCursor: { type: string, nullable: true }
        '422': { $ref: '#/components/responses/Invalid' }
  /api/events/{id}/deliveries:
    parameters:
      - $ref: '#/components/parameters/Id'
    post:
      tags: [events]
      operationId: resendEvent
      summary: Resend a stored event with the same event ID and a new signature
      description: Does not change the verdict of the original run.
      responses:
        '201':
          description: Delivery made, whatever the receiver answered
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Delivery' }
        '404': { $ref: '#/components/responses/NotFound' }
        '409': { $ref: '#/components/responses/Conflict' }
  /api/evidence:
    get:
      tags: [runs]
      operationId: exportEvidence
      summary: Export finished runs as a report, secrets redacted
      parameters:
        - { in: query, name: format, required: true, schema: { type: string, enum: [md, json] } }
        - { in: query, name: runId, schema: { type: array, items: { type: integer } }, description: Repeatable }
        - { in: query, name: batchId, schema: { type: string } }
      responses:
        '200':
          description: Report
          headers:
            Content-Disposition: { schema: { type: string, example: 'attachment; filename="webhook-evidence-2026-12-24.md"' } }
          content:
            text/markdown: { schema: { type: string } }
            application/json: { schema: { type: object } }
        '404': { $ref: '#/components/responses/NotFound' }
        '422': { $ref: '#/components/responses/Invalid' }
  /ingest/stripe/{platformId}:
    post:
      tags: [events]
      operationId: ingestStripeEvent
      summary: Receive events forwarded by the Stripe CLI
      description: >-
        Authorized by Stripe-Signature over the raw body, with the secret of the
        CLI. Stores the event and answers. The active run links it and delivers it.
      parameters:
        - { in: path, name: platformId, required: true, schema: { type: integer } }
        - { in: header, name: Stripe-Signature, required: true, schema: { type: string } }
      requestBody:
        required: true
        content:
          application/json:
            schema: { type: object }
      responses:
        '200': { description: 'Stored, also when the event was already known' }
        '400': { $ref: '#/components/responses/BadSignature' }
        '404': { $ref: '#/components/responses/NotFound' }
components:
  parameters:
    Id: { in: path, name: id, required: true, schema: { type: integer } }
    Cursor: { in: query, name: cursor, schema: { type: string } }
    Limit: { in: query, name: limit, schema: { type: integer, minimum: 1, maximum: 100, default: 25 } }
  responses:
    NotFound:
      description: Unknown resource
      content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } }
    Conflict:
      description: >-
        Name already used, a run is active on this platform, the listener lacks
        a key or events, or the event cannot be resent (rejected, or no signing secret)
      content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } }
    Invalid:
      description: Invalid input, including a key that is not a test key
      content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } }
    BadSignature:
      description: Invalid signature, event stored as rejected
      content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } }
  schemas:
    Category: { type: string, enum: [positive, negative, edge, reliability, security] }
    RunStatus: { type: string, enum: [queued, running, passed, failed, error] }
    RunErrorCode:
      type: string
      enum:
        - INVALID_KEY
        - LISTENER_NOT_READY
        - RECEIVER_UNREACHABLE
        - EVENT_NOT_SUBSCRIBED
        - EVENT_NOT_FORWARDED
        - EVENT_NOT_CREATED
        - SETUP_MISMATCH
        - STRIPE_ERROR
        - INTERRUPTED
    Error:
      type: object
      required: [code, message]
      properties:
        code: { type: string, example: VALIDATION_ERROR }
        message: { type: string }
        details: { type: array, items: { type: object } }
    PlatformInput:
      type: object
      properties:
        name: { type: string, minLength: 1 }
        receiverUrl: { type: string, format: uri }
        allowRemote: { type: boolean, default: false }
        apiKey: { type: string, pattern: '^(sk|rk)_test_', writeOnly: true }
        secretSource: { type: string, enum: [cli, manual], default: cli }
        signingSecret: { type: string, pattern: '^whsec_', writeOnly: true, description: Required when secretSource is manual }
        dunningOutcome: { type: string, enum: [canceled, unpaid, past_due], default: canceled }
        subscribedEvents: { type: array, items: { type: string } }
        archived: { type: boolean }
    Platform:
      type: object
      required: [id, name, receiverUrl, subscribedEvents]
      properties:
        id: { type: integer }
        name: { type: string }
        receiverUrl: { type: string }
        allowRemote: { type: boolean }
        keyLast4: { type: string, nullable: true }
        secretSource: { type: string, enum: [cli, manual] }
        dunningOutcome: { type: string, enum: [canceled, unpaid, past_due] }
        subscribedEvents: { type: array, items: { type: string } }
    Listener:
      type: object
      required: [state, simulated]
      properties:
        state: { type: string, enum: [stopped, starting, ready, failed] }
        simulated: { type: boolean, description: True when Stripe is the local simulator }
        pid: { type: integer, nullable: true }
        lastError: { type: string, nullable: true }
        logs: { type: array, items: { type: string }, description: 'Last 200 lines, redacted' }
    Scenario:
      type: object
      required: [id, category, name, sourceType, definition]
      properties:
        id: { type: string, example: sec-invalid }
        category: { $ref: '#/components/schemas/Category' }
        name: { type: string }
        sourceType: { type: string, enum: [sandbox, clock, fixture] }
        definition: { type: object, description: 'Source, delivery plan, expectations, timeout and limitation (section 2.2)' }
        lastRun:
          type: object
          nullable: true
          allOf: [{ $ref: '#/components/schemas/RunSummary' }]
    RunSummary:
      type: object
      required: [id, platformId, scenarioId, status, createdAt]
      properties:
        id: { type: integer }
        batchId: { type: string, nullable: true }
        platformId: { type: integer }
        scenarioId: { type: string }
        status: { $ref: '#/components/schemas/RunStatus' }
        errorCode:
          type: string
          nullable: true
          allOf: [{ $ref: '#/components/schemas/RunErrorCode' }]
        createdAt: { type: string, format: date-time }
        finishedAt: { type: string, format: date-time, nullable: true }
    Run:
      allOf:
        - $ref: '#/components/schemas/RunSummary'
        - type: object
          required: [checks, deliveries, apiCalls]
          properties:
            errorMessage: { type: string, nullable: true }
            receiverUrl: { type: string }
            testClockId: { type: string, nullable: true }
            limitation: { type: string, nullable: true }
            checks:
              type: array
              items:
                type: object
                required: [scope, name, expected, passed]
                properties:
                  scope: { type: string, enum: [receiver, setup] }
                  name: { type: string }
                  expected: { type: string }
                  actual: { type: string, nullable: true }
                  passed: { type: boolean }
            deliveries: { type: array, items: { $ref: '#/components/schemas/Delivery' } }
            apiCalls:
              type: array
              items:
                type: object
                properties:
                  seq: { type: integer }
                  method: { type: string }
                  path: { type: string }
                  responseStatus: { type: integer, nullable: true }
                  requestBody: { type: object, nullable: true }
                  responseBody: { type: object, nullable: true }
    Event:
      type: object
      required: [id, stripeEventId, type, origin, signatureValid]
      properties:
        id: { type: integer }
        platformId: { type: integer }
        runId: { type: integer, nullable: true }
        stripeEventId: { type: string }
        type: { type: string }
        origin: { type: string, enum: [cli, fixture] }
        signatureValid: { type: boolean }
        timesReceived: { type: integer }
        receivedAt: { type: string, format: date-time }
        payload: { type: object }
        deliveries: { type: array, items: { $ref: '#/components/schemas/Delivery' } }
    Delivery:
      type: object
      required: [id, eventId, attempt, signatureMode]
      properties:
        id: { type: integer }
        eventId: { type: integer }
        eventType: { type: string }
        seq: { type: integer }
        attempt: { type: integer, description: Over 1 means duplicate }
        signatureMode: { type: string, enum: [valid, invalid, missing, expired] }
        requestHeaders: { type: object, additionalProperties: { type: string } }
        responseStatus: { type: integer, nullable: true }
        responseHeaders: { type: object, nullable: true, additionalProperties: { type: string } }
        responseBody: { type: string, nullable: true }
        latencyMs: { type: integer, nullable: true }
        networkError: { type: string, nullable: true, enum: [timeout, refused, dns, tls, null] }
        sentAt: { type: string, format: date-time }
```

**Example: the receiver accepts a forged signature**

```http
POST /api/runs
Content-Type: application/json

{ "platformId": 1, "scenarioId": "sec-invalid" }
```

```http
HTTP/1.1 202 Accepted

{ "batchId": null, "runs": [{ "id": 42, "platformId": 1, "scenarioId": "sec-invalid", "status": "queued", "createdAt": "2026-12-24T15:04:05Z" }] }
```

`GET /api/runs/42`, once finished:

```json
{
  "id": 42,
  "platformId": 1,
  "scenarioId": "sec-invalid",
  "status": "failed",
  "errorCode": null,
  "createdAt": "2026-12-24T15:04:05Z",
  "finishedAt": "2026-12-24T15:04:06Z",
  "receiverUrl": "http://localhost:8080/webhooks/stripe",
  "checks": [
    { "scope": "receiver", "name": "response_status", "expected": "4xx", "actual": "200", "passed": false }
  ],
  "deliveries": [
    { "id": 77, "eventId": 61, "eventType": "payment_intent.succeeded", "seq": 1, "attempt": 1, "signatureMode": "invalid", "responseStatus": 200, "responseBody": "{\"received\":true}", "latencyMs": 41, "networkError": null }
  ],
  "apiCalls": []
}
```

**Example of exported evidence (Markdown).** The complete file, with three runs, is [docs/evidence-sample.md](docs/evidence-sample.md).

```markdown
# Stripe webhook evidence: Demo: accepts bad signatures
Generated 2026-12-24T15:10:00Z · 1 runs · 0 passed · 1 failed · 0 error

## Run 42 · FAILED · Security · Forged signature
- Platform: Demo: accepts bad signatures
- Receiver: http://localhost:4200/webhooks/lax_signature
- Started: 2026-12-24T15:04:05Z

| Check | Expected | Actual | Result |
|---|---|---|---|
| response_status | 4xx | 200 | FAIL |
```

---

## 5. User stories

Priorities use MoSCoW. Estimates are story points.

**Story 1: Register a platform and know it is ready**

> **As a** QA engineer who tests several platforms,
> **I want to** save the receiver URL, sandbox key and subscribed events of each one,
> **so that** I can switch between them without repeating the setup.

- *Given* valid data, *when* I save the platform, *then* the listener starts with exactly its subscribed events, and I see its state. The signing secret is never shown.
- *Given* a key that does not start with `sk_test_` or `rk_test_`, *when* I save, *then* it is rejected, nothing is stored and no request reaches Stripe.
- *Given* a saved platform, *when* I open it again, *then* I only see the last four characters of the key.
- *Given* the receiver is down, *when* the preflight runs, *then* it names the receiver as the problem and suggests what to do.

Priority: Must · Estimate: 5 · Milestone 1 · Tickets T1, T2, T6

**Story 2: Run a scenario and get a verdict I can trust**

> **As a** QA engineer,
> **I want to** run a scenario with my own test data and see expected versus actual,
> **so that** I know whether the receiver works without checking the Dashboard by hand.

- *Given* the scenario "Card refused", *when* I run it, *then* a PaymentIntent is created in my sandbox, its event reaches the receiver, and the run ends with one line per expectation.
- *Given* I changed the amount in the JSON, *when* I run it, *then* the event carries that amount and the change is saved with the run.
- *Given* the Stripe CLI is not listening, *when* I run it, *then* the run ends as `error` with `LISTENER_NOT_READY`, never as `failed`.
- *Given* a run in progress, *when* I launch another on the same platform, *then* it waits in `queued`.
- *Given* the backend stopped mid-run, *when* it starts again, *then* that run is closed as `error` and the platform is free.

Priority: Must · Estimate: 8 · Milestone 1 · Tickets T3, T4, T5, T6

**Story 3: Check that the receiver rejects what it should**

> **As a** developer responsible for a webhook endpoint,
> **I want to** send it events with invalid, missing and expired signatures,
> **so that** I can prove that nobody can forge a payment.

- *Given* a receiver that verifies signatures, *when* I run the security category, *then* its five scenarios pass.
- *Given* a receiver that answers 200 to a forged signature, *when* I run `sec-invalid`, *then* it fails, showing expected `4xx` and actual `200`.
- *Given* an event type outside the subscribed list, *when* it is delivered with a valid signature, *then* a 2xx is expected and the report says that ignoring it cannot be verified from outside.

Priority: Must · Estimate: 5 · Milestone 1 · Tickets T3, T4

**Story 4: Reproduce duplicates, resends and disorder**

> **As a** QA engineer,
> **I want to** deliver the same event twice, late or out of order,
> **so that** I find these bugs before a real retry causes them.

- *Given* `rel-duplicate`, *when* it runs, *then* the receiver gets two deliveries with the same event ID, and the evidence shows them as attempts 1 and 2.
- *Given* `rel-outoforder`, *when* it runs, *then* `deleted` is delivered before `created` and the evidence keeps the sending order.
- *Given* any delivery in the history, *when* I press Resend, *then* the same event goes out with a new signature and the original verdict does not change.
- *Given* one of these scenarios passes, *then* the report shows its limitation next to the result.

Priority: Must · Estimate: 5 · Milestone 1 · Tickets T3, T4, T6

**Story 5: Share the evidence**

> **As a** QA engineer reporting a bug,
> **I want to** copy or download the result of one or several runs,
> **so that** the developer has everything needed to reproduce it.

- *Given* a finished run, *when* I press Copy MD, *then* I get platform, scenario, checks, headers, payload, response and latency.
- *Given* a category run, *when* I download it, *then* one file has the summary and the detail of every run.
- *Given* any export, *then* it contains no API key, signing secret or client secret.
- *Given* filters by platform, category, scenario or status, *when* I apply them, *then* list and counters show the same set.

Priority: Must · Estimate: 5 · Milestone 1 (filters: 2) · Tickets T5, T7

**Story 6: Test billing without waiting a month**

> **As a** QA engineer testing subscriptions,
> **I want to** choose a start date and advance time with a Stripe test clock,
> **so that** I can check trials, renewals and failed payments in minutes.

- *Given* `pos-renewal`, *when* it runs, *then* the clock advances past the renewal and the finalization of the invoice, and `invoice.paid` reaches the receiver.
- *Given* `neg-exhausted`, *when* it runs, *then* the expected final event is the one matching the outcome declared in the platform.
- *Given* an advance longer than two billing periods, *when* it runs, *then* it is split into steps of 56 days, because Stripe does not allow more at once.
- *Given* the run ends, whatever the verdict, *then* the test clock is deleted and events caused by that cleanup are not delivered to the receiver.

Priority: Should · Estimate: 8 · Milestone 3 · Tickets T7, T8

---

## 6. Work tickets

| Ticket | Area | Title | Points | Depends on | Milestone |
|---|---|---|---|---|---|
| T1 | Database | Schema, migrations and scenario seeds | 5 | none | 1 |
| T2 | Backend | Platforms, secrets and listener supervisor | 5 | T1 | 1 |
| T3 | Backend | **Webhook receiver (ingest) and delivery engine** | 8 | T1, T2 | 1 |
| T4 | Backend | Expectation checker (tests first) | 3 | none | 1 |
| T5 | Backend | Runner, runs API and evidence | 8 | T3, T4 | 1 |
| T6 | Frontend | Three-pane workspace | 8 | API contract (section 4) | 1 |
| T7 | Full stack | Payment and refund recipes, history filters, clock panel | 5 | T5, T6 | 2 |
| T8 | Backend | Test clock source | 5 | T7 | 3 |
| T9 | DevOps | CI and demo receiver | 3 | none | 1 |

The state of each ticket is in [section 1.5](#15-status-of-the-final-delivery). T1, T4 and T9 can start in parallel. The six tickets that carry the main flow are detailed below; T7, T8 and T9 are summarized at the end.

### T1 (Database): Schema, migrations and scenario seeds

**Goal.** A database that enforces the rules of section 3, loaded with the catalog.

**Tasks**
1. `001_init.sql` with the 8 tables, foreign keys, `CHECK`, `UNIQUE` and indexes from section 3.2, including the partial unique index for one active run per platform.
2. Connection with `PRAGMA foreign_keys = ON` and `journal_mode = WAL`.
3. `npm run db:migrate`: applies pending files in order, each in a transaction, and records them in `schema_migrations`.
4. One JSON per scenario in `seeds/scenarios/` and one sample per event type in `seeds/fixtures/`, with its API version. Replacing the handwritten samples with captured ones is pending.
5. `npm run db:seed`: validates each file with Zod and upserts by `id`. Also creates one demo platform per mode of the demo receiver.
6. Repositories with parameterized queries.

**Acceptance criteria**
- Migrating twice changes nothing; seeding twice leaves 24 scenarios.
- A malformed scenario stops the seed and names the file and field.
- The database rejects: a run without a platform, a second `running` run on the same platform, `status = 'error'` without `error_code`, and a delivery with both a response and a network error.

**Definition of done:** tests on in-memory SQLite, schema equal to the diagram.

### T2 (Backend): Platforms, secrets and listener supervisor

**Goal.** Manage platforms and keep `stripe listen` alive and observable.

**Tasks**
1. Pure `assertTestKey()` guard, tests first.
2. Secret store in `data/secrets.json`: permissions `0600`, atomic write, never logged.
3. Endpoints `GET/POST/PATCH /api/platforms`. Non-local hosts need `allowRemote` and HTTPS.
4. Supervisor: start `stripe listen` with an argument list, `--events` from the platform and the key in `STRIPE_API_KEY`. Set `STRIPE_NO_AUTO_UPDATE=1`, so the CLI version does not change between runs. Detect the "Ready" line and the process exit. Keep 200 redacted log lines.
5. Read the signing secret of the CLI from its "Ready" line. It always verifies the events that the CLI forwards; it also signs the deliveries when `secretSource = cli`.
6. Restart when the key or events change; up to 3 automatic retries with backoff, then `failed`. Stop children when the backend exits.
7. Endpoints for listener and preflight. The receiver check opens a TCP connection and sends no HTTP request, to avoid side effects.

**Acceptance criteria**
- Story 1 criteria. The key appears in no log, response or process argument.
- Without the CLI installed, the state is `failed` with an installation hint, and fixture scenarios still work.
- Killing the CLI by hand changes the state to `starting` or `failed` within 2 seconds.

**Definition of done:** integration tests with a fake CLI script, plus one manual check with the real one.

### T3 (Backend): Webhook receiver (ingest) and delivery engine

**Goal.** Receive events from the Stripe CLI, link them to their run and deliver them to the platform with or without faults. The verdict depends entirely on this data.

**Tasks**
1. **Signature.** Route `POST /ingest/stripe/{platformId}` with raw body access. Verify with `stripe.webhooks.constructEvent` and the secret of the CLI. If invalid: store with `signature_valid = 0`, answer 400, never deliver.
2. **Storage.** Insert the event with its exact body. If it is already known, increase `times_received` and answer 200.
3. **Link to the run**, in this order: `metadata.run_id` of the object; `parent.subscription_details.metadata.run_id` on invoices; otherwise, match the IDs the object references (payment intent, charge, customer, subscription) against those created by the run. Disputes need this last step, because metadata is not copied to them.
4. **Early events.** An event can arrive before the Stripe API call that caused it returns, so linking is not done on arrival: the active run looks for its events until it ends. The rest stay unassigned. Of its own events, a run delivers only the types that the scenario declares.
5. **Signing.** Build `t=<timestamp>,v1=<HMAC-SHA256 of "timestamp.body">` with the platform secret, at delivery time. Modes: `valid`, `invalid`, `missing`, `expired`.
6. **Delivery plan.** `copies`, `order`, `delayMs`. Deliver in sequence, except the copies of a duplicate, which start together to expose race conditions.
7. **HTTP client.** 10 s timeout, no redirects followed, response cut at 64 KB. Record every attempt in `deliveries`.
8. **Unassigned events** are stored but not delivered, so unrelated sandbox activity does not reach the platform under test.
9. Endpoints `GET /api/events` and `POST /api/events/{id}/deliveries` (resend).

**Acceptance criteria**
- Stories 3 and 4 criteria.
- A `valid` signature passes the official Stripe verifier; the other three modes do not.
- An event forwarded twice by the CLI leaves one row with `times_received = 2`.
- A dispute event without metadata is linked to the right run.
- The body received by the platform is byte for byte the stored one, except in the tampered scenario.

**Definition of done:** unit tests for signing and linking, integration tests against the demo receiver in its three modes.

### T4 (Backend): Expectation checker

**Goal.** A pure `evaluate(expectations, observation)` that decides the verdict.

**Tasks**
1. Zod schemas of the contract in section 2.2, exporting the types.
2. Test table first: for each expectation type, one that holds, one that does not, and its edge cases (204 for `2xx`, missing path, duplicate where only the second copy fails, zero deliveries).
3. Implement `evaluate()`. Precedence: a refused connection or an unmet setup expectation → `error`; otherwise an unmet receiver one, including a timeout → `failed`; otherwise `passed`.
4. Readable `expected` and `actual` texts, since they go straight into the evidence.

**Acceptance criteria**
- No imports of database, network, clock or Stripe.
- Every branch covered. Adding an expectation type without handling it does not compile.
- An empty observation never returns `passed`.

**Definition of done:** the test table exists before the implementation. The Git history does not show that order, because the work was not committed step by step.

### T5 (Backend): Runner, runs API and evidence

**Goal.** Coordinate a run from start to finish and export its result.

**Tasks**
1. `POST /api/runs`: validate, apply overrides, save the snapshot, answer 202. One queue per platform.
2. Cycle: preflight → source → wait for events and deliveries, up to `timeoutMs` → `evaluate()` → save checks and close.
3. `fixture` source, and `sandbox` source with the `payment` recipe: create and confirm the PaymentIntent with `metadata.run_id` and an idempotency key. A declined card makes the SDK throw: that is the expected path, not an error.
4. On timeout, query Stripe's Events API to tell `EVENT_NOT_FORWARDED` from `EVENT_NOT_CREATED`.
5. On startup, close `queued` and `running` runs as `error` with `INTERRUPTED`.
6. `GET /api/runs` with filters, cursor and counters; `GET /api/runs/{id}`.
7. `GET /api/evidence` in Markdown and JSON, with a second redaction pass.

**Acceptance criteria**
- Stories 2 and 5 criteria.
- Every row of the table "Reliability of the verdict" (section 2.1) has a test.
- A test looks for `sk_test_`, `rk_test_` and full `whsec_` values in every export and finds none.

**Definition of done:** integration tests with fake Stripe and CLI, one real run of `pos-card` and `neg-refused`, contract validated against section 4.

### T6 (Frontend): Three-pane workspace

**Goal.** Turn the [prototype](stripe_webhook_studio.html) into the real UI. It can start with a mock generated from the OpenAPI contract.

**Tasks**
1. Vite, React and TypeScript project; client typed from the contract.
2. **Platform pane:** selector, create and edit form, masked key, event list with search, listener state and logs, preflight with hints.
3. **Scenario pane:** category tabs with counts, list with last result, JSON editor with validation, format and reset, payment method presets, Run and Run All.
4. **Evidence pane:** counters including `error`, cards with checks and Response, Headers and Payload tabs, limitation notice, Resend, Copy MD, Preview, `.md` and `.json`.
5. Poll active runs every second and stop when they end.
6. Loading, empty and error states. `error` looks different from `failed` and shows its hint.
7. Accessibility: full keyboard use, visible focus, status conveyed by text and not only color, `aria-live` for finished runs. Panes stack below 1024 px.

**Acceptance criteria**
- Stories 1 to 5 criteria visible in the UI.
- Invalid JSON disables Run and marks the line.
- What is copied and what is downloaded have the same content.

**Definition of done:** Playwright covers creating a platform, running the security category against the healthy and lax demo receiver, and downloading the evidence. Screenshots added to section 1.3.

### Summarized tickets

- **T7 (Full stack, M2).** Recipes `checkout_expired`, `refund`, `dispute`, `ach`, `three_ds` and `cancel`; Google Pay fixture; history filters; clock panel in the UI. *Done when* the 9 M2 scenarios pass against the healthy demo receiver and a real sandbox.
- **T8 (Backend, M3).** `clock` source: create the clock and its customer, subscribe, advance in steps of two billing periods at most, poll until the clock is `ready`, add two hours for the finalization of the invoice, delete the clock at the end. Bank debits are excluded because Stripe does not collect them while a clock advances. *Done when* story 6 criteria hold.
- **T9 (DevOps, M1).** Demo receiver with three modes, and the GitHub Actions workflow of section 2.4. *Done when* a pull request with a failing test cannot be merged.

### Traceability

| Story | Screen | Main endpoints | Tickets |
|---|---|---|---|
| 1. Register a platform | Platform pane | `/api/platforms`, `/listener`, `/preflight` | T1, T2, T6 |
| 2. Run a scenario | Scenario and evidence panes | `POST /api/runs`, `GET /api/runs/{id}`, `/ingest/stripe/{platformId}` | T3, T4, T5, T6 |
| 3. Reject bad signatures | Security tab | `POST /api/runs` | T3, T4 |
| 4. Duplicates and disorder | Reliability tab, Resend | `POST /api/runs`, `GET /api/events`, `POST /api/events/{id}/deliveries` | T3, T4, T6 |
| 5. Share evidence | Evidence pane | `GET /api/runs`, `GET /api/evidence` | T5, T6, T7 |
| 6. Test clocks | Clock panel | `POST /api/runs` with `overrides.clock` | T7, T8 |

---

## 7. Pull requests

The whole project is delivered in one pull request, from the branch `final-project-MM` to `main` of the course repository: [see it on GitHub](https://github.com/LIDR-academy-temp/AI4Devs-finalproject/pulls?q=is%3Apr+head%3Afinal-project-MM).

| | Final delivery |
|---|---|
| **What changed** | The rewritten documentation of delivery 1, and the code of deliveries 2 and 3: `backend`, `frontend`, `demo-receiver`, `stripe-simulator`, tests, CI workflow and evidence |
| **How it was tested** | In a clean copy: `npm ci`, lint, type check, 187 unit and integration tests, 12 browser tests, and the 24 scenarios with `npm run demo`. By hand: 5 scenarios in a real sandbox |
| **What to look at first** | The [verification steps](#verification-steps), then the checker ([evaluate.ts](backend/src/checker/evaluate.ts)) and its case table ([checker.test.ts](backend/tests/checker.test.ts)) |

One large pull request is harder to review than one per ticket, which is what [CLAUDE.md](CLAUDE.md) asks for. It is the main thing to improve in the process.

---

## 8. Review feedback traceability

| Review point (2 November 2026) | Where it is resolved |
|---|---|
| Endpoints missing: one run, history with filters, list of webhooks | [Section 4](#4-api-specification): `GET /api/runs/{id}`, `GET /api/runs`, `GET /api/events` |
| Each screen and story should have its endpoint and ticket | Screen table in section 4 and [traceability](#traceability) in section 6 |
| No ticket builds the webhook receiver | [Ticket T3](#t3-backend-webhook-receiver-ingest-and-delivery-engine): signature, storage, link to the run, duplicates |
| Expectations should be a typed schema | Expectation contract in [section 2.2](#22-main-components), built in T4 |
| A crash leaves the run "in progress" and blocks the scenario | Closed at startup as `INTERRUPTED` (section 2.1, T5) |
| The request waits for the webhooks; disputes take longer | `202` with polling, and a timeout per scenario (section 2.1) |
| Tell "the webhook did not arrive" from "the CLI is not listening" | Preflight, error codes and Events API query (section 2.1, T2, T5) |
| Many features for an MVP | Three milestones with a cut line ([section 1.2](#scope-and-order-of-work)) |
| Add a `CLAUDE.md`; name the assistant | [CLAUDE.md](CLAUDE.md); Claude Code in section 2.2 |
| Tests first, starting with the pure logic | T4 and `assertTestKey()` in T2 |
| Replace draft prompts with the real ones | [prompts.md](prompts.md) |
| CI workflow not created | [ci.yml](.github/workflows/ci.yml), written; its first run is pending |

**A change of product after the first review.** The project was called `qa-payments-lab` and checked whether *Stripe* behaved as a scenario expected. It now tests the piece that breaks in real integrations: the webhook receiver of each platform.

**A conscious change of scope.** The review praised leaving recurring billing and 3D Secure out. They are back because webhook receivers fail most in exactly those flows, but in milestones 2 and 3, with nothing in the core depending on them.
