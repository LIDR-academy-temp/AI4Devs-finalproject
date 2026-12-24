import { evaluate } from '../checker/evaluate.ts';
import type { Repositories } from '../db/repositories.ts';
import type { Run, RunResult } from '../db/runs.ts';
import { deliverySecret, type SecretStore } from '../db/secretStore.ts';
import type { DeliveryEngine } from '../delivery/engine.ts';
import { RunError } from '../domain/errors.ts';
import { redact, redactHeaders } from '../evidence/redact.ts';
import type { Sources } from '../sources/index.ts';
import type { ListenerSupervisor } from '../stripe/listener.ts';
import { preflight, type Reach } from './preflight.ts';

export interface RunnerDeps {
  repositories: Repositories;
  secrets: SecretStore;
  sources: Sources;
  engine: DeliveryEngine;
  listeners: ListenerSupervisor;
  reach: Reach;
}

/** Connects source, delivery and checker. One run at a time per platform. */
export function runner({ repositories, secrets, sources, engine, listeners, reach }: RunnerDeps) {
  const { runs, events, platforms } = repositories;
  const queues = new Map<number, Promise<void>>();

  async function execute(run: Run): Promise<RunResult> {
    // The URL is the one copied when the run was launched, not the current one.
    const platform = { ...platforms.find(run.platformId)!, receiverUrl: run.receiverUrl };
    const platformSecrets = secrets.get(platform.id);
    const { checks } = await preflight(platform, platformSecrets, listeners.get(platform.id), reach, run.definition);
    const problem = checks.find((c) => !c.ok);
    if (problem) throw new RunError(problem.errorCode!, problem.hint!);

    const { definition } = run;
    const produced = await sources[definition.source.type].produce(definition, {
      subscribedEvents: platform.subscribedEvents,
      now: new Date(),
      run,
      apiKey: platformSecrets.apiKey,
      listener: () => listeners.get(platform.id),
    });
    const stored = produced.map((event) =>
      event.storedId !== undefined ? events.find(event.storedId)! : events.save({
        platformId: platform.id,
        runId: run.id,
        stripeEventId: event.id,
        type: event.type,
        origin: 'fixture',
        signatureValid: true,
        rawBody: event.rawBody,
      }),
    );
    const attempts = await engine.deliver(
      stored.map((event) => ({ eventId: event.id, rawBody: event.rawBody })),
      definition.delivery,
      { url: run.receiverUrl, secret: deliverySecret(platform, platformSecrets)! },
    );
    for (const attempt of attempts) events.saveDelivery({ ...redactAttempt(attempt), runId: run.id });

    const { verdict, errorCode, checks: results } = evaluate(definition.expectations, {
      events: stored.map((event) => ({ type: event.type, object: JSON.parse(event.rawBody).data.object })),
      deliveries: attempts,
    });
    const errorMessage =
      errorCode === 'RECEIVER_UNREACHABLE'
        ? `The connection to ${run.receiverUrl} failed during the delivery`
        : errorCode && 'The test setup did not produce what the scenario needs';
    return { status: verdict, errorCode, errorMessage, checks: results };
  }

  async function drain(platformId: number): Promise<void> {
    for (let id = runs.startNext(platformId); id !== undefined; id = runs.startNext(platformId)) {
      const result = await execute(runs.find(id)!).catch((error: unknown): RunResult => {
        if (error instanceof RunError) {
          return { status: 'error', errorCode: error.code, errorMessage: error.message, checks: [] };
        }
        console.error(redact(String(error instanceof Error ? error.stack : error)));
        return { status: 'error', errorCode: 'INTERRUPTED', errorMessage: 'Internal error of the tool, see its log', checks: [] };
      });
      runs.close(id, result);
    }
  }

  return {
    /** Processes the queue of a platform, if nobody is doing it already. */
    kick(platformId: number): void {
      if (queues.has(platformId)) return;
      queues.set(platformId, drain(platformId).finally(() => queues.delete(platformId)));
    },
    /** Resolves when every queue is empty. */
    async idle(): Promise<void> {
      while (queues.size > 0) await Promise.all(queues.values());
    },
  };
}
export type Runner = ReturnType<typeof runner>;

export function redactAttempt<T extends { requestHeaders: Record<string, string>; responseHeaders: Record<string, string> | null; responseBody: string | null }>(attempt: T): T {
  return {
    ...attempt,
    requestHeaders: redactHeaders(attempt.requestHeaders),
    responseHeaders: attempt.responseHeaders && redactHeaders(attempt.responseHeaders),
    responseBody: attempt.responseBody && redact(attempt.responseBody),
  };
}
