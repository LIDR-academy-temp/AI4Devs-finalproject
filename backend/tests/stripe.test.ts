import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { HEALTHY, LAX_SIGNATURE, startWithStripe, until } from './support.ts';

// The whole path: SDK -> simulated Stripe -> CLI process -> ingest -> run -> receiver -> verdict.
let studio: Awaited<ReturnType<typeof startWithStripe>>;
beforeAll(async () => void (studio = await startWithStripe()));
afterAll(() => studio.close());
afterEach(() => studio.simulator.faults.notForwarded.clear());

type Delivery = { eventType: string; responseStatus: number };
type Check = { name: string; actual: string };
const run = async (scenarioId: string, overrides?: object) => (await studio.run({ platformId: HEALTHY, scenarioId, ...(overrides && { overrides }) }))[0];
const delivered = (r: { deliveries: Delivery[] }) => r.deliveries.map((d) => d.eventType);

describe('what a run leaves behind', () => {
  it('the test data reaches Stripe and the event, and every request is recorded', async () => {
    const result = await run('pos-card', { data: { amount: 777, metadata: { order: 'A-1' } } });
    expect(result.apiCalls).toHaveLength(1);
    expect(result.apiCalls[0]).toMatchObject({ seq: 1, method: 'POST', path: '/v1/payment_intents', responseStatus: 200, requestBody: { amount: '777', 'metadata[order]': 'A-1' } });
    expect(result.apiCalls[0].idempotencyKey).toMatch(new RegExp(`^studio-${result.id}-\\d+-1$`));
    const { items } = (await studio.call('GET', `/api/events?runId=${result.id}&type=payment_intent.succeeded`)).body;
    expect(items[0]).toMatchObject({ origin: 'cli', signatureValid: true, payload: { data: { object: { amount: 777, metadata: { order: 'A-1' } } } } });
  });
  it('no key, signing secret or client secret in API, database or evidence', async () => {
    const result = await run('pos-card');
    const texts = [JSON.stringify(result), JSON.stringify(studio.db.prepare('SELECT * FROM api_calls').all()), JSON.stringify((await studio.call('GET', '/api/events')).body)];
    for (const format of ['md', 'json']) texts.push((await studio.app.inject(`/api/evidence?format=${format}&runId=${result.id}`)).body);
    texts.push((await studio.call('GET', `/api/platforms/${HEALTHY}/listener`)).text);
    expect(texts.join('\n')).not.toMatch(/sk_test_\w|whsec_\w|_secret_simulated/);
    expect(texts[1]).toContain('\\"client_secret\\":\\"***\\"'); // the value was there, and it was removed
  });
  it('the evidence lists the requests, and says that Stripe was simulated', async () => {
    const result = await run('edge-refund-full');
    const md = (await studio.app.inject(`/api/evidence?format=md&runId=${result.id}`)).body;
    expect(md).toContain('Stripe was simulated on this machine');
    expect(md).toContain('1. `POST /v1/payment_intents` → 200\n2. `POST /v1/refunds` → 200');
  });
  it('the test clock is deleted, and what the deletion causes is not delivered', async () => {
    const result = await run('pos-renewal', { clock: { startDate: '2027-01-31' } });
    expect(result.testClockId).toMatch(/^clock_/);
    expect(studio.simulator.faults.requests).toContain(`DELETE /v1/test_helpers/test_clocks/${result.testClockId}`);
    const canceled = () => studio.context.repositories.events.unassignedSince(HEALTHY, 0).filter((e) => e.type === 'customer.subscription.deleted');
    await until(() => canceled().length > 0);
    expect(delivered(result)).toEqual(['invoice.paid', 'invoice.paid']);
  });
});

