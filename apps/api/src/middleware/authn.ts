import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../modules/auth/auth.tokens.js';
import { errors } from '../lib/errors.js';

export interface AuthUser {
  id: bigint;
  role: string;
  organizer_status: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthUser;
    }
  }
}

function readToken(req: Request): string | null {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7);
}

/** Requires a valid access token; populates req.auth. */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = readToken(req);
  if (!token) throw errors.unauthorized('Missing bearer token');
  try {
    const payload = verifyAccessToken(token);
    req.auth = { id: BigInt(payload.sub), role: payload.role, organizer_status: payload.organizer_status };
    next();
  } catch {
    throw errors.unauthorized('Invalid or expired token');
  }
}

/** Optional auth: populates req.auth if a valid token is present, never rejects. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = readToken(req);
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      req.auth = { id: BigInt(payload.sub), role: payload.role, organizer_status: payload.organizer_status };
    } catch {
      /* ignore — treated as anonymous */
    }
  }
  next();
}

/** Restricts to one of the given roles. */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) throw errors.unauthorized();
    if (!roles.includes(req.auth.role)) throw errors.forbidden('Insufficient role');
    next();
  };
}

/** Organizer portal guard: role=organizer AND organizer_status=approved (detail-requirement §1.6). */
export function requireOrganizerApproved(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) throw errors.unauthorized();
  if (req.auth.role !== 'organizer' || req.auth.organizer_status !== 'approved') {
    throw errors.forbidden('Organizer approval required');
  }
  next();
}

export const requireAdmin = requireRole('admin');
