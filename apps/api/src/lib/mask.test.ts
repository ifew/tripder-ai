import { describe, it, expect } from 'vitest';
import { maskTail, maskNationalId, maskAccountNumber, maskPromptpay } from './mask.js';

describe('masking', () => {
  it('keeps only the last N characters', () => {
    expect(maskTail('1234567890', 4)).toBe('******7890');
  });
  it('masks national id keeping last 4', () => {
    expect(maskNationalId('1101700203451')).toBe('*********3451');
  });
  it('masks account number keeping last 4', () => {
    expect(maskAccountNumber('1234567890')).toBe('******7890');
  });
  it('masks promptpay value', () => {
    expect(maskPromptpay('0812345678')).toBe('******5678');
  });
  it('handles short and empty values safely', () => {
    expect(maskTail('12', 4)).toBe('**');
    expect(maskTail('', 4)).toBe('');
    expect(maskTail(null)).toBe('');
  });
});
