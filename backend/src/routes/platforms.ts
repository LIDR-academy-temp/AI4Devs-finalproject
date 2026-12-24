import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Platform } from '../db/platforms.ts';
import { conflict, invalid, notFound } from '../domain/errors.ts';
import { forPlatform } from '../domain/scenario.ts';
import { assertReceiverUrl } from '../domain/receiverUrl.ts';
import { preflight } from '../runner/preflight.ts';
import { assertTestKey } from '../stripe/keyGuard.ts';
import type { Context } from './context.ts';
import { Id, parse } from './validation.ts';

const PlatformInput = z.strictObject({
  name: z.string().trim().min(1).optional(),
  receiverUrl: z.string().optional(),
  allowRemote: z.boolean().optional(),
  apiKey: z.string().optional(),
  secretSource: z.enum(['cli', 'manual']).optional(),
  signingSecret: z.string().regex(/^whsec_\S+$/, 'must start with whsec_').optional(),
  dunningOutcome: z.enum(['canceled', 'unpaid', 'past_due']).optional(),
  subscribedEvents: z.array(z.string().regex(/^[a-z0-9_.]+$/, 'is not an event type')).optional(),
  archived: z.boolean().optional(),
});
type PlatformInput = z.infer<typeof PlatformInput>;

export function platformRoutes(app: FastifyInstance, { repositories, secrets, listeners, reach, simulated }: Context) {
  const { platforms, runs, scenarios } = repositories;

  const find = (params: unknown): Platform => {
    const platform = platforms.find(parse(Id, params).id);
    if (!platform) throw notFound('Platform');
    return platform;
  };

  /** Applies the input over the current values and checks the result as a whole. */
  function merge(current: Omit<Platform, 'id'>, input: PlatformInput, hasSecret: boolean, id?: number): Omit<Platform, 'id'> {
    const next = {
      name: input.name ?? current.name,
      receiverUrl: input.receiverUrl ?? current.receiverUrl,
      allowRemote: input.allowRemote ?? current.allowRemote,
      secretSource: input.secretSource ?? current.secretSource,
      dunningOutcome: input.dunningOutcome ?? current.dunningOutcome,
      subscribedEvents: input.subscribedEvents ?? current.subscribedEvents,
      keyLast4: input.apiKey?.slice(-4) ?? current.keyLast4,
    };
    if (input.apiKey !== undefined) assertTestKey(input.apiKey);
    assertReceiverUrl(next.receiverUrl, next.allowRemote);
    if (next.secretSource === 'manual' && !input.signingSecret && !hasSecret) {
      throw invalid('signingSecret is required when secretSource is manual');
    }
    if (platforms.nameTaken(next.name, id)) throw conflict(`There is already a platform called "${next.name}"`);
    return next;
  }

  const saveSecrets = (id: number, { apiKey, signingSecret }: PlatformInput) => {
    if (apiKey || signingSecret) secrets.set(id, { ...(apiKey && { apiKey }), ...(signingSecret && { signingSecret }) });
  };

  const startListener = ({ id, subscribedEvents }: Platform) => {
    const { apiKey } = secrets.get(id);
    if (!apiKey) throw conflict('The listener needs the sandbox key of the platform');
    if (subscribedEvents.length === 0) throw conflict('Subscribe the platform to at least one event');
    return listeners.start({ platformId: id, apiKey, events: subscribedEvents });
  };

  app.get('/api/platforms', async () => platforms.list());

  app.post('/api/platforms', async (request, reply) => {
    const input = parse(PlatformInput.required({ name: true, receiverUrl: true }), request.body);
    const empty = { name: '', receiverUrl: '', allowRemote: false, keyLast4: null, secretSource: 'cli', dunningOutcome: 'canceled', subscribedEvents: [] } as const;
    const platform = platforms.create(merge({ ...empty, subscribedEvents: [] }, input, false));
    saveSecrets(platform.id, input);
    if (input.apiKey && platform.subscribedEvents.length > 0) startListener(platform);
    return reply.status(201).send(platform);
  });

  app.patch('/api/platforms/:id', async (request) => {
    const platform = find(request.params);
    const input = parse(PlatformInput, request.body);
    if (runs.hasActive(platform.id)) throw conflict('A run is active on this platform');
    const next = merge(platform, input, secrets.get(platform.id).signingSecret !== undefined, platform.id);
    const updated = platforms.update({ id: platform.id, ...next });
    const newKey = input.apiKey !== undefined && input.apiKey !== secrets.get(platform.id).apiKey;
    saveSecrets(platform.id, input);
    // Another key can be another account, with another listener secret.
    if (newKey) secrets.set(platform.id, { listenerSecret: undefined });

    const listening = ['starting', 'ready'].includes(listeners.get(platform.id).state);
    const newEvents = platform.subscribedEvents.join() !== updated.subscribedEvents.join();
    if (input.archived || updated.subscribedEvents.length === 0) listeners.stop(platform.id);
    else if (newKey || (listening && newEvents)) startListener(updated);
    if (input.archived) platforms.archive(platform.id);
    return updated;
  });

  app.get('/api/platforms/:id/listener', async (request) => ({ ...listeners.get(find(request.params).id), simulated }));

  app.post('/api/platforms/:id/listener', async (request, reply) => {
    const platform = find(request.params);
    const { action } = parse(z.strictObject({ action: z.enum(['start', 'restart', 'stop']) }), request.body);
    if (runs.hasActive(platform.id)) throw conflict('A run is active on this platform');
    const listener = action === 'stop' ? listeners.stop(platform.id) : startListener(platform);
    return reply.status(202).send({ ...listener, simulated });
  });

  app.get('/api/platforms/:id/preflight', async (request) => {
    const platform = find(request.params);
    const { scenarioId } = parse(z.object({ scenarioId: z.string().optional() }), request.query);
    const definition = scenarioId === undefined ? undefined : scenarios.find(scenarioId);
    if (scenarioId !== undefined && !definition) throw notFound('Scenario');
    return preflight(platform, secrets.get(platform.id), listeners.get(platform.id), reach, definition && forPlatform(definition, platform.dunningOutcome));
  });
}
