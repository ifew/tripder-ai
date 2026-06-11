/**
 * Pure booking business rules (detail-requirement §2.6, §1.8). No DB/framework deps.
 */

export interface TripRequirements {
  require_national_id: boolean;
  require_experience: boolean;
  require_equipment_size: boolean;
  require_food_allergy: boolean;
  require_food_preference: boolean;
  min_age_override: number | null;
}

export interface TravelerDetails {
  national_id?: string | null;
  activity_experience?: string | null;
  equipment_size?: string | null;
  food_allergy?: string | null;
  food_preference?: string | null;
  age_years: number;
}

/** Effective minimum age = max(system min_age, trip override). */
export function effectiveMinAge(systemMinAge: number, override: number | null): number {
  return override != null ? Math.max(systemMinAge, override) : systemMinAge;
}

export function isAgeEligible(age: number, minAge: number): boolean {
  return age >= minAge;
}

/** Returns the list of required fields the traveler left blank (empty = complete). */
export function missingRequiredFields(req: TripRequirements, d: TravelerDetails): string[] {
  const missing: string[] = [];
  const blank = (v: string | null | undefined) => v == null || v.trim() === '';
  if (req.require_national_id && blank(d.national_id)) missing.push('national_id');
  if (req.require_experience && blank(d.activity_experience)) missing.push('activity_experience');
  if (req.require_equipment_size && blank(d.equipment_size)) missing.push('equipment_size');
  if (req.require_food_allergy && blank(d.food_allergy)) missing.push('food_allergy');
  if (req.require_food_preference && blank(d.food_preference)) missing.push('food_preference');
  return missing;
}
