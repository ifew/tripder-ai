import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Application-level field encryption (AES-256-GCM) for selected sensitive fields
 * (detail-requirement §1.11, D5). Key comes from FIELD_ENCRYPTION_KEY (base64, 32 bytes).
 * Ciphertext format: v1:<iv b64>:<tag b64>:<cipher b64> so the scheme can evolve.
 */
const VERSION = 'v1';

function key(): Buffer {
  const k = Buffer.from(env.fieldEncryptionKey, 'base64');
  if (k.length !== 32) {
    // Derive a deterministic 32-byte key from whatever was provided (dev convenience).
    const padded = Buffer.alloc(32);
    Buffer.from(env.fieldEncryptionKey).copy(padded);
    return padded;
  }
  return k;
}

export function encryptField(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${VERSION}:${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
}

export function decryptField(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== VERSION) {
    // Not in encrypted form (legacy/plain) — return as-is so reads never hard-fail.
    return payload;
  }
  const [, ivB64, tagB64, dataB64] = parts as [string, string, string, string];
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]).toString('utf8');
}

/** Encrypt only when a value is present. */
export function encryptOptional(plain: string | null | undefined): string | null {
  return plain == null || plain === '' ? null : encryptField(plain);
}

export function decryptOptional(payload: string | null | undefined): string | null {
  return payload == null || payload === '' ? null : decryptField(payload);
}
