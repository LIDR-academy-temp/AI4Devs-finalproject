import { createHmac, randomBytes } from 'node:crypto';
import type { SignatureMode } from '../domain/scenario.ts';

/** Stripe's verifiers accept five minutes. Ten is clearly outside. */
const EXPIRED_SECONDS = 600;

/** Builds the Stripe-Signature header at the moment of sending. Null means: do not send the header. */
export function signatureHeader(mode: SignatureMode, body: string, secret: string, now: Date): string | null {
  const timestamp = Math.floor(now.getTime() / 1000);
  switch (mode) {
    case 'valid':
      return sign(body, secret, timestamp);
    case 'expired':
      return sign(body, secret, timestamp - EXPIRED_SECONDS);
    case 'invalid':
      // What an attacker can do: a well-formed signature made with a secret that is not the right one.
      return sign(body, randomBytes(32).toString('hex'), timestamp);
    case 'missing':
      return null;
  }
}

function sign(body: string, secret: string, timestamp: number): string {
  const hmac = createHmac('sha256', secret).update(`${timestamp}.${body}`, 'utf8').digest('hex');
  return `t=${timestamp},v1=${hmac}`;
}
