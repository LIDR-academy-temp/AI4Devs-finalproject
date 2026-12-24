import { randomBytes } from 'node:crypto';
import Fastify, { type FastifyInstance } from 'fastify';
import { DAY, nextMonth, Timeline } from './clock.ts';
import { parseForm, type Form } from './form.ts';

type Json = Record<string, unknown>;
type Stored = Json & { id: string };
type Listener = { types: Set<string>; send: (event: Json) => void };

/** Things that go wrong on purpose, for the tests. */
export interface Faults {
  /** Types that Stripe creates but the CLI never forwards. */
  notForwarded: Set<string>;
  /** Requests received, by "METHOD /path". */
  requests: string[];
}

class StripeError extends Error {
  readonly status: number;
  readonly body: Json;
  constructor(status: number, body: Json) {
    super(String(body.message));
    this.status = status;
    this.body = body;
  }
}

const invalidRequest = (message: string) => new StripeError(400, { type: 'invalid_request_error', message });
const DECLINES: Record<string, { code: string; decline_code: string; message: string }> = {
  pm_card_visa_chargeDeclinedInsufficientFunds: { code: 'card_declined', decline_code: 'insufficient_funds', message: 'Your card has insufficient funds.' },
  pm_card_authenticationRequired: { code: 'authentication_required', decline_code: 'authentication_required', message: 'Your card was declined. This transaction requires authentication.' },
};
const KNOWN_METHODS = ['pm_card_visa', 'pm_card_createDispute', 'pm_card_chargeCustomerFail', 'pm_usBankAccount_success', ...Object.keys(DECLINES)];
const FAILS_ON_CUSTOMER = 'pm_card_chargeCustomerFail';
/** Slow enough to see that a run waits, fast enough for the tests. */
const ASYNC_MS = 300;

/**
 * A small imitation of the part of Stripe that the Studio uses, to try it without an account
 * and to test it end to end. It follows docs.stripe.com, but it is NOT Stripe: a scenario that
 * passes here still has to be run once against a real sandbox.
 */
