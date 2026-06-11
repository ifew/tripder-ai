import { describe, it, expect } from 'vitest';
import { costSummary, grossProfit } from './cost.calc.js';

describe('costSummary (TC-19/TC-20)', () => {
  it('totals costs and divides by capacity', () => {
    expect(costSummary([8000, 2000, 5000], 20)).toEqual({ total_cost: 15000, cost_per_person: 750 });
  });
  it('returns zero per-person when capacity is zero', () => {
    expect(costSummary([100], 0)).toEqual({ total_cost: 100, cost_per_person: 0 });
  });
  it('rounds to 2 decimals', () => {
    expect(costSummary([100], 3).cost_per_person).toBe(33.33);
  });
});

describe('grossProfit', () => {
  it('computes per-person and total profit', () => {
    expect(grossProfit(2500, 750, 18)).toEqual({ per_person: 1750, total: 31500 });
  });
});
