/**
 * Booking state machine (detail-requirement §1.8). Payment verification and booking
 * approval are separate concerns: the organizer verifies payment; the system
 * auto-approves the booking when all conditions hold, else rejects with refund tracking.
 */
export const BookingStatus = {
  Draft: 'draft',
  PaymentPending: 'payment_pending',
  PaymentSubmitted: 'payment_submitted',
  PaidVerified: 'paid_verified',
  Approved: 'approved',
  Rejected: 'rejected',
  Refunding: 'refunding',
  Refunded: 'refunded',
} as const;

export const PaymentStatus = {
  Pending: 'pending',
  Submitted: 'submitted',
  Verified: 'verified',
  Rejected: 'rejected',
} as const;

export type BookingStatusValue = (typeof BookingStatus)[keyof typeof BookingStatus];

const ALLOWED: Record<string, string[]> = {
  draft: ['payment_pending'],
  payment_pending: ['payment_submitted'],
  payment_submitted: ['paid_verified', 'payment_pending'], // verify → paid_verified; reject → back to pending
  paid_verified: ['approved', 'rejected'],
  approved: ['refunding'],
  rejected: ['refunding'],
  refunding: ['refunded'],
  refunded: [],
};

export function canTransition(from: string, to: string): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

/** Decide booking outcome immediately after an organizer verifies payment. */
export function decideAfterVerification(input: {
  seatsAvailable: boolean;
  dataComplete: boolean;
  ageEligible: boolean;
}): { approved: boolean; reason?: string } {
  if (!input.seatsAvailable) return { approved: false, reason: 'no_seats_available' };
  if (!input.dataComplete) return { approved: false, reason: 'incomplete_traveler_data' };
  if (!input.ageEligible) return { approved: false, reason: 'age_not_eligible' };
  return { approved: true };
}

/** A booking is "payable" (can submit/replace proof) only in these states. */
export function isPayable(bookingStatus: string): boolean {
  return bookingStatus === 'payment_pending' || bookingStatus === 'payment_submitted';
}
