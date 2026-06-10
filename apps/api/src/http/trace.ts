import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      traceId: string;
    }
  }
}

/** Assigns a trace_id to every request and echoes it on the response header. */
export function traceMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header('x-trace-id');
  req.traceId = incoming && incoming.length <= 64 ? incoming : randomUUID();
  res.setHeader('x-trace-id', req.traceId);
  next();
}
