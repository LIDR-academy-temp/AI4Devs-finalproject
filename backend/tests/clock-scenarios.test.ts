import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HEALTHY, startWithStripe } from './support.ts';

let studio: Awaited<ReturnType<typeof startWithStripe>>;
beforeAll(async () => void (studio = await startWithStripe()));
afterAll(() => studio.close());

describe('every test clock scenario passes against the healthy receiver', () => {
  it.each([
    ['pos-trial', ['invoice.paid', 'customer.subscription.trial_will_end', 'invoice.paid']],
    ['pos-renewal', ['invoice.paid', 'invoice.paid']],
    ['pos-comped', ['invoice.paid', 'invoice.paid']],
    ['neg-pastdue', ['invoice.payment_failed', 'customer.subscription.updated']],
    ['neg-exhausted', ['invoice.payment_failed', 'invoice.payment_failed', 'invoice.payment_failed', 'invoice.payment_failed', 'customer.subscription.deleted']],
  ])('%s', async (scenarioId, types) => {
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId });
    expect([run.status, run.errorCode, run.errorMessage]).toEqual(['passed', null, null]);
    expect(run.deliveries.map((d: { eventType: string }) => d.eventType)).toEqual(types);
  });
});
