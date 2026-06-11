import { describe, it, expect } from 'vitest';
import { openPreconditionErrors } from './tripsOrganizer.service.js';

describe('openPreconditionErrors (trip /open)', () => {
  const future = new Date(Date.now() + 86_400_000);
  const past = new Date(Date.now() - 86_400_000);

  it('passes for a draft with a future cut-off and a payment destination', () => {
    expect(openPreconditionErrors({ status: 'draft', cutoffAt: future, hasPaymentDestination: true })).toEqual([]);
  });
  it('blocks when no payment destination is configured', () => {
    expect(openPreconditionErrors({ status: 'draft', cutoffAt: future, hasPaymentDestination: false })).toContain('no_payment_destination');
  });
  it('blocks past cut-off and cancelled trips', () => {
    expect(openPreconditionErrors({ status: 'draft', cutoffAt: past, hasPaymentDestination: true })).toContain('past_cutoff');
    expect(openPreconditionErrors({ status: 'cancelled', cutoffAt: future, hasPaymentDestination: true })).toContain('trip_cancelled');
  });
  it('flags an already-open trip', () => {
    expect(openPreconditionErrors({ status: 'open', cutoffAt: future, hasPaymentDestination: true })).toContain('already_open');
  });
});
