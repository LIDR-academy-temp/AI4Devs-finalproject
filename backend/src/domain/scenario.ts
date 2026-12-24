import { z } from 'zod';
import { Expectation } from '../checker/schema.ts';

export const Category = z.enum(['positive', 'negative', 'edge', 'reliability', 'security']);
export type Category = z.infer<typeof Category>;

export const SignatureMode = z.enum(['valid', 'invalid', 'missing', 'expired']);
export type SignatureMode = z.infer<typeof SignatureMode>;

const Data = z.record(z.string(), z.unknown()).default({});

const Source = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('fixture'),
    events: z.array(z.string()).min(1),
    /** 'first_unsubscribed' sends only the first listed type the platform is not subscribed to. */
    pick: z.enum(['all', 'first_unsubscribed']).default('all'),
    data: Data,
  }),
  z.strictObject({ type: z.literal('sandbox'), recipe: z.string(), data: Data }),
  z.strictObject({
    type: z.literal('clock'),
    recipe: z.string(),
    data: Data,
    startDate: z.iso.date().nullable().default(null),
    advanceDays: z.number().int().min(1).max(365),
  }),
]);

export const DeliveryPlan = z.strictObject({
  signature: SignatureMode,
  copies: z.number().int().min(1).max(5),
  order: z.enum(['as_received', 'reverse']),
  delayMs: z.number().int().min(0).max(60_000),
});
export type DeliveryPlan = z.infer<typeof DeliveryPlan>;

export const ScenarioDefinition = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  category: Category,
  name: z.string().min(1),
  milestone: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  source: Source,
  delivery: DeliveryPlan,
  /** How long to wait for events to arrive. Fixture events are built at once, so they never wait. */
  timeoutMs: z.number().int().positive(),
  expectations: z.array(Expectation).min(1),
  limitation: z.string().nullable(),
});
export type ScenarioDefinition = z.infer<typeof ScenarioDefinition>;

/** The event types a scenario declares: what the platform must be subscribed to. */
export function eventTypes({ expectations }: Pick<ScenarioDefinition, 'expectations'>): string[] {
  return [...new Set(expectations.flatMap((e) => ('eventType' in e ? [e.eventType] : [])))];
}

/** What Stripe does after the last failed retry is a setting of the account, declared in the platform. */
export type DunningOutcome = 'canceled' | 'unpaid' | 'past_due';

/** Completes the scenario whose final event depends on that setting. */
export function forPlatform(definition: ScenarioDefinition, outcome: DunningOutcome): ScenarioDefinition {
  if (definition.source.type !== 'clock' || definition.source.recipe !== 'exhausted') return definition;
  const final: Expectation =
    outcome === 'canceled'
      ? { type: 'event_received', eventType: 'customer.subscription.deleted', count: 1 }
      : { type: 'event_field', eventType: 'customer.subscription.updated', path: 'status', equals: outcome };
  return { ...definition, expectations: [final, ...definition.expectations] };
}
