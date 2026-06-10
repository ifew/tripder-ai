import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

/**
 * HMAC-SHA256 signed URLs for sensitive file downloads (D2). The signature covers
 * the file id and an absolute expiry; the download endpoint additionally re-checks
 * role/ownership so a leaked URL alone is never sufficient.
 */
function sign(fileId: string, exp: number): string {
  return createHmac('sha256', env.signedUrl.secret).update(`${fileId}.${exp}`).digest('hex');
}

export function buildSignedPath(fileId: bigint, ttlSeconds = env.signedUrl.ttlSeconds, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + ttlSeconds;
  const sig = sign(String(fileId), exp);
  return `/api/files/${fileId}?exp=${exp}&sig=${sig}`;
}

export function buildSignedUrl(fileId: bigint, ttlSeconds = env.signedUrl.ttlSeconds, now = Date.now()): string {
  return `${env.appBaseUrl}${buildSignedPath(fileId, ttlSeconds, now)}`;
}

/** Unsigned URL for non-sensitive public assets (e.g. trip cover images). */
export function publicFileUrl(fileId: bigint): string {
  return `${env.appBaseUrl}/api/files/${fileId}`;
}

export function verifySignature(fileId: string, exp: number, sig: string, now = Date.now()): boolean {
  if (!Number.isFinite(exp) || exp * 1000 < now) return false;
  const expected = sign(fileId, exp);
  if (expected.length !== sig.length) return false;
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  } catch {
    return false;
  }
}
