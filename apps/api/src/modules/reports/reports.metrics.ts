/**
 * Pure report metric formulas (detail-requirement §1.14). Unit-tested directly so the
 * business numbers are trustworthy independent of DB wiring.
 */
const round2 = (n: number) => Math.round(n * 100) / 100;
const rate = (num: number, den: number) => (den > 0 ? round2((num / den) * 100) : 0);

export function approvalRate(approved: number, total: number): number {
  return rate(approved, total);
}

export function cancelRate(cancelled: number, total: number): number {
  return rate(cancelled, total);
}

export function grossProfitTotal(revenue: number, cost: number): number {
  return round2(revenue - cost);
}

export interface OrganizerPerformance {
  total_trips: number;
  open_trips: number;
  total_bookings: number;
  approved_bookings: number;
  cancelled_bookings: number;
  total_payment: number;
  total_refund: number;
  total_revenue: number;
  total_profit: number;
  approval_rate: number;
  cancel_rate: number;
  total_travelers: number;
}

export function buildOrganizerPerformance(raw: {
  total_trips: number;
  open_trips: number;
  total_bookings: number;
  approved_bookings: number;
  cancelled_bookings: number;
  total_payment: number;
  total_refund: number;
  total_cost: number;
}): OrganizerPerformance {
  const revenue = round2(raw.total_payment - raw.total_refund);
  return {
    total_trips: raw.total_trips,
    open_trips: raw.open_trips,
    total_bookings: raw.total_bookings,
    approved_bookings: raw.approved_bookings,
    cancelled_bookings: raw.cancelled_bookings,
    total_payment: round2(raw.total_payment),
    total_refund: round2(raw.total_refund),
    total_revenue: revenue,
    total_profit: grossProfitTotal(revenue, raw.total_cost),
    approval_rate: approvalRate(raw.approved_bookings, raw.total_bookings),
    cancel_rate: cancelRate(raw.cancelled_bookings, raw.total_bookings),
    total_travelers: raw.approved_bookings, // 1 booking = 1 traveler
  };
}
