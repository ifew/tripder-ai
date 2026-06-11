import { describe, it, expect } from 'vitest';
import { signAccessToken, verifyAccessToken, hashToken, generateRefreshToken, ttlToMs } from './auth.tokens.js';

describe('access tokens', () => {
  it('signs and verifies a payload round-trip', () => {
    const token = signAccessToken({ sub: '42', role: 'traveler', organizer_status: 'none' });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('42');
    expect(decoded.role).toBe('traveler');
    expect(decoded.organizer_status).toBe('none');
  });

  it('rejects a tampered token', () => {
    const token = signAccessToken({ sub: '1', role: 'admin', organizer_status: 'none' });
    expect(() => verifyAccessToken(token + 'x')).toThrow();
  });
});

describe('token helpers', () => {
  it('hashes deterministically', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('abd'));
  });
  it('generates unique refresh tokens', () => {
    expect(generateRefreshToken()).not.toBe(generateRefreshToken());
  });
  it('parses ttl strings', () => {
    expect(ttlToMs('4h')).toBe(4 * 3600_000);
    expect(ttlToMs('14d')).toBe(14 * 86_400_000);
    expect(ttlToMs('30s')).toBe(30_000);
    expect(ttlToMs('bogus')).toBe(0);
  });
});
