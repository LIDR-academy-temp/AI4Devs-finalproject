import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ApiError, notFound } from '../domain/errors.ts';
import { verifyEvent } from '../stripe/signature.ts';
import type { Context } from './context.ts';
import { parse } from './validation.ts';

/**
 * Receives what `stripe listen` forwards. It verifies and stores the event, nothing else:
 * the active run looks for its own events (sources/stripe.ts). The ones that no run
 * caused stay unassigned, and are never delivered to the platform.
 */
export function ingestRoutes(app: FastifyInstance, { repositories: { platforms, events }, secrets }: Context) {
  app.register(async (scope) => {
    // The signature is computed over the exact text, so this route must not parse the body.
    scope.removeAllContentTypeParsers();
    scope.addContentTypeParser('*', { parseAs: 'string' }, (_request, body, done) => done(null, body));

    scope.post('/ingest/stripe/:platformId', async (request) => {
      const { platformId } = parse(z.object({ platformId: z.coerce.number().int() }), request.params);
      if (!platforms.find(platformId)) throw notFound('Platform');
      const rawBody = typeof request.body === 'string' ? request.body : '';
      const header = String(request.headers['stripe-signature'] ?? '');
      const { listenerSecret } = secrets.get(platformId);
      const event = listenerSecret ? verifyEvent(rawBody, header, listenerSecret) : null;

      events.save({
        platformId,
        runId: null,
        stripeEventId: event?.id ?? 'unverified',
        type: event?.type ?? 'unverified',
        origin: 'cli',
        signatureValid: event !== null,
        rawBody,
      });
      if (!event) throw new ApiError(400, 'BAD_SIGNATURE', 'The signature does not match, the event was stored as rejected');
      return { received: true };
    });
  });
}