export function buildSimulator(): { app: FastifyInstance; faults: Faults } {
  const app = Fastify({ forceCloseConnections: true });
  const objects = new Map<string, Stored>();
  const timelines = new Map<string, Timeline>();
  const listeners = new Set<Listener>();
  const events: Json[] = [];
  const answers = new Map<string, { request: string; status: number; body: Json }>();
  const faults: Faults = { notForwarded: new Set(), requests: [] };

  const newId = (prefix: string) => `${prefix}_sim${randomBytes(9).toString('hex')}`;
  const realNow = () => Math.floor(Date.now() / 1000);
  const save = <T extends Json>(prefix: string, fields: T): T & Stored => {
    const stored = { id: newId(prefix), ...fields, livemode: false };
    objects.set(stored.id, stored);
    return stored;
  };
  const get = (id: unknown): Stored => {
    const found = objects.get(String(id));
    if (!found) throw new StripeError(404, { type: 'invalid_request_error', code: 'resource_missing', message: `No such object: '${String(id)}'` });
    return found;
  };

  function emit(type: string, object: Json): void {
    const event = {
      id: newId('evt'), object: 'event', api_version: '2026-12-16.endive', created: realNow(), type, livemode: false, pending_webhooks: 1,
      request: { id: null, idempotency_key: null }, data: { object: structuredClone(object) },
    };
    events.unshift(event);
    if (faults.notForwarded.has(type)) return;
    for (const listener of listeners) if (listener.types.has(type)) listener.send(event);
  }

  const amountOf = (value: unknown): number => {
    const amount = Number(value);
    if (!Number.isInteger(amount) || amount < 1) throw invalidRequest(`Invalid integer: ${String(value)}`);
    return amount;
  };

  // --- Payments ---
  function createPayment(form: Form): Json {
    const method = String(form.payment_method);
    if (!KNOWN_METHODS.includes(method)) throw new StripeError(400, { type: 'invalid_request_error', code: 'resource_missing', message: `No such PaymentMethod: '${method}'` });
    const bank = method === 'pm_usBankAccount_success';
    if (bank && !form.mandate_data) throw invalidRequest('A mandate is required to confirm this PaymentIntent with a bank account');
    const amount = amountOf(form.amount);
    const metadata = (form.metadata ?? {}) as Json;
    const payment = save('pi', {
      object: 'payment_intent', amount, amount_received: 0, currency: form.currency, status: 'requires_payment_method', metadata,
      payment_method: newId('pm'), latest_charge: null as string | null, last_payment_error: null as Json | null, client_secret: '',
    });
    payment.client_secret = `${payment.id}_secret_simulated`;
    const charge = save('ch', {
      object: 'charge', amount, amount_refunded: 0, refunded: false, currency: form.currency, payment_intent: payment.id, metadata: { ...metadata }, status: 'succeeded',
    });
    payment.latest_charge = charge.id;

    // "requires authentication" only fails when the customer is not there to authenticate.
    const decline = DECLINES[method];
    if (decline) {
      charge.status = 'failed';
      payment.last_payment_error = { type: 'card_error', ...decline };
      emit('payment_intent.payment_failed', payment);
      throw new StripeError(402, { type: 'card_error', ...decline, payment_intent: payment });
    }
    const succeed = () => {
      Object.assign(payment, { status: 'succeeded', amount_received: amount });
      emit('charge.succeeded', charge);
      emit('payment_intent.succeeded', payment);
    };
    if (bank) {
      payment.status = 'processing';
      emit('payment_intent.processing', payment);
      setTimeout(succeed, ASYNC_MS);
    } else succeed();
    if (method === 'pm_card_createDispute') {
      // Without metadata, as in Stripe: it only refers to the charge and the payment.
      setTimeout(() => emit('charge.dispute.created', save('dp', {
        object: 'dispute', amount, currency: form.currency, charge: charge.id, payment_intent: payment.id, reason: 'fraudulent', status: 'needs_response', metadata: {},
      })), ASYNC_MS);
    }
    return payment;
  }

  function createRefund(form: Form): Json {
    const payment = get(form.payment_intent);
    const charge = get(payment.latest_charge);
    const amount = form.amount === undefined ? Number(charge.amount) : amountOf(form.amount);
    const total = Number(charge.amount_refunded) + amount;
    if (total > Number(charge.amount)) throw invalidRequest('Refund amount is greater than the charge');
    Object.assign(charge, { amount_refunded: total, refunded: total === charge.amount });
    emit('charge.refunded', charge);
    return save('re', { object: 'refund', amount, charge: charge.id, payment_intent: payment.id, status: 'succeeded', metadata: form.metadata ?? {} });
  }

  // --- Billing ---
  function createSubscription(form: Form): Json {
    const customer = get(form.customer);
    const price = get(((form.items as Form)[0] as Form).price);
    const coupon = form.discounts ? get(((form.discounts as Form)[0] as Form).coupon) : null;
    const timeline = customer.test_clock ? timelines.get(String(customer.test_clock)) : undefined;
    const start = timeline?.clock.frozen_time ?? realNow();
    const trialDays = Number(form.trial_period_days ?? 0);
    const amount = Math.round(Number(price.unit_amount) * (1 - Number(coupon?.percent_off ?? 0) / 100));
    const subscription = save('sub', {
      object: 'subscription', customer: customer.id, status: trialDays ? 'trialing' : 'active', cancel_at_period_end: false,
      metadata: form.metadata ?? {}, trial_end: trialDays ? start + trialDays * DAY : null, ended_at: null, created: start,
    });
    emit('customer.subscription.created', subscription);

    const invoice = (reason: string, total: number) => save('in', {
      object: 'invoice', customer: customer.id, currency: price.currency, amount_due: total, amount_paid: 0, billing_reason: reason, status: 'draft', attempt_count: 0,
      metadata: {}, parent: { type: 'subscription_details', subscription_details: { subscription: subscription.id, metadata: subscription.metadata } },
    });
    const update = (status: string) => {
      if (subscription.status === status) return;
      subscription.status = status;
      emit('customer.subscription.updated', subscription);
    };
    /** Collects the invoice. After three failed retries the subscription is canceled, one of the settings of Stripe. */
    const collect = (bill: ReturnType<typeof invoice>, at: number, retries: number[]) => {
      if (subscription.status === 'canceled') return;
      bill.attempt_count++;
      bill.status = 'open';
      const method = (customer.invoice_settings as Form | undefined)?.default_payment_method;
      if (bill.amount_due > 0 && objects.get(String(method))?.token === FAILS_ON_CUSTOMER) {
        emit('invoice.payment_failed', bill);
        update('past_due');
        const [days, ...rest] = retries;
        if (days === undefined) cancelSubscription(subscription);
        else timeline?.schedule(at + days * DAY, () => collect(bill, at + days * DAY, rest));
        return;
      }
      Object.assign(bill, { status: 'paid', amount_paid: bill.amount_due });
      emit('invoice.paid', bill);
      update('active');
    };
    const renew = (at: number) => {
      if (subscription.status === 'canceled') return;
      const bill = invoice('subscription_cycle', amount);
      timeline!.schedule(at + 3600, () => collect(bill, at + 3600, [3, 5, 7]));
      timeline!.schedule(nextMonth(at), () => renew(nextMonth(at)));
    };

    collect(invoice('subscription_create', trialDays ? 0 : amount), start, []);
    if (trialDays) {
      subscription.status = 'trialing';
      timeline?.schedule(start + (trialDays - 3) * DAY, () => emit('customer.subscription.trial_will_end', subscription));
    }
    timeline?.schedule(trialDays ? start + trialDays * DAY : nextMonth(start), () => renew(trialDays ? start + trialDays * DAY : nextMonth(start)));
    return subscription;
  }

  function cancelSubscription(subscription: Json): Json {
    Object.assign(subscription, { status: 'canceled', ended_at: realNow() });
    emit('customer.subscription.deleted', subscription);
    return subscription;
  }

  function advanceClock(id: string, form: Form): Json {
    const timeline = timelines.get(id);
    if (!timeline) return get(id);
    const { clock } = timeline;
    const target = amountOf(form.frozen_time);
    if (target <= clock.frozen_time) throw invalidRequest('The clock can only move forward');
    if (target > nextMonth(nextMonth(clock.frozen_time))) throw invalidRequest('You can only advance a test clock two billing intervals at a time');
    clock.status = 'advancing';
    const answer = { ...clock };
    setTimeout(() => {
      timeline.advance(target);
      clock.status = 'ready';
    }, ASYNC_MS);
    return answer;
  }

  function deleteClock(id: string): Json {
    get(id);
    objects.delete(id);
    timelines.delete(id);
    const customers = [...objects.values()].filter((o) => o.object === 'customer' && o.test_clock === id).map((o) => o.id);
    for (const o of objects.values()) {
      if (o.object === 'subscription' && customers.includes(String(o.customer)) && o.status !== 'canceled') cancelSubscription(o);
    }
    customers.forEach((customer) => objects.delete(customer));
    return { id, object: 'test_helpers.test_clock', deleted: true };
  }

  // --- HTTP ---
  type Handler = (form: Form, id: string) => Json;
  const routes: [method: string, path: RegExp, handler: Handler][] = [
    ['POST', /^\/v1\/payment_intents$/, createPayment],
    ['POST', /^\/v1\/refunds$/, createRefund],
    ['POST', /^\/v1\/checkout\/sessions$/, (form) => save('cs_test', { object: 'checkout.session', mode: form.mode, status: 'open', metadata: form.metadata ?? {} })],
    ['POST', /^\/v1\/checkout\/sessions\/(\w+)\/expire$/, (_form, id) => {
      const session = Object.assign(get(id), { status: 'expired' });
      emit('checkout.session.expired', session);
      return session;
    }],
    ['POST', /^\/v1\/customers$/, (form) => {
      const method = save('pm', { object: 'payment_method', token: form.payment_method });
      return save('cus', { object: 'customer', test_clock: form.test_clock ?? null, metadata: form.metadata ?? {}, invoice_settings: { default_payment_method: method.id } });
    }],
    ['POST', /^\/v1\/customers\/(\w+)$/, (form, id) => Object.assign(get(id), form)],
    ['POST', /^\/v1\/payment_methods\/(\w+)\/attach$/, (form, id) => save('pm', { object: 'payment_method', token: id, customer: form.customer })],
    ['POST', /^\/v1\/prices$/, (form) => save('price', { object: 'price', currency: form.currency, unit_amount: amountOf(form.unit_amount), metadata: form.metadata ?? {} })],
    ['POST', /^\/v1\/coupons$/, (form) => save('co', { object: 'coupon', percent_off: Number(form.percent_off), duration: form.duration })],
    ['POST', /^\/v1\/subscriptions$/, createSubscription],
    ['POST', /^\/v1\/subscriptions\/(\w+)$/, (form, id) => {
      const subscription = Object.assign(get(id), { cancel_at_period_end: form.cancel_at_period_end === 'true' });
      emit('customer.subscription.updated', subscription);
      return subscription;
    }],
    ['DELETE', /^\/v1\/subscriptions\/(\w+)$/, (_form, id) => cancelSubscription(get(id))],
    ['POST', /^\/v1\/test_helpers\/test_clocks$/, (form) => {
      const clock = save('clock', {
        object: 'test_helpers.test_clock' as const, name: String(form.name ?? ''), frozen_time: amountOf(form.frozen_time), status: 'ready' as const, livemode: false as const,
      });
      timelines.set(clock.id, new Timeline(clock));
      return clock;
    }],
    ['GET', /^\/v1\/test_helpers\/test_clocks\/(\w+)$/, (_form, id) => get(id)],
    ['POST', /^\/v1\/test_helpers\/test_clocks\/(\w+)\/advance$/, (form, id) => advanceClock(id, form)],
    ['DELETE', /^\/v1\/test_helpers\/test_clocks\/(\w+)$/, (_form, id) => deleteClock(id)],
    ['GET', /^\/v1\/events$/, (form) => {
      const types = Object.values((form.types ?? {}) as Form);
      return { object: 'list', has_more: false, url: '/v1/events', data: events.filter((e) => !types.length || types.includes(String(e.type))).slice(0, 100) };
    }],
  ];

  function handle(method: string, path: string, form: Form): { status: number; body: Json } {
    try {
      for (const [verb, pattern, handler] of routes) {
        const match = verb === method ? pattern.exec(path) : null;
        // A copy: the answer must not change if the object does.
        if (match) return { status: 200, body: structuredClone(handler(form, match[1] ?? '')) };
      }
      throw new StripeError(404, { type: 'invalid_request_error', message: `The simulator does not know ${method} ${path}` });
    } catch (error) {
      if (error instanceof StripeError) return { status: error.status, body: { error: structuredClone(error.body) } };
      throw error;
    }
  }

  const isTestKey = (header: string | undefined) => /^Bearer (sk|rk)_test_\w+$/.test(header ?? '') && !header?.endsWith('_rejected');
  app.removeAllContentTypeParsers();
  app.addContentTypeParser('*', { parseAs: 'string' }, (_request, body, done) => done(null, body));

  app.all('/v1/*', async (request, reply) => {
    const { pathname, search } = new URL(request.url, 'http://simulator');
    faults.requests.push(`${request.method} ${pathname}`);
    if (!isTestKey(request.headers.authorization)) {
      return reply.status(401).send({ error: { type: 'invalid_request_error', message: 'Invalid API Key provided' } });
    }
    const body = typeof request.body === 'string' ? request.body : '';
    const key = request.headers['idempotency-key'];
    const signature = `${request.method} ${pathname} ${body}`;
    const previous = typeof key === 'string' ? answers.get(key) : undefined;
    if (previous && previous.request !== signature) {
      return reply.status(400).send({ error: { type: 'idempotency_error', message: 'Keys for idempotent requests can only be used with the same parameters' } });
    }
    const answer = previous ?? handle(request.method, pathname, parseForm(body || search.slice(1)));
    if (typeof key === 'string') answers.set(key, { request: signature, ...answer });
    return reply.status(answer.status).send(answer.body);
  });

  /** For the simulated CLI: one event per line, for as long as the connection is open. */
  app.get('/_simulator/listen', (request, reply) => {
    if (!isTestKey(request.headers.authorization)) return reply.status(401).send({});
    const { events: wanted = '' } = request.query as { events?: string };
    reply.hijack();
    reply.raw.writeHead(200, { 'Content-Type': 'application/x-ndjson' }).flushHeaders();
    const listener: Listener = { types: new Set(wanted.split(',')), send: (event) => void reply.raw.write(`${JSON.stringify(event)}\n`) };
    listeners.add(listener);
    request.raw.once('close', () => listeners.delete(listener));
  });
  app.get('/_simulator/health', async () => ({ ok: true }));

  return { app, faults };
}
