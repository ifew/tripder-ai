import { describe, it, expect } from 'vitest';
import { isBookingOpen } from './tripsPublic.service.js';

describe('isBookingOpen', () => {
  const now = new Date('2026-09-01T00:00:00Z');
  it('is open for an open trip before cut-off', () => {
    expect(isBookingOpen('open', new Date('2026-09-10T00:00:00Z'), now)).toBe(true);
  });
  it('is closed once past cut-off', () => {
    expect(isBookingOpen('open', new Date('2026-08-31T00:00:00Z'), now)).toBe(false);
  });
  it('is closed for non-open statuses', () => {
    expect(isBookingOpen('closed', new Date('2026-09-10T00:00:00Z'), now)).toBe(false);
    expect(isBookingOpen('draft', new Date('2026-09-10T00:00:00Z'), now)).toBe(false);
    expect(isBookingOpen('cancelled', new Date('2026-09-10T00:00:00Z'), now)).toBe(false);
  });
});
