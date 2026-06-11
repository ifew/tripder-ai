import { describe, it, expect } from 'vitest';
import { approvalRate, cancelRate, grossProfitTotal, buildOrganizerPerformance } from './reports.metrics.js';

describe('report metrics', () => {
  it('computes approval and cancel rates as percentages', () => {
    expect(approvalRate(8, 10)).toBe(80);
    expect(cancelRate(2, 10)).toBe(20);
    expect(approvalRate(0, 0)).toBe(0);
  });
  it('computes gross profit', () => {
    expect(grossProfitTotal(45000, 15000)).toBe(30000);
  });
  it('builds an organizer performance row with revenue = payment - refund', () => {
    const perf = buildOrganizerPerformance({
      total_trips: 5,
      open_trips: 2,
      total_bookings: 20,
      approved_bookings: 16,
      cancelled_bookings: 4,
      total_payment: 40000,
      total_refund: 5000,
      total_cost: 12000,
    });
    expect(perf.total_revenue).toBe(35000);
    expect(perf.total_profit).toBe(23000);
    expect(perf.approval_rate).toBe(80);
    expect(perf.cancel_rate).toBe(20);
    expect(perf.total_travelers).toBe(16);
  });
});
