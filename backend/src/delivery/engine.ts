import type { DeliveryPlan, SignatureMode } from '../domain/scenario.ts';
import type { HttpResult, Post } from './httpClient.ts';
import { signatureHeader } from './sign.ts';

export interface Outgoing {
  /** ID of the stored event. */
  eventId: number;
  rawBody: string;
}

export interface Attempt extends HttpResult {
  eventId: number;
  seq: number;
  attempt: number;
  signatureMode: SignatureMode;
  requestHeaders: Record<string, string>;
  sentAt: string;
}

export interface Target {
  url: string;
  secret: string;
}

export function deliveryEngine(post: Post) {
  async function send(event: Outgoing, target: Target, signatureMode: SignatureMode, seq: number, attempt: number): Promise<Attempt> {
    const now = new Date();
    const signature = signatureHeader(signatureMode, event.rawBody, target.secret, now);
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'Stripe-Webhook-Studio/1.0',
      ...(signature === null ? {} : { 'Stripe-Signature': signature }),
    };
    const result = await post(target.url, requestHeaders, event.rawBody);
    return { ...result, eventId: event.eventId, seq, attempt, signatureMode, requestHeaders, sentAt: now.toISOString() };
  }

  return {
    send,
    /** One event after another; the copies of a duplicate start together, to expose race conditions. */
    async deliver(events: Outgoing[], plan: DeliveryPlan, target: Target): Promise<Attempt[]> {
      const ordered = plan.order === 'reverse' ? events.toReversed() : events;
      if (plan.delayMs > 0) await new Promise((resolve) => setTimeout(resolve, plan.delayMs));
      const attempts: Attempt[] = [];
      for (const event of ordered) {
        const first = attempts.length + 1;
        const copies = Array.from({ length: plan.copies }, (_, i) => send(event, target, plan.signature, first + i, i + 1));
        attempts.push(...(await Promise.all(copies)));
      }
      return attempts;
    },
  };
}
export type DeliveryEngine = ReturnType<typeof deliveryEngine>;