describe('the verdict is about the receiver, not about the setup', () => {
  it('a receiver that answers 500 to a real event fails', async () => {
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { receiverUrl: `${studio.base}/broken_500` });
    const result = await run('pos-card');
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { receiverUrl: `${studio.base}/healthy` });
    expect([result.status, result.checks.find((c: Check) => c.name === 'response_status').actual]).toEqual(['failed', '500']);
  });
  it('EVENT_NOT_FORWARDED: Stripe has the event, the CLI did not bring it', async () => {
    studio.shorten('neg-refused', 400);
    studio.simulator.faults.notForwarded.add('payment_intent.payment_failed');
    const result = await run('neg-refused');
    expect([result.status, result.errorCode, delivered(result)]).toEqual(['error', 'EVENT_NOT_FORWARDED', []]);
  });
  it('EVENT_NOT_CREATED: the test data does not provoke the event', async () => {
    studio.shorten('pos-card', 400);
    expect(await run('pos-card', { data: { payment_method: 'pm_card_visa_chargeDeclinedInsufficientFunds' } })).toMatchObject({ status: 'error', errorCode: 'EVENT_NOT_CREATED' });
    studio.shorten('pos-card', 30_000);
  });
  it('SETUP_MISMATCH: the event arrives with another value', async () => {
    studio.shorten('edge-refund-partial', 400);
    expect(await run('edge-refund-partial', { data: { refund_amount: 4900 } })).toMatchObject({ status: 'error', errorCode: 'SETUP_MISMATCH' });
  });
  it('STRIPE_ERROR: Stripe rejects the request', async () => {
    const result = await run('pos-card', { data: { payment_method: 'pm_nope' } });
    expect(result).toMatchObject({ status: 'error', errorCode: 'STRIPE_ERROR', errorMessage: expect.stringContaining('No such PaymentMethod') });
  });
  it('EVENT_NOT_SUBSCRIBED: the platform does not listen to the event', async () => {
    const { body } = await studio.call('GET', '/api/platforms');
    const { subscribedEvents } = body.find((p: { id: number }) => p.id === HEALTHY);
    const ready = () => until(() => studio.context.listeners.get(HEALTHY).state === 'ready');
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { subscribedEvents: ['invoice.paid'] });
    await ready(); // changing the events restarts the listener
    expect(await run('pos-card')).toMatchObject({ status: 'error', errorCode: 'EVENT_NOT_SUBSCRIBED' });
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { subscribedEvents });
    await ready();
  });
  it('LISTENER_NOT_READY: the CLI dies in the middle of the run', async () => {
    studio.simulator.faults.notForwarded.add('payment_intent.succeeded');
    const running = run('pos-card');
    await until(() => studio.context.repositories.runs.list({ status: 'running' }, 1).length === 1);
    await new Promise((resolve) => setTimeout(resolve, 200));
    studio.context.listeners.stop(HEALTHY);
    expect(await running).toMatchObject({ status: 'error', errorCode: 'LISTENER_NOT_READY' });
    await studio.call('POST', `/api/platforms/${HEALTHY}/listener`, { action: 'start' });
    await until(() => studio.context.listeners.get(HEALTHY).state === 'ready');
  });
});

describe('platform and listener', () => {
  it('activity that no run caused is stored, but never delivered', async () => {
    const before = studio.context.repositories.events.lastId();
    await fetch(`${studio.simulator.app.listeningOrigin}/v1/payment_intents`, {
      method: 'POST', headers: { Authorization: 'Bearer sk_test_simulated' }, body: 'amount=100&currency=usd&payment_method=pm_card_visa',
    });
    await until(() => studio.context.repositories.events.unassignedSince(HEALTHY, before).some((e) => e.type === 'payment_intent.succeeded'));
    const { items } = (await studio.call('GET', '/api/events?unassigned=true&type=payment_intent.succeeded')).body;
    expect(items[0]).toMatchObject({ runId: null, deliveries: [] });
  });
  it('a platform can sign with the secret of the CLI', async () => {
    const { body } = await studio.call('POST', '/api/platforms', {
      name: 'CLI secret', receiverUrl: `${studio.base}/healthy`, apiKey: 'sk_test_other', secretSource: 'cli', subscribedEvents: ['payment_intent.succeeded'],
    });
    await until(() => studio.context.listeners.get(body.id).state === 'ready');
    const [result] = await studio.run({ platformId: body.id, scenarioId: 'sec-valid' });
    // The demo receiver has another secret, so it answers 400: the signature is made with the one of the CLI.
    expect([result.status, result.deliveries[0].responseStatus]).toEqual(['failed', 400]);
    await studio.call('PATCH', `/api/platforms/${body.id}`, { archived: true });
    expect(studio.context.listeners.get(body.id).state).toBe('stopped');
  });
  it('a rejected key ends as INVALID_KEY, and changing it forgets the old secret', async () => {
    await studio.call('PATCH', `/api/platforms/${LAX_SIGNATURE}`, { apiKey: 'sk_test_simulated' });
    await until(() => studio.context.listeners.get(LAX_SIGNATURE).state === 'ready');
    expect(studio.secrets.get(LAX_SIGNATURE).listenerSecret).toBeDefined();
    await studio.call('PATCH', `/api/platforms/${LAX_SIGNATURE}`, { apiKey: 'sk_test_rejected' });
    await until(() => studio.context.listeners.get(LAX_SIGNATURE).state === 'failed');
    expect(studio.secrets.get(LAX_SIGNATURE).listenerSecret).toBeUndefined();
    const preflight = (await studio.call('GET', `/api/platforms/${LAX_SIGNATURE}/preflight?scenarioId=pos-card`)).body;
    expect(preflight.checks[1]).toMatchObject({ name: 'listener', ok: false, hint: expect.stringContaining('rejected the key') });
  });
});
