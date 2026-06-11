import { describe, it, expect } from 'vitest';
import { daysAgo, daysAhead, RETENTION_DAYS, REMINDER_ADVANCE_DAYS } from './jobs.js';

describe('scheduler date helpers', () => {
  const now = new Date('2026-09-01T00:00:00Z');
  it('computes the retention cutoff 90 days back', () => {
    expect(daysAgo(RETENTION_DAYS, now).toISOString()).toBe('2026-06-03T00:00:00.000Z');
  });
  it('computes the reminder window 1 day ahead', () => {
    expect(daysAhead(REMINDER_ADVANCE_DAYS, now).toISOString()).toBe('2026-09-02T00:00:00.000Z');
  });
});
