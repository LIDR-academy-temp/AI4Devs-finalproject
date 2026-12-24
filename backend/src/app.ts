import Fastify, { type FastifyInstance } from 'fastify';
import { config } from './config.ts';
import type { Db } from './db/connection.ts';
import { createRepositories } from './db/repositories.ts';
import type { SecretStore } from './db/secretStore.ts';
import { deliveryEngine } from './delivery/engine.ts';
import { httpPost, type Post } from './delivery/httpClient.ts';
import { ApiError } from './domain/errors.ts';
import { redact } from './evidence/redact.ts';
import type { Context } from './routes/context.ts';
import { eventRoutes } from './routes/events.ts';
import { evidenceRoutes } from './routes/evidence.ts';
import { ingestRoutes } from './routes/ingest.ts';
import { platformRoutes } from './routes/platforms.ts';
import { runRoutes } from './routes/runs.ts';
import { scenarioRoutes } from './routes/scenarios.ts';
import { tcpReach, type Reach } from './runner/preflight.ts';
import { runner } from './runner/runner.ts';
import type { Fixture } from './sources/fixture.ts';
import { eventSources } from './sources/index.ts';
import { listenerSupervisor } from './stripe/listener.ts';

export interface AppOptions {
  db: Db;
  secrets: SecretStore;
  fixtures: Map<string, Fixture>;
  post?: Post;
  reach?: Reach;
  /** URL of the simulated Stripe. Undefined: the real one. */
  simulatedStripe?: string | undefined;
  stripeCli?: string[];
  retryMs?: number[];
  /** Where the CLI finds this API. */
  selfUrl?: () => string;
}

export function buildApp(options: AppOptions): { app: FastifyInstance; context: Context } {
  const { simulatedStripe, selfUrl = () => `http://${config.host}:${config.port}` } = options;
  const repositories = createRepositories(options.db);
  const listeners = listenerSupervisor({
    command: options.stripeCli ?? config.stripeCli,
    forwardUrl: (platformId) => `${selfUrl()}/ingest/stripe/${platformId}`,
    onSecret: (platformId, listenerSecret) => options.secrets.set(platformId, { listenerSecret }),
    ...(simulatedStripe && { env: { STUDIO_SIMULATED_STRIPE: simulatedStripe } }),
    ...(options.retryMs && { retryMs: options.retryMs }),
  });
  const shared = {
    repositories,
    secrets: options.secrets,
    sources: eventSources(options.fixtures, repositories, simulatedStripe),
    engine: deliveryEngine(options.post ?? httpPost()),
    listeners,
    reach: options.reach ?? tcpReach,
    simulated: simulatedStripe !== undefined,
  };
  shared.repositories.runs.closeInterrupted();
  const context: Context = { ...shared, runner: runner(shared) };

  const app = Fastify();
  app.addHook('onClose', async () => listeners.stopAll());
  app.addHook('onRequest', async (request) => {
    if (!isLocal(request.headers.host, request.headers.origin)) {
      throw new ApiError(403, 'FORBIDDEN', 'This API only answers to the Studio running on this machine');
    }
  });
  app.setNotFoundHandler(() => {
    throw new ApiError(404, 'NOT_FOUND', 'Unknown route');
  });
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ApiError) {
      const { status, code, message, details } = error;
      return reply.status(status).send({ code, message: redact(message), ...(details && { details }) });
    }
    const { statusCode, message } = error as { statusCode?: number; message: string };
    if (statusCode && statusCode < 500) return reply.status(statusCode).send({ code: 'BAD_REQUEST', message: redact(message) });
    console.error(redact(String((error as Error).stack)));
    return reply.status(500).send({ code: 'INTERNAL', message: 'Unexpected error, see the backend log' });
  });
  for (const routes of [platformRoutes, scenarioRoutes, runRoutes, eventRoutes, evidenceRoutes, ingestRoutes]) routes(app, context);
  return { app, context };
}

/** Stops other web pages: a foreign Origin, or a foreign Host pointing to this machine (DNS rebinding). */
function isLocal(host = '', origin?: string): boolean {
  const name = host.replace(/:\d+$/, '');
  return ['127.0.0.1', 'localhost'].includes(name) && (origin === undefined || config.uiOrigins.includes(origin));
}
