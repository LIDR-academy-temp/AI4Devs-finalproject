import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Run } from '../db/runs.ts';
import { invalid, notFound } from '../domain/errors.ts';
import { collectEvidence, toJson, toMarkdown } from '../evidence/report.ts';
import type { Context } from './context.ts';
import { parse } from './validation.ts';

const RunIds = z.preprocess((value) => (value === undefined || Array.isArray(value) ? value : [value]), z.array(z.coerce.number().int()).max(100).optional());
const Query = z
  .object({ format: z.enum(['md', 'json']), runId: RunIds, batchId: z.string().optional() })
  .refine((query) => (query.runId === undefined) !== (query.batchId === undefined), 'Send runId or batchId');

export function evidenceRoutes(app: FastifyInstance, { repositories, simulated }: Context) {
  app.get('/api/evidence', async (request, reply) => {
    const { format, runId, batchId } = parse(Query, request.query);
    const ids = runId ?? repositories.runs.list({ batchId }, 100).map((run) => run.id);
    const runs = ids.map((id): Run => {
      const run = repositories.runs.find(id);
      if (!run) throw notFound(`Run ${id}`);
      if (run.finishedAt === null) throw invalid(`Run ${id} has not finished`);
      return run;
    });
    if (runs.length === 0) throw notFound('Batch');

    const evidence = collectEvidence(repositories, runs.toSorted((a, b) => a.id - b.id), simulated);
    const name = `webhook-evidence-${evidence.generatedAt.slice(0, 10)}.${format}`;
    return reply
      .header('Content-Disposition', `attachment; filename="${name}"`)
      .type(format === 'md' ? 'text/markdown; charset=utf-8' : 'application/json; charset=utf-8')
      .send(format === 'md' ? toMarkdown(evidence) : toJson(evidence));
  });
}
