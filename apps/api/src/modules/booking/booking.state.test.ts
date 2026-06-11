import { describe, it, expect } from 'vitest';
import { canTransition, decideAfterVerification, isPayable } from './booking.state.js';

describe('booking state machine', () => {
  it('allows the documented transitions', () => {
    expect(canTransition('payment_pending', 'payment_submitted')).toBe(true);
    expect(canTransition('payment_submitted', 'paid_verified')).toBe(true);
    expect(canTransition('payment_submitted', 'payment_pending')).toBe(true);
    expect(canTransition('paid_verified', 'approved')).toBe(true);
    expect(canTransition('paid_verified', 'rejected')).toBe(true);
    expect(canTransition('approved', 'refunding')).toBe(true);
    expect(canTransition('refunding', 'refunded')).toBe(true);
  });
  it('rejects illegal transitions', () => {
    expect(canTransition('payment_pending', 'approved')).toBe(false);
    expect(canTransition('refunded', 'approved')).toBe(false);
    expect(canTransition('approved', 'payment_pending')).toBe(false);
  });
});

describe('decideAfterVerification', () => {
  it('approves when seats, data and age all pass', () => {
    expect(decideAfterVerification({ seatsAvailable: true, dataComplete: true, ageEligible: true })).toEqual({ approved: true });
  });
  it('rejects with a reason otherwise (seats first)', () => {
    expect(decideAfterVerification({ seatsAvailable: false, dataComplete: true, ageEligible: true })).toEqual({ approved: false, reason: 'no_seats_available' });
    expect(decideAfterVerification({ seatsAvailable: true, dataComplete: false, ageEligible: true })).toEqual({ approved: false, reason: 'incomplete_traveler_data' });
    expect(decideAfterVerification({ seatsAvailable: true, dataComplete: true, ageEligible: false })).toEqual({ approved: false, reason: 'age_not_eligible' });
  });
});

describe('isPayable', () => {
  it('is true only in pending/submitted states', () => {
    expect(isPayable('payment_pending')).toBe(true);
    expect(isPayable('payment_submitted')).toBe(true);
    expect(isPayable('approved')).toBe(false);
  });
});
