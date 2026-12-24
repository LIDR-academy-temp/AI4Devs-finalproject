import type Stripe from 'stripe';
import { evaluate } from '../checker/evaluate.ts';
import type { Repositories } from '../db/repositories.ts';
import type { StoredEvent } from '../db/events.ts';
import { invalid, RunError } from '../domain/errors.ts';
import { eventTypes, type ScenarioDefinition } from '../domain/scenario.ts';
import { stripeClient, toRunError } from '../stripe/client.ts';
import { clockRecipes, sandboxRecipes } from '../stripe/recipes.ts';
import { belongsTo } from './linking.ts';
import type { EventSource, ProducedEvent, SourceContext } from './types.ts';

const POLL_MS = 100;

/**
 * Creates objects in Stripe and waits for their events, which arrive by the ingest endpoint.
 * It serves both sources: "clock" is "sandbox" plus a test clock.
 */
export function stripeSource({ runs, events }: Repositories, baseUrl?: string): EventSource {
  function find<T>(recipes: Record<string, T>, name: string): T {
    const recipe = recipes[name];
    if (!recipe) throw new Error(`There is no recipe "${name}"`);
    return recipe;
  }

  async function produce(definition: ScenarioDefinition, { run, apiKey, listener }: SourceContext): Promise<ProducedEvent[]> {
    const { source } = definition;
    if (source.type === 'fixture' || apiKey === undefined) throw new Error('The preflight must run first');
    // Unique even if the database is deleted and the run numbers start again:
    // Stripe remembers idempotency keys for a day, and other people may share the sandbox.
    const ref = `studio-${run.id}-${Date.parse(run.createdAt)}`;
    const created = new Set<string>();
    const since = events.lastId();
    let clockId: string | undefined;

    const stripe = stripeClient({
      apiKey,
      baseUrl,
      onCall(call) {
        runs.saveApiCall(run.id, call);
        const body = call.responseBody as { id?: string; error?: { payment_intent?: { id: string } } } | null;
        // A declined payment is created too, and comes inside the error.
        const id = body?.id ?? body?.error?.payment_intent?.id;
        if (call.method !== 'GET' && id) created.add(id);
      },
    });

    /** An event can arrive before the request that caused it returns, so linking is done here and not on arrival. */
    const linked = (): StoredEvent[] => {
      for (const event of events.unassignedSince(run.platformId, since)) {
        if (belongsTo(objectOf(event), ref, created)) events.assign(event.id, run.id);
      }
      return events.list({ runId: run.id, limit: 100 }).toReversed();
    };

    const context = { stripe, ref };
    try {
      if (source.type === 'sandbox') await find(sandboxRecipes, source.recipe).run(context, source.data);
      else {
        const onClock = (id: string) => {
          clockId = id;
          runs.setTestClock(run.id, id);
        };
        const { startDate, advanceDays } = source;
        await find(clockRecipes, source.recipe).run({ ...context, startDate, advanceDays, timeoutMs: definition.timeoutMs, onClock }, source.data);
      }
      const arrived = await waitFor(definition, linked, listener, stripe, (object) => belongsTo(object, ref, created));
      // The rest of what the run caused is stored, but only what the scenario declares is delivered.
      const declared = eventTypes(definition);
      return arrived
        .filter((event) => declared.includes(event.type))
        .map((event) => ({ id: event.stripeEventId, type: event.type, rawBody: event.rawBody, storedId: event.id }));
    } catch (error) {
      throw toRunError(error);
    } finally {
      // Deleting the clock also deletes its customer. A failure here must not change the verdict.
      if (clockId) await stripe.testHelpers.testClocks.del(clockId).catch(() => {});
    }
  }

  return {
    validate({ source }) {
      if (source.type === 'fixture') throw new Error('A fixture does not use Stripe');
      const { data } = source.type === 'clock' ? find(clockRecipes, source.recipe) : find(sandboxRecipes, source.recipe);
      const result = data.safeParse(source.data);
      if (result.success) return;
      const { path, message } = result.error.issues[0]!;
      throw invalid(path.length ? `"${path.join('.')}" is not valid: ${message}` : message);
    },
    produce,
  };
}

async function waitFor(
  { expectations, timeoutMs }: ScenarioDefinition,
  linked: () => StoredEvent[],
  listener: SourceContext['listener'],
  stripe: Stripe,
  isOurs: (object: unknown) => boolean,
): Promise<StoredEvent[]> {
  const setup = expectations.filter((e) => 'eventType' in e);
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const arrived = linked();
    const { checks } = evaluate(setup, { events: arrived.map((e) => ({ type: e.type, object: objectOf(e) })), deliveries: [] });
    if (checks.every((c) => c.passed)) return arrived;

    if (listener().state !== 'ready') {
      throw new RunError('LISTENER_NOT_READY', 'The Stripe CLI stopped listening during the run, so events may be lost');
    }
    if (Date.now() > deadline) {
      const missing = [...new Set(setup.map((e) => e.eventType))].filter((type) => !arrived.some((e) => e.type === type));
      // Every type arrived, but with other values: the checker explains which.
      if (missing.length === 0) return arrived;
      const { data } = await stripe.events.list({ types: missing, limit: 100 });
      const exists = data.some((event) => isOurs(event.data.object));
      throw exists
        ? new RunError('EVENT_NOT_FORWARDED', `Stripe created ${missing.join(', ')}, but the CLI did not forward it in ${timeoutMs / 1000} s`)
        : new RunError('EVENT_NOT_CREATED', `Stripe did not create ${missing.join(', ')}: check the test data of the scenario`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

const objectOf = (event: StoredEvent): unknown => JSON.parse(event.rawBody).data?.object;
