import { z } from 'zod';
import { isGoogleMapUrl } from '../../lib/validators.js';

const packageSchema = z.object({
  name: z.string().min(1).max(120),
  price_per_person: z.number().nonnegative(),
  included_text: z.string().nullish(),
  excluded_text: z.string().nullish(),
});

const requirementsSchema = z.object({
  require_national_id: z.boolean().default(false),
  require_experience: z.boolean().default(false),
  require_equipment_size: z.boolean().default(false),
  require_food_allergy: z.boolean().default(false),
  require_food_preference: z.boolean().default(false),
  min_age_override: z.number().int().min(0).nullish(),
});

const policiesSchema = z.object({
  refund_policy_text: z.string().min(1),
  risk_policy_text: z.string().min(1),
  pdpa_policy_text: z.string().min(1).optional(),
  health_consent_text: z.string().min(1).optional(),
});

export const createTripSchema = z
  .object({
    title: z.string().min(1).max(255),
    activity_type: z.string().min(1).max(100),
    destination_name: z.string().min(1).max(255),
    meeting_point: z.string().min(1).max(255),
    google_map_url: z.string().refine(isGoogleMapUrl, 'invalid_google_map_url').nullish(),
    travel_date: z.coerce.date(),
    cutoff_at: z.coerce.date(),
    capacity: z.number().int().positive(),
    min_age: z.number().int().min(0).default(20),
    description: z.string().nullish(),
    preparation_items: z.string().nullish(),
    packages: z.array(packageSchema).default([]), // U7: opening without packages is allowed
    booking_requirements: requirementsSchema.optional(),
    policies: policiesSchema,
    image_file_tokens: z.array(z.string()).default([]),
  })
  .superRefine((val, ctx) => {
    if (val.cutoff_at.getTime() >= val.travel_date.getTime()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'cutoff_must_be_before_travel_date', path: ['cutoff_at'] });
    }
  });

export const updateTripSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  destination_name: z.string().min(1).max(255).optional(),
  meeting_point: z.string().min(1).max(255).optional(),
  google_map_url: z.string().refine(isGoogleMapUrl, 'invalid_google_map_url').nullish(),
  capacity: z.number().int().positive().optional(),
  description_fields: z.object({ preparation_text: z.string().nullish(), additional_note: z.string().nullish() }).optional(),
  image_file_tokens: z.array(z.string()).optional(),
});

export const listSchema = z.object({
  status: z.enum(['draft', 'open', 'closed', 'cancelled']).nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const closeSchema = z.object({ close_reason: z.string().max(500).nullish() });

export type CreateTripInput = z.infer<typeof createTripSchema>;
export type UpdateTripInput = z.infer<typeof updateTripSchema>;
