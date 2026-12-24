import type { Run } from '../db/runs.ts';
import type { ScenarioDefinition } from '../domain/scenario.ts';
import type { Listener } from '../stripe/listener.ts';

export interface ProducedEvent {
  id: string;
  type: string;
  /** Exact text to sign and send. It is never parsed and written again. */
  rawBody: string;
  /** Set if the ingest endpoint has already stored it. Otherwise the runner does. */
  storedId?: number;
}

export interface SourceContext {
  run: Pick<Run, 'id' | 'platformId' | 'createdAt'>;
  subscribedEvents: string[];
  now: Date;
  /** Only for the sources that use Stripe. The preflight has checked both. */
  apiKey?: string | undefined;
  listener: () => Listener;
}

/** Where the events of a run come from. */
export interface EventSource {
  /** Fails with an ApiError if the test data cannot be used by this scenario. */
  validate(definition: ScenarioDefinition): void;
  produce(definition: ScenarioDefinition, context: SourceContext): Promise<ProducedEvent[]>;
}
