import { describe, it, expect } from 'vitest';
import { signFileToken, verifyFileToken } from './fileToken.js';
import { AppError } from '../lib/errors.js';

describe('file upload tokens', () => {
  it('verifies a token for the same uploader', () => {
    const token = signFileToken({ file_asset_id: '5', uploader_id: '10', kind: 'document' });
    const claims = verifyFileToken(token, 10n);
    expect(claims.file_asset_id).toBe('5');
    expect(claims.kind).toBe('document');
  });

  it('rejects a token presented by a different user', () => {
    const token = signFileToken({ file_asset_id: '5', uploader_id: '10', kind: 'document' });
    expect(() => verifyFileToken(token, 11n)).toThrow(AppError);
  });

  it('rejects a garbage token', () => {
    expect(() => verifyFileToken('not-a-jwt', 10n)).toThrow(AppError);
  });
});
