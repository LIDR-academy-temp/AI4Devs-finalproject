import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { StoredEvent } from '../db/events.ts';
import { deliverySecret } from '../db/secretStore.ts';
import { conflict, notFound } from '../domain/errors.ts';
import { redact } from '../evidence/redact.ts';
import { redactAttempt } from '../runner/runner.ts';
import type { Context } from './context.ts';
import { Id, nextCursor, Page, parse, QueryBoolean } from './validation.ts';

const Query = z.object({
  platformId: z.coerce.number().int().optional(),
  runId: z.coerce.number().int().optional(),
  type: z.string().optional(),
  unassigned: QueryBoolean.optional(),
  ...Page,
});

export function eventRoutes(app: FastifyInstance, { repositories: { events, platforms, runs }, secrets, engine }: Context) {
  const toResponse = ({ rawBody, ...event }: StoredEvent) => ({
    ...event,
    payload: readPayload(rawBody),
    deliveries: events.deliveriesOf('event', event.id),
  });

  app.get('/api/events', async (request) => {
    const { cursor, limit, ...filter } = parse(Query, request.query);
    const items = events.list({ ...filter, limit, before: cursor });
    return { items: items.map(toResponse), nextCursor: nextCursor(items, limit) };
  });

  /** Same event ID, new signature. It belongs to no run, so it cannot change a verdict. */
  app.post('/api/events/:id/deliveries', async (request, reply) => {
    const event = events.find(parse(Id, request.params).id);
    if (!event) throw notFound('Event');
    const platform = platforms.find(event.platformId);
    if (!platform) throw notFound('Platform');
    if (!event.signatureValid) throw conflict('This event was rejected, so it cannot be resent');
    if (runs.hasActive(platform.id)) throw conflict('A run is active on this platform');
    const secret = deliverySecret(platform, secrets.get(platform.id));
    if (!secret) throw conflict('The platform has no signing secret yet');

    const attempt = events.deliveriesOf('event', event.id).length + 1;
    const result = await engine.send(
      { eventId: event.id, rawBody: event.rawBody },
      { url: platform.receiverUrl, secret },
      'valid',
      attempt,
      attempt,
    );
    return reply.status(201).send(events.saveDelivery({ ...redactAttempt(result), runId: null }));
  });
}

function readPayload(rawBody: string): unknown {
  try {
    return JSON.parse(redact(rawBody));
  } catch {
    return null; // a rejected request may not be JSON
  }
}
