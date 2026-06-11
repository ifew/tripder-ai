import { describe, it, expect } from 'vitest';
import { buildSignedPath, verifySignature } from './signedUrl.js';

describe('signed URLs (D2)', () => {
  it('round-trips a valid signature', () => {
    const now = 1_000_000_000_000;
    const path = buildSignedPath(42n, 300, now);
    const params = new URLSearchParams(path.split('?')[1]);
    const exp = Number(params.get('exp'));
    const sig = params.get('sig')!;
    expect(verifySignature('42', exp, sig, now)).toBe(true);
  });

  it('rejects an expired signature', () => {
    const now = 1_000_000_000_000;
    const path = buildSignedPath(42n, 300, now);
    const params = new URLSearchParams(path.split('?')[1]);
    const exp = Number(params.get('exp'));
    const sig = params.get('sig')!;
    // 301s later → expired
    expect(verifySignature('42', exp, sig, now + 301_000)).toBe(false);
  });

  it('rejects a tampered file id or signature', () => {
    const now = 1_000_000_000_000;
    const path = buildSignedPath(42n, 300, now);
    const params = new URLSearchParams(path.split('?')[1]);
    const exp = Number(params.get('exp'));
    const sig = params.get('sig')!;
    expect(verifySignature('43', exp, sig, now)).toBe(false);
    expect(verifySignature('42', exp, sig.slice(0, -2) + 'ff', now)).toBe(false);
  });
});
