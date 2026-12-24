import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { Category } from '../domain/scenario.ts';
import type { Context } from './context.ts';
import { parse } from './validation.ts';

const Query = z.object({ category: Category.optional(), platformId: z.coerce.number().int().optional() });

export function scenarioRoutes(app: FastifyInstance, { repositories: { scenarios, runs } }: Context) {
  app.get('/api/scenarios', async (request) => {
    const { category, platformId } = parse(Query, request.query);
    return scenarios.list(category).map((definition) => ({
      id: definition.id,
      category: definition.category,
      name: definition.name,
      sourceType: definition.source.type,
      definition,
      lastRun: platformId === undefined ? null : runs.lastOf(platformId, definition.id),
    }));
  });
}
