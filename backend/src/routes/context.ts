import type { Repositories } from '../db/repositories.ts';
import type { SecretStore } from '../db/secretStore.ts';
import type { DeliveryEngine } from '../delivery/engine.ts';
import type { Reach } from '../runner/preflight.ts';
import type { Runner } from '../runner/runner.ts';
import type { Sources } from '../sources/index.ts';
import type { ListenerSupervisor } from '../stripe/listener.ts';

/** What the routes need. app.ts builds it, tests replace parts of it. */
export interface Context {
  repositories: Repositories;
  secrets: SecretStore;
  sources: Sources;
  engine: DeliveryEngine;
  listeners: ListenerSupervisor;
  runner: Runner;
  reach: Reach;
  /** True when Stripe is the local simulator. Screen and evidence must say so. */
  simulated: boolean;
}
