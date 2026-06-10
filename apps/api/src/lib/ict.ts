/**
 * ICT (UTC+7) helpers. The platform computes and displays all times in ICT
 * (detail-requirement §1.13). Storage is timestamptz (UTC); these helpers are
 * for deriving ICT-relative day boundaries used by the scheduler and reports.
 */
export const ICT_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Current instant shifted into ICT wall-clock, expressed as a Date in UTC fields. */
export function nowIct(now: Date = new Date()): Date {
  return new Date(now.getTime() + ICT_OFFSET_MS);
}

/** Format an instant as an ICT ISO-like string (no timezone suffix). */
export function toIctString(d: Date): string {
  return new Date(d.getTime() + ICT_OFFSET_MS).toISOString().replace('Z', '+07:00');
}
