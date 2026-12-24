import type { Repositories } from '../db/repositories.ts';
import type { ScenarioDefinition } from '../domain/scenario.ts';
import { fixtureSource, type Fixture } from './fixture.ts';
import { stripeSource } from './stripe.ts';
import type { EventSource } from './types.ts';

export type Sources = Record<ScenarioDefinition['source']['type'], EventSource>;

export function eventSources(fixtures: Map<string, Fixture>, repositories: Repositories, stripeUrl?: string): Sources {
  const stripe = stripeSource(repositories, stripeUrl);
  return { fixture: fixtureSource(fixtures), sandbox: stripe, clock: stripe };
}
