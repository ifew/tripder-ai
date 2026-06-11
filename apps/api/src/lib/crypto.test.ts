import { describe, it, expect } from 'vitest';
import { encryptField, decryptField, encryptOptional, decryptOptional } from './crypto.js';

describe('field encryption (AES-256-GCM)', () => {
  it('round-trips a value', () => {
    const plain = '1101700203451';
    const enc = encryptField(plain);
    expect(enc).not.toContain(plain);
    expect(enc.startsWith('v1:')).toBe(true);
    expect(decryptField(enc)).toBe(plain);
  });

  it('produces a different ciphertext each time (random IV)', () => {
    expect(encryptField('secret')).not.toBe(encryptField('secret'));
  });

  it('returns plain input unchanged when not in encrypted form', () => {
    expect(decryptField('legacy-plaintext')).toBe('legacy-plaintext');
  });

  it('handles optional values', () => {
    expect(encryptOptional(null)).toBeNull();
    expect(encryptOptional('')).toBeNull();
    expect(decryptOptional(null)).toBeNull();
    const enc = encryptOptional('x');
    expect(decryptOptional(enc)).toBe('x');
  });

  it('fails authentication on tampering', () => {
    const enc = encryptField('secret');
    const parts = enc.split(':');
    const tampered = `${parts[0]}:${parts[1]}:${parts[2]}:${Buffer.from('zzzz').toString('base64')}`;
    expect(() => decryptField(tampered)).toThrow();
  });
});
