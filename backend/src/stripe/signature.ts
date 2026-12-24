import Stripe from 'stripe';

export interface VerifiedEvent {
  id: string;
  type: string;
}

/** Checks a Stripe-Signature header with the official verifier. Returns null if it is not valid. */
export function verifyEvent(rawBody: string, header: string, secret: string): VerifiedEvent | null {
  try {
    const event = Stripe.webhooks.constructEvent(rawBody, header, secret);
    return { id: event.id, type: event.type };
  } catch {
    return null;
  }
}
