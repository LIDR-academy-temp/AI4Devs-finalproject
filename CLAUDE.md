# Stripe Webhook Studio: context for the AI assistant

Local tool to test the Stripe webhook receiver of different platforms. The full design is in [readme.md](readme.md). If code and readme disagree, stop and ask which one is right.

**Current state:** final delivery. The 24 scenarios work end to end against a simulated Stripe. In a real sandbox 5 of the 15 Stripe scenarios have passed: readme, section 1.5, lists them and what to look at next.

## Stack

Node 24 LTS, TypeScript (strict), Fastify 5, Zod 4, SQLite with `better-sqlite3`, official `stripe` SDK, Stripe CLI. React 19, Vite, Tailwind CSS. Vitest, Playwright. npm workspaces: `backend`, `frontend`, `demo-receiver`, `stripe-simulator`.

## Structure

- `backend/src/domain` holds what the rest shares: scenario definition, errors, URL rules.
- `backend/src/routes` → HTTP only. Logic goes in services, SQL in `db/`.
- `backend/src/sources` creates or builds events. `delivery` signs and sends them. `checker` decides the verdict. They do not import each other; `runner` connects them.
- `backend/src/stripe` is the only place that uses the SDK or starts the CLI. What each scenario creates in Stripe is in `recipes.ts`.
- `stripe-simulator` replaces Stripe and its CLI in `npm run demo` and in the tests. It must follow the documentation: never change it to make a test pass.
- There are two signing secrets. The one of the CLI verifies what arrives at `/ingest`; the one of the platform signs what goes to the receiver.
- Scenarios are data in `backend/seeds/scenarios/*.json`. A new scenario should not need new code.

Node runs the TypeScript directly, with no build step: imports end in `.ts`, and enums or parameter properties do not work.

## Commands

```bash
npm run demo         # everything against the simulated Stripe, data in data/demo
npm run dev          # API :3001, UI :5173, demo receiver :4200, real Stripe
npm test             # unit and integration, no network, no Stripe key
npm run test:unit    # or test:integration, one level alone
npm run test:e2e     # Playwright against the demo receiver and the simulated Stripe
npm run lint && npm run typecheck
npm run db:migrate && npm run db:seed
```

## Rules that are not negotiable

1. **Test keys only.** `sk_test_` or `rk_test_`. Reject anything else before making a request.
2. **No secrets in traces.** Keys, `whsec_` and `client_secret` never reach logs, database, API responses, evidence, fixtures or commits.
3. **The checker is pure.** `evaluate(expectations, observation)`: no I/O, no clock, no database.
4. **`failed` is only for the receiver.** Any setup problem is `error` with a code. When in doubt, `error`.
5. **Never alter the raw body** of an event: the signature depends on it.
6. **Local only.** The API listens on `127.0.0.1`. No shell: start the CLI with an argument list.
7. **Do not guess Stripe behavior.** Check test tokens, events and limits in docs.stripe.com. Tests that touch the real sandbox are run by a person.

## Way of working

- One ticket per branch and pull request, Conventional Commits.
- Tests first for `checker`, key guard, signing and redaction: propose the case table, wait for the review, then write the code.
- If the API or the model changes, update sections 3 and 4 of the readme in the same pull request.
- Log the relevant prompts, as they were written, in `prompts.md`.
