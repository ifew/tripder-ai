import { describe, it, expect } from 'vitest';
import {
  isThaiMobile,
  isThaiNationalId,
  isBankAccountNumber,
  passwordPolicyErrors,
  isPasswordValid,
  isGoogleMapUrl,
} from './validators.js';

describe('isThaiMobile', () => {
  it('accepts 10-digit numbers starting with 0', () => {
    expect(isThaiMobile('0812345678')).toBe(true);
  });
  it('rejects wrong length or prefix', () => {
    expect(isThaiMobile('1812345678')).toBe(false);
    expect(isThaiMobile('081234567')).toBe(false);
    expect(isThaiMobile('08123456789')).toBe(false);
    expect(isThaiMobile('08-1234567')).toBe(false);
  });
});

describe('isThaiNationalId', () => {
  it('accepts a valid checksum id', () => {
    // 1101700203450 has a valid Thai national-ID checksum (check digit 0).
    expect(isThaiNationalId('1101700203450')).toBe(true);
  });
  it('rejects bad checksum and bad format', () => {
    expect(isThaiNationalId('1101700203451')).toBe(false);
    expect(isThaiNationalId('12345')).toBe(false);
    expect(isThaiNationalId('abcdefghijklm')).toBe(false);
  });
});

describe('isBankAccountNumber', () => {
  it('accepts 10–12 digits', () => {
    expect(isBankAccountNumber('1234567890')).toBe(true);
    expect(isBankAccountNumber('123456789012')).toBe(true);
  });
  it('rejects other lengths or non-digits', () => {
    expect(isBankAccountNumber('123456789')).toBe(false);
    expect(isBankAccountNumber('1234567890123')).toBe(false);
    expect(isBankAccountNumber('12345abc90')).toBe(false);
  });
});

describe('password policy', () => {
  it('flags every unmet rule', () => {
    expect(passwordPolicyErrors('abc')).toEqual(
      expect.arrayContaining(['min_length_8', 'uppercase_required', 'digit_required', 'special_char_required']),
    );
  });
  it('passes a strong password', () => {
    expect(isPasswordValid('Str0ng!Pass')).toBe(true);
    expect(passwordPolicyErrors('Str0ng!Pass')).toEqual([]);
  });
  it('requires a special character', () => {
    expect(passwordPolicyErrors('Strong1Pass')).toContain('special_char_required');
  });
});

describe('isGoogleMapUrl', () => {
  it('accepts google maps urls', () => {
    expect(isGoogleMapUrl('https://maps.google.com/?q=14.43,101.37')).toBe(true);
    expect(isGoogleMapUrl('https://maps.app.goo.gl/abc')).toBe(true);
  });
  it('rejects non-google urls', () => {
    expect(isGoogleMapUrl('https://evil.com/maps')).toBe(false);
    expect(isGoogleMapUrl('not-a-url')).toBe(false);
  });
});
