import jwt, { type SignOptions } from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { env } from '../../config/env.js';

export interface AccessPayload {
  sub: string; // user id
  role: string;
  organizer_status: string;
}

export function signAccessToken(payload: AccessPayload): string {
  return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessTtl } as SignOptions);
}

export function verifyAccessToken(token: string): AccessPayload {
  return jwt.verify(token, env.jwt.accessSecret) as AccessPayload;
}

/** Opaque refresh token (random) — its hash is persisted in user_sessions for revoke support. */
export function generateRefreshToken(): string {
  return randomBytes(48).toString('base64url');
}

/** One-way hash used to store reset/refresh tokens at rest. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Random opaque token for password reset / account-link sessions. */
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

/** Parse a TTL string like "14d"/"4h" into milliseconds. */
export function ttlToMs(ttl: string): number {
  const m = /^(\d+)([smhd])$/.exec(ttl);
  if (!m) return 0;
  const n = Number(m[1]);
  const unit = m[2];
  const mult = unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
  return n * mult;
}
