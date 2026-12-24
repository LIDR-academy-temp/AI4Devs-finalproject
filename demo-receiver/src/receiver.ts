import Fastify, { type FastifyInstance } from 'fastify';
import Stripe from 'stripe';

/**
 * A small webhook receiver to learn the tool and to prove that it detects a broken one.
 * It uses Stripe's official verifier, not the signing code of the backend.
 * It asks for its signing secrets on every request, because they can change while it runs.
 */
export function buildReceiver(secrets: () => string[]): FastifyInstance {
  const app = Fastify();
  const seen = new Set<string>();
  app.removeAllContentTypeParsers();
  app.addContentTypeParser('*', { parseAs: 'string' }, (_request, body, done) => done(null, body));

  const verify = (body: unknown, header: unknown): Stripe.Event | null => {
    for (const secret of secrets()) {
      try {
        return Stripe.webhooks.constructEvent(String(body), String(header ?? ''), secret);
      } catch {
        // Not signed with this one.
      }
    }
    return null;
  };

  // Verifies the signature and remembers the events it has processed.
  app.post('/webhooks/healthy', async (request, reply) => {
    const event = verify(request.body, request.headers['stripe-signature']);
    if (!event) return reply.status(400).send({ error: 'invalid signature' });
    const duplicate = seen.has(event.id);
    seen.add(event.id);
    return { received: true, duplicate };
  });

  app.post('/webhooks/broken_500', async (_request, reply) => reply.status(500).send({ error: 'internal error' }));

  // The bug: it notices the bad signature and answers 200 anyway.
  app.post('/webhooks/lax_signature', async (request) => ({
    received: true,
    verified: verify(request.body, request.headers['stripe-signature']) !== null,
  }));

  return app;
}
