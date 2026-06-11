/**
 * Domain error type. Carries an HTTP status, a machine `code`, and optional `details`.
 * The error middleware renders these into the standard envelope { code, message, details, trace_id }.
 */
export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const errors = {
  badRequest: (msg = 'Invalid request', details?: unknown) => new AppError(400, 'bad_request', msg, details),
  unauthorized: (msg = 'Unauthorized') => new AppError(401, 'unauthorized', msg),
  forbidden: (msg = 'Forbidden') => new AppError(403, 'forbidden', msg),
  notFound: (msg = 'Not found') => new AppError(404, 'not_found', msg),
  conflict: (msg = 'Conflict', details?: unknown) => new AppError(409, 'conflict', msg, details),
  gone: (msg = 'Gone') => new AppError(410, 'gone', msg),
  unprocessable: (msg = 'Validation failed', details?: unknown) => new AppError(422, 'unprocessable_entity', msg, details),
  tooMany: (msg = 'Too many requests') => new AppError(429, 'too_many_requests', msg),
  internal: (msg = 'Internal server error') => new AppError(500, 'internal_error', msg),
};
