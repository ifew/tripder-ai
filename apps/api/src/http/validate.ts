import type { ZodTypeAny, output } from 'zod';
import { errors } from '../lib/errors.js';

/** Parse `data` with a Zod schema, converting failures into a 422 envelope. Returns the parsed output type. */
export function validate<S extends ZodTypeAny>(schema: S, data: unknown): output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    throw errors.unprocessable('Validation failed', details);
  }
  return result.data;
}
