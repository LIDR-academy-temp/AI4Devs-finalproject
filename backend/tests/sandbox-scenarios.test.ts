import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HEALTHY, startWithStripe } from './support.ts';

let studio: Awaited<ReturnType<typeof startWithStripe>>;
beforeAll(async () => void (studio = await startWithStripe()));
afterAll(() => studio.close());

describe('every sandbox scenario passes against the healthy receiver', () => {
  it.each([
    ['pos-card', ['payment_intent.succeeded']],
    ['pos-ach', ['payment_intent.processing', 'payment_intent.succeeded']],
    ['neg-refused', ['payment_intent.payment_failed']],
    ['neg-3ds', ['payment_intent.payment_failed']],
    ['neg-expired', ['checkout.session.expired']],
    ['edge-refund-partial', ['charge.refunded']],
    ['edge-refund-full', ['charge.refunded']],
    ['edge-dispute', ['charge.dispute.created']],
    ['edge-cancel-end', ['customer.subscription.updated']],
    ['edge-cancel-now', ['customer.subscription.deleted']],
  ])('%s', async (scenarioId, types) => {
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId });
    expect([run.status, run.errorCode, run.errorMessage]).toEqual(['passed', null, null]);
    expect(run.deliveries.map((d: { eventType: string }) => d.eventType)).toEqual(types);
  });
});
