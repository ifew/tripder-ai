import { describe, it, expect } from 'vitest';
import { effectiveMinAge, isAgeEligible, missingRequiredFields } from './booking.rules.js';

describe('age rules', () => {
  it('takes the stricter of system min and trip override', () => {
    expect(effectiveMinAge(20, null)).toBe(20);
    expect(effectiveMinAge(20, 25)).toBe(25);
    expect(effectiveMinAge(20, 18)).toBe(20);
  });
  it('checks eligibility', () => {
    expect(isAgeEligible(25, 20)).toBe(true);
    expect(isAgeEligible(19, 20)).toBe(false);
  });
});

describe('missingRequiredFields', () => {
  const req = {
    require_national_id: true,
    require_experience: true,
    require_equipment_size: false,
    require_food_allergy: false,
    require_food_preference: false,
    min_age_override: null,
  };
  it('reports blank required fields', () => {
    expect(missingRequiredFields(req, { age_years: 30, national_id: '', activity_experience: null })).toEqual(
      expect.arrayContaining(['national_id', 'activity_experience']),
    );
  });
  it('passes when required fields are present', () => {
    expect(
      missingRequiredFields(req, { age_years: 30, national_id: '1101700203450', activity_experience: 'hiked before' }),
    ).toEqual([]);
  });
  it('ignores fields that are not required', () => {
    expect(missingRequiredFields(req, { age_years: 30, national_id: 'x', activity_experience: 'y', equipment_size: null })).toEqual([]);
  });
});
