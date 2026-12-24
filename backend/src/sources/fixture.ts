import { randomBytes } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { invalid, RunError } from '../domain/errors.ts';
import type { ScenarioDefinition } from '../domain/scenario.ts';
import type { EventSource } from './types.ts';

const Fixture = z.strictObject({
  type: z.string(),
  apiVersion: z.string(),
  origin: z.string(),
  /** Which fields of the object each override changes. */
  overrides: z.record(z.string(), z.array(z.string())),
  object: z.record(z.string(), z.unknown()),
});
export type Fixture = z.infer<typeof Fixture>;

const OverrideValue: Record<string, z.ZodType> = {
  amount: z.number().int().positive(),
  currency: z.string().regex(/^[a-z]{3}$/, 'use a lowercase 3-letter code'),
  metadata: z.record(z.string(), z.string()),
};

export function loadFixtures(dir: string): Map<string, Fixture> {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  return new Map(
    files.map((file) => {
      const parsed = Fixture.safeParse(JSON.parse(readFileSync(join(dir, file), 'utf8')));
      if (!parsed.success) throw new Error(`${file}: ${z.prettifyError(parsed.error)}`);
      return [parsed.data.type, parsed.data];
    }),
  );
}

/** Builds events from stored samples. Needs no Stripe key and no network. */
export function fixtureSource(fixtures: Map<string, Fixture>): EventSource {
  const get = (type: string): Fixture => {
    const fixture = fixtures.get(type);
    if (!fixture) throw new RunError('SETUP_MISMATCH', `There is no fixture for ${type}`);
    return fixture;
  };

  return {
    validate(definition) {
      const source = fixtureOf(definition);
      const supported = new Set(source.events.flatMap((type) => Object.keys(get(type).overrides)));
      for (const [name, value] of Object.entries(source.data)) {
        const schema = OverrideValue[name];
        if (!schema || !supported.has(name)) {
          throw invalid(`"${name}" cannot be changed in ${definition.id}. Allowed: ${[...supported].join(', ') || 'nothing'}`);
        }
        const result = schema.safeParse(value);
        if (!result.success) throw invalid(`"${name}" is not valid: ${result.error.issues[0]?.message}`);
      }
    },

    async produce(definition, { subscribedEvents, now }) {
      const source = fixtureOf(definition);
      const types = source.pick === 'all' ? source.events : source.events.filter((t) => !subscribedEvents.includes(t)).slice(0, 1);
      if (types.length === 0) {
        throw new RunError('SETUP_MISMATCH', `The platform is subscribed to every candidate type: ${source.events.join(', ')}`);
      }
      // New IDs on every run: a receiver that remembers events must not mistake a second run for a duplicate.
      const suffix = randomBytes(12).toString('hex');
      return types.map((type, index) => {
        const fixture = get(type);
        // Events of one run are a minute apart, so "created" tells their real order even if they are sent reversed.
        const created = Math.floor(now.getTime() / 1000) - (types.length - 1 - index) * 60;
        const object = fill(fixture.object, suffix, created) as Record<string, unknown>;
        for (const [name, value] of Object.entries(source.data)) {
          for (const path of fixture.overrides[name] ?? []) write(object, path, value);
        }
        const id = `evt_${suffix}${index + 1}`;
        const event = {
          id,
          object: 'event',
          api_version: fixture.apiVersion,
          created,
          data: { object },
          livemode: false,
          pending_webhooks: 1,
          request: { id: null, idempotency_key: null },
          type,
        };
        return { id, type, rawBody: JSON.stringify(event, null, 2) };
      });
    },
  };
}

function fixtureOf(definition: ScenarioDefinition) {
  if (definition.source.type !== 'fixture') throw new Error(`${definition.id} is not a fixture scenario`);
  return definition.source;
}

/** Replaces "$id" inside texts, and "$now" or "$now+30d" by a timestamp. */
function fill(value: unknown, suffix: string, now: number): unknown {
  if (typeof value === 'string') {
    const time = /^\$now(?:([+-]\d+)d)?$/.exec(value);
    return time ? now + Number(time[1] ?? 0) * 86_400 : value.replaceAll('$id', suffix);
  }
  if (Array.isArray(value)) return value.map((item) => fill(item, suffix, now));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, suffix, now)]));
  }
  return value;
}

function write(object: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  const last = keys.pop()!;
  const parent = keys.reduce<Record<string, unknown>>((node, key) => node[key] as Record<string, unknown>, object);
  parent[last] = value;
}
