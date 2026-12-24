import { describe, expect, it } from 'vitest';
import { eventTypes, forPlatform } from '../src/domain/scenario.ts';
import { belongsTo } from '../src/sources/linking.ts';
import { clockRecipes, clockSteps, sandboxRecipes } from '../src/stripe/recipes.ts';
import { scenarios } from './support.ts';

describe('belongsTo', () => {
  const REF = 'studio-7-1000';
  const created = new Set(['pi_1', 'cus_1']);
  it.each([
    ['its metadata names the run', { id: 'pi_9', metadata: { run_id: REF } }, true],
    ['its metadata names another run, even if it refers to our customer', { customer: 'cus_1', metadata: { run_id: 'studio-8-1000' } }, false],
    ['an invoice, by the metadata of its subscription', { parent: { subscription_details: { metadata: { run_id: REF } } } }, true],
    ['a dispute without metadata, by its payment', { id: 'dp_1', charge: 'ch_5', payment_intent: 'pi_1', metadata: {} }, true],
    ['an invoice, by its customer', { id: 'in_1', customer: 'cus_1', metadata: {} }, true],
    ['a reference that comes expanded', { payment_intent: { id: 'pi_1' } }, true],
    ['the created object itself', { id: 'pi_1' }, true],
    ['the activity of somebody else', { id: 'pi_2', customer: 'cus_2', metadata: {} }, false],
    ['null references', { id: 'pi_2', customer: null, payment_intent: null, parent: null }, false],
    ['something that is not an object', null, false],
  ])('%s', (_case, object, expected) => expect(belongsTo(object, REF, created)).toBe(expected));
});

describe('clockSteps', () => {
  const DAY = 86_400;
  it('stops at the date, and again when the invoice is finalized', () => expect(clockSteps(0, 31)).toEqual([31 * DAY, 31 * DAY + 7200]));
  it('never advances more than two billing periods at once', () => {
    const steps = clockSteps(1000, 365);
    expect(steps.at(-1)).toBe(1000 + 365 * DAY + 7200);
    steps.reduce((previous, step) => (expect(step - previous).toBeLessThanOrEqual(56 * DAY), expect(step).toBeGreaterThan(previous), step), 1000);
  });
});

describe('the data of a recipe', () => {
  const card = { amount: 100, currency: 'usd', payment_method: 'pm_card_visa' };
  const accepts = (recipe: { data: { safeParse(value: unknown): { success: boolean } } } | undefined, data: object) => recipe!.data.safeParse(data).success;
  it('accepts a test payment method and own metadata', () => expect(accepts(sandboxRecipes.payment, { ...card, metadata: { order: '1' } })).toBe(true));
  it.each([
    ['a card number', { payment_method: '4242424242424242' }], ['an unknown field', { typo: 1 }], ['a negative amount', { amount: -1 }], ['an uppercase currency', { currency: 'USD' }],
  ])('rejects %s', (_case, change) => expect(accepts(sandboxRecipes.payment, { ...card, ...change })).toBe(false));
  it('rejects a refund larger than the payment', () => {
    expect(accepts(sandboxRecipes.refund, { ...card, refund_amount: 101 })).toBe(false);
    expect(accepts(sandboxRecipes.refund, { ...card, refund_amount: 100 })).toBe(true);
  });
  it('a billing recipe has a default card', () => expect(accepts(clockRecipes.renewal, { amount: 100, currency: 'usd' })).toBe(true));
});

describe('forPlatform', () => {
  const exhausted = scenarios.find((s) => s.id === 'neg-exhausted')!;
  it('the final event of the exhausted retries depends on the platform', () => {
    expect(eventTypes(forPlatform(exhausted, 'canceled'))).toContain('customer.subscription.deleted');
    expect(forPlatform(exhausted, 'unpaid').expectations[0]).toMatchObject({ eventType: 'customer.subscription.updated', equals: 'unpaid' });
  });
  it('leaves the other scenarios as they are', () => {
    for (const s of scenarios.filter((s) => s !== exhausted)) expect(forPlatform(s, 'unpaid')).toBe(s);
  });
});
