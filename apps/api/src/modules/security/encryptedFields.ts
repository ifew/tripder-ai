/**
 * Registry of application-level encrypted fields (D5 / detail-requirement §1.11).
 * AES-256-GCM via lib/crypto, key from FIELD_ENCRYPTION_KEY. Each is masked on display
 * via lib/mask. This is the single approved field list reconciled across artifacts.
 */
export const ENCRYPTED_FIELDS = [
  { table: 'booking_traveler_details', column: 'medical_condition', mask: 'none' },
  { table: 'booking_traveler_details', column: 'national_id', mask: 'maskNationalId' },
  { table: 'bank_accounts', column: 'account_number', mask: 'maskAccountNumber' },
  { table: 'promptpay_profiles', column: 'promptpay_value', mask: 'maskPromptpay' },
] as const;
