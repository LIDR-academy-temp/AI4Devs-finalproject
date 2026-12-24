import { z } from 'zod';
import { invalid } from '../domain/errors.ts';

export function parse<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
  const first = details[0]!;
  throw invalid(first.path ? `${first.path}: ${first.message}` : first.message, details);
}

export const Id = z.object({ id: z.coerce.number().int().positive() });
export const Page = {
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
};
/** "false" in a query string is a text, and z.coerce.boolean() would read it as true. */
export const QueryBoolean = z.enum(['true', 'false']).transform((value) => value === 'true');

export function nextCursor(items: { id: number }[], limit: number): string | null {
  return items.length === limit ? String(items.at(-1)!.id) : null;
}
