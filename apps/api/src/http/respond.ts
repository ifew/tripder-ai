import type { Response } from 'express';

/** Standard success response. BigInt is converted to Number by the app-level json replacer. */
export function ok<T>(res: Response, data: T, status = 200): void {
  res.status(status).json(data);
}
