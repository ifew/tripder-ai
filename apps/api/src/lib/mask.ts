/**
 * Display masking for sensitive values (detail-requirement §7.8).
 * Never returns the full secret; keeps only enough tail/prefix for human recognition.
 */

/** Mask all but the last `visible` chars: 1234567890 -> ******7890 */
export function maskTail(value: string | null | undefined, visible = 4): string {
  if (!value) return '';
  if (value.length <= visible) return '*'.repeat(value.length);
  return '*'.repeat(value.length - visible) + value.slice(-visible);
}

/** Mask a Thai national ID (13 digits) keeping the last 4: *********1234 */
export function maskNationalId(value: string | null | undefined): string {
  return maskTail(value, 4);
}

/** Mask a bank account number keeping the last 4. */
export function maskAccountNumber(value: string | null | undefined): string {
  return maskTail(value, 4);
}

/** Mask a PromptPay identifier (phone or national id) keeping the last 4. */
export function maskPromptpay(value: string | null | undefined): string {
  return maskTail(value, 4);
}
