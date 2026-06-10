/**
 * Pure validation helpers shared across modules (detail-requirement §7.3).
 * Kept free of framework/DB deps so they are trivially unit-testable.
 */

/** Thai mobile number: 10 digits starting with 0. */
export function isThaiMobile(value: string): boolean {
  return /^0\d{9}$/.test(value);
}

/** Thai national ID: 13 digits with valid checksum. */
export function isThaiNationalId(value: string): boolean {
  if (!/^\d{13}$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(value[i]) * (13 - i);
  }
  const check = (11 - (sum % 11)) % 10;
  return check === Number(value[12]);
}

/** Bank account number: 10–12 digits. */
export function isBankAccountNumber(value: string): boolean {
  return /^\d{10,12}$/.test(value);
}

/**
 * Password policy: min 8 chars, at least one uppercase, lowercase, digit, special char
 * (detail-requirement §2.5). Returns the list of unmet rules (empty = valid).
 */
export function passwordPolicyErrors(value: string): string[] {
  const errs: string[] = [];
  if (value.length < 8) errs.push('min_length_8');
  if (!/[A-Z]/.test(value)) errs.push('uppercase_required');
  if (!/[a-z]/.test(value)) errs.push('lowercase_required');
  if (!/\d/.test(value)) errs.push('digit_required');
  if (!/[^A-Za-z0-9]/.test(value)) errs.push('special_char_required');
  return errs;
}

export function isPasswordValid(value: string): boolean {
  return passwordPolicyErrors(value).length === 0;
}

/** Google Maps URL sanity check (organizer-provided). */
export function isGoogleMapUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return /(^|\.)google\.[a-z.]+$/.test(u.hostname) || u.hostname === 'maps.app.goo.gl' || u.hostname.endsWith('goo.gl');
  } catch {
    return false;
  }
}
