import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { invalid, notFound } from '../domain/errors.ts';
import { Category, forPlatform, ScenarioDefinition } from '../domain/scenario.ts';
import type { Context } from './context.ts';
import { Id, nextCursor, Page, parse } from './validation.ts';

const CreateRuns = z
  .strictObject({
    platformId: z.number().int().positive(),
    scenarioId: z.string().optional(),
    category: Category.optional(),
    overrides: z
      .strictObject({
        data: z.record(z.string(), z.unknown()).optional(),
        clock: z.strictObject({ startDate: z.iso.date().optional(), advanceDays: z.number().int().min(1).max(365).optional() }).optional(),
      })
      .optional(),
  })
  .refine((body) => (body.scenarioId === undefined) !== (body.category === undefined), 'Send scenarioId or category, not both')
  .refine((body) => body.category === undefined || body.overrides === undefined, 'overrides only work with scenarioId');
type Overrides = z.infer<typeof CreateRuns>['overrides'];

const ListRuns = z.object({
  platformId: z.coerce.number().int().optional(),
  scenarioId: z.string().optional(),
  category: Category.optional(),
  status: z.enum(['queued', 'running', 'passed', 'failed', 'error']).optional(),
  batchId: z.string().optional(),
  from: z.iso.datetime({ offset: true }).transform((value) => new Date(value).toISOString()).optional(),
  ...Page,
});

export function runRoutes(app: FastifyInstance, { repositories, sources, runner }: Context) {
  const { runs, scenarios, platforms, events } = repositories;

  function withOverrides(definition: ScenarioDefinition, overrides: Overrides): ScenarioDefinition {
    const { source } = definition;
    if (overrides?.clock && source.type !== 'clock') throw invalid(`${definition.id} does not use a test clock`);
    const next = ScenarioDefinition.parse({
      ...definition,
      source: { ...source, ...overrides?.clock, data: { ...source.data, ...overrides?.data } },
    });
    sources[source.type].validate(next);
    return next;
  }

  app.post('/api/runs', async (request, reply) => {
    const body = parse(CreateRuns, request.body);
    const platform = platforms.find(body.platformId);
    if (!platform) throw notFound('Platform');
    const found = body.scenarioId === undefined ? scenarios.list(body.category) : [scenarios.find(body.scenarioId)];
    const definitions = found.map((definition) => {
      if (!definition) throw notFound('Scenario');
      return forPlatform(withOverrides(definition, body.overrides), platform.dunningOutcome);
    });
    const batchId = body.category === undefined ? null : randomUUID();
    const created = definitions.map((definition) =>
      runs.create({ batchId, platformId: platform.id, receiverUrl: platform.receiverUrl, definition }),
    );
    runner.kick(platform.id);
    return reply.status(202).send({ batchId, runs: created });
  });

  app.get('/api/runs', async (request) => {
    const { cursor, limit, ...filter } = parse(ListRuns, request.query);
    const items = runs.list(filter, limit, cursor);
    return { items, nextCursor: nextCursor(items, limit), stats: runs.stats(filter) };
  });

  app.get('/api/runs/:id', async (request) => {
    const run = runs.find(parse(Id, request.params).id);
    if (!run) throw notFound('Run');
    const { definition, ...rest } = run;
    return {
      ...rest,
      limitation: definition.limitation,
      checks: runs.checksOf(run.id),
      deliveries: events.deliveriesOf('run', run.id),
      apiCalls: runs.apiCallsOf(run.id),
    };
  });
}
