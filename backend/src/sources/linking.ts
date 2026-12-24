/**
 * Tells if a Stripe object was caused by a run. Pure.
 * First its metadata; if it has none (disputes do not inherit it), the objects it refers to.
 */
export function belongsTo(object: unknown, ref: string, created: ReadonlySet<string>): boolean {
  const subscription = field(field(object, 'parent'), 'subscription_details');
  const owner = field(field(object, 'metadata'), 'run_id') ?? field(field(subscription, 'metadata'), 'run_id');
  if (typeof owner === 'string') return owner === ref;
  const references = ['id', 'payment_intent', 'charge', 'customer', 'subscription'].map((name) => field(object, name));
  return [...references, field(subscription, 'subscription')].some((value) => {
    const id = field(value, 'id') ?? value; // a reference can be an ID or the whole object
    return typeof id === 'string' && created.has(id);
  });
}

function field(value: unknown, name: string): unknown {
  return value !== null && typeof value === 'object' && Object.hasOwn(value, name) ? (value as Record<string, unknown>)[name] : undefined;
}
