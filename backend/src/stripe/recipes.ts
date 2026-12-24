import type Stripe from 'stripe';
import { z } from 'zod';
import { RunError } from '../domain/errors.ts';
import { allowDecline } from './client.ts';

const DAY = 86_400;
/** A renewal invoice stays in draft for an hour. The second hour is margin. */
const FINALIZATION_SECONDS = 2 * 3600;
/** A clock advances two billing periods at most. Two of the shortest months. */
const MAX_STEP_DAYS = 56;

const TestPaymentMethod = z.string().regex(/^pm_[A-Za-z0-9_]+$/, 'use a Stripe test payment method, such as pm_card_visa');
const common = {
  amount: z.number().int().positive(),
  currency: z.string().regex(/^[a-z]{3}$/, 'use a lowercase 3-letter code'),
  metadata: z.record(z.string(), z.string()).default({}),
};
const Payment = z.strictObject({ ...common, payment_method: TestPaymentMethod });
const Billing = z.strictObject({ ...common, payment_method: TestPaymentMethod.default('pm_card_visa') });
const Refund = z
  .strictObject({ ...common, payment_method: TestPaymentMethod, refund_amount: z.number().int().positive().optional() })
  .refine((data) => (data.refund_amount ?? 0) <= data.amount, { path: ['refund_amount'], message: 'cannot be more than the amount' });

export interface RecipeContext {
  stripe: Stripe;
  /** Identifies the run in Stripe: goes in metadata.run_id and in every idempotency key. */
  ref: string;
}

export interface ClockContext extends RecipeContext {
  startDate: string | null;
  advanceDays: number;
  /** How long to wait for a clock to finish advancing. */
  timeoutMs: number;
  onClock: (clockId: string) => void;
}

/** The data a recipe accepts, and what it does in Stripe. */
interface Recipe<Context extends RecipeContext> {
  data: z.ZodType;
  run(context: Context, data: unknown): Promise<void>;
}

function recipe<Schema extends z.ZodType, Context extends RecipeContext>(
  data: Schema,
  run: (tools: Context & Tools, data: z.infer<Schema>) => Promise<unknown>,
): Recipe<Context> {
  return { data, run: async (context, value) => void (await run({ ...context, ...tools(context) }, data.parse(value))) };
}

type Tools = ReturnType<typeof tools>;

function tools({ stripe, ref }: RecipeContext) {
  let step = 0;
  /** A retry of the same step never creates a second object. */
  const once = () => ({ idempotencyKey: `${ref}-${++step}` });
  const tag = (metadata: Record<string, string> = {}) => ({ metadata: { ...metadata, run_id: ref } });

  return {
    once,
    tag,
    pay: (data: z.infer<typeof Payment>, extra: Partial<Stripe.PaymentIntentCreateParams> = {}) =>
      allowDecline(
        stripe.paymentIntents.create(
          {
            amount: data.amount,
            currency: data.currency,
            payment_method: data.payment_method,
            confirm: true,
            allowed_payment_method_types: ['card'],
            ...tag(data.metadata),
            ...extra,
          },
          once(),
        ),
      ),
    async subscribe(
      data: z.infer<typeof Billing>,
      { clock, ...extra }: Partial<Stripe.SubscriptionCreateParams> & { clock?: string } = {},
    ): Promise<Stripe.Subscription> {
      const customer = await stripe.customers.create(
        {
          name: 'Webhook Studio test',
          payment_method: data.payment_method,
          invoice_settings: { default_payment_method: data.payment_method },
          ...(clock && { test_clock: clock }),
          ...tag(),
        },
        once(),
      );
      const price = await stripe.prices.create(
        { currency: data.currency, unit_amount: data.amount, recurring: { interval: 'month' }, product_data: { name: 'Webhook Studio test' }, ...tag() },
        once(),
      );
      return stripe.subscriptions.create({ customer: customer.id, items: [{ price: price.id }], ...tag(data.metadata), ...extra }, once());
    },
  };
}

