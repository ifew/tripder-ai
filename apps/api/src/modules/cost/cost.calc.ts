/**
 * Cost/price calculation (detail-requirement §1.14). Pure so the business formulas
 * are unit-tested directly. Amounts are plain numbers (THB, 2-dp domain).
 */
export interface CostSummary {
  total_cost: number;
  cost_per_person: number;
}

export function costSummary(amounts: number[], capacity: number): CostSummary {
  const total = amounts.reduce((s, a) => s + a, 0);
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    total_cost: round2(total),
    cost_per_person: capacity > 0 ? round2(total / capacity) : 0,
  };
}

/** Gross profit per person = price − unit cost; gross profit total = profit/person × capacity. */
export function grossProfit(pricePerPerson: number, costPerPerson: number, soldSeats: number): { per_person: number; total: number } {
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const perPerson = round2(pricePerPerson - costPerPerson);
  return { per_person: perPerson, total: round2(perPerson * soldSeats) };
}
