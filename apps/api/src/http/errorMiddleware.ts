import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

/** Renders any thrown error into the standard envelope { code, message, details, trace_id }. */
export function errorMiddleware(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const traceId = req.traceId ?? 'unknown';

  if (err instanceof AppError) {
    if (err.status >= 500) logger.error(err.message, { traceId, code: err.code });
    res.status(err.status).json({
      code: err.code,
      message: err.message,
      details: err.details ?? null,
      trace_id: traceId,
    });
    return;
  }

  // Prisma unique-constraint violation → 409
  const anyErr = err as { code?: string; message?: string };
  if (anyErr?.code === 'P2002') {
    res.status(409).json({ code: 'conflict', message: 'Resource already exists', details: null, trace_id: traceId });
    return;
  }
  if (anyErr?.code === 'P2025') {
    res.status(404).json({ code: 'not_found', message: 'Resource not found', details: null, trace_id: traceId });
    return;
  }

  logger.error('Unhandled error', { traceId, error: anyErr?.message ?? String(err) });
  res.status(500).json({ code: 'internal_error', message: 'Internal server error', details: null, trace_id: traceId });
}

/** 404 for unmatched routes. */
export function notFoundMiddleware(req: Request, res: Response): void {
  res.status(404).json({ code: 'not_found', message: `Route not found: ${req.method} ${req.path}`, details: null, trace_id: req.traceId ?? 'unknown' });
}