/** Recipes that create real objects and end at once. */
export const sandboxRecipes: Record<string, Recipe<RecipeContext>> = {
  payment: recipe(Payment, ({ pay }, data) => pay(data)),
  dispute: recipe(Payment, ({ pay }, data) => pay(data)),
  // Off-session, the bank asks for an authentication that nobody can complete.
  three_ds: recipe(Payment, ({ pay }, data) => pay(data, { off_session: true })),
  ach: recipe(Payment, ({ pay }, data) =>
    pay(data, { allowed_payment_method_types: ['us_bank_account'], mandate_data: { customer_acceptance: { type: 'offline', offline: {} } } })),
  refund: recipe(Refund, async ({ stripe, pay, once, tag }, { refund_amount, ...data }) => {
    const payment = await pay(data);
    if (!payment) throw new RunError('SETUP_MISMATCH', 'The payment was declined, so there is nothing to refund');
    await stripe.refunds.create({ payment_intent: payment.id, ...(refund_amount && { amount: refund_amount }), ...tag() }, once());
  }),
  checkout_expired: recipe(z.strictObject(common), async ({ stripe, once, tag }, data) => {
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        line_items: [{ quantity: 1, price_data: { currency: data.currency, unit_amount: data.amount, product_data: { name: 'Webhook Studio test' } } }],
        success_url: 'https://example.com/success',
        ...tag(data.metadata),
      },
      once(),
    );
    await stripe.checkout.sessions.expire(session.id, {}, once());
  }),
  cancel: recipe(Billing.extend({ at_period_end: z.boolean() }), async ({ stripe, subscribe, once }, { at_period_end, ...data }) => {
    const { id } = await subscribe(data);
    if (at_period_end) await stripe.subscriptions.update(id, { cancel_at_period_end: true }, once());
    else await stripe.subscriptions.cancel(id);
  }),
};

/** Billing recipes: subscribe inside a test clock and move it forward. */
export const clockRecipes: Record<string, Recipe<ClockContext>> = {
  renewal: recipe(Billing, async (tools: ClockContext & Tools, data) => {
    const clock = await createClock(tools);
    await tools.subscribe(data, { clock: clock.id });
    await advance(tools, clock);
  }),
  trial: recipe(Billing, async (tools: ClockContext & Tools, data) => {
    const clock = await createClock(tools);
    await tools.subscribe(data, { clock: clock.id, trial_period_days: 14 });
    await advance(tools, clock);
  }),
  comped: recipe(Billing, async (tools: ClockContext & Tools, data) => {
    const clock = await createClock(tools);
    const coupon = await tools.stripe.coupons.create({ percent_off: 100, duration: 'forever', ...tools.tag() }, tools.once());
    await tools.subscribe(data, { clock: clock.id, discounts: [{ coupon: coupon.id }] });
    await advance(tools, clock);
  }),
  past_due: recipe(Billing, failingRenewal),
  exhausted: recipe(Billing, failingRenewal),
};

/** The first payment works. Then the card is changed for one that fails, as when a card expires. */
async function failingRenewal(tools: ClockContext & Tools, data: z.infer<typeof Billing>): Promise<void> {
  const { stripe, once } = tools;
  const clock = await createClock(tools);
  const subscription = await tools.subscribe({ ...data, payment_method: 'pm_card_visa' }, { clock: clock.id });
  const customer = String(subscription.customer);
  const card = await stripe.paymentMethods.attach(data.payment_method, { customer }, once());
  await stripe.customers.update(customer, { invoice_settings: { default_payment_method: card.id } }, once());
  await advance(tools, clock);
}

async function createClock({ stripe, startDate, onClock, ref, once }: ClockContext & Tools) {
  const start = startDate === null ? Date.now() : Date.parse(startDate);
  const clock = await stripe.testHelpers.testClocks.create({ frozen_time: Math.floor(start / 1000), name: ref }, once());
  onClock(clock.id);
  return clock;
}

async function advance({ stripe, advanceDays, timeoutMs, once }: ClockContext & Tools, clock: Stripe.TestHelpers.TestClock) {
  for (const time of clockSteps(clock.frozen_time, advanceDays)) {
    await stripe.testHelpers.testClocks.advance(clock.id, { frozen_time: time }, once());
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const { status } = await stripe.testHelpers.testClocks.retrieve(clock.id);
      if (status === 'ready') break;
      if (status === 'internal_failure') throw new RunError('STRIPE_ERROR', 'Stripe could not advance the test clock');
      if (Date.now() > deadline) throw new RunError('STRIPE_ERROR', `The test clock was still advancing after ${timeoutMs / 1000} s`);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

/** The dates to stop at: two billing periods at most each time, and the invoice finalization at the end. */
export function clockSteps(start: number, days: number): number[] {
  const steps: number[] = [];
  for (let done = 0; done < days; ) {
    done = Math.min(done + MAX_STEP_DAYS, days);
    steps.push(start + done * DAY);
  }
  return [...steps, start + days * DAY + FINALIZATION_SECONDS];
}
