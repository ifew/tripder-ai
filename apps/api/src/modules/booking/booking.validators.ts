import { z } from 'zod';
import { isThaiMobile, isThaiNationalId } from '../../lib/validators.js';

const travelerDetails = z.object({
  first_name: z.string().min(1).max(120),
  last_name: z.string().min(1).max(120),
  phone: z.string().refine(isThaiMobile, 'invalid_thai_mobile'),
  email: z.string().email(),
  emergency_phone: z.string().refine(isThaiMobile, 'invalid_thai_mobile'),
  emergency_relation: z.string().min(1).max(120),
  medical_condition: z.string().min(1),
  national_id: z
    .string()
    .refine((v) => v === '' || isThaiNationalId(v), 'invalid_national_id')
    .nullish(),
  activity_experience: z.string().nullish(),
  equipment_size: z.string().max(50).nullish(),
  food_allergy: z.string().nullish(),
  food_preference: z.string().max(100).nullish(),
  age_years: z.number().int().min(0).max(120),
});

const consent = z.object({
  consent_type: z.string().min(1),
  consent_version: z.string().min(1),
  accepted_at: z.string().min(1),
});

export const createBookingSchema = z.object({
  trip_id: z.number().int().positive(),
  trip_package_id: z.number().int().positive().nullish(),
  traveler_details: travelerDetails,
  accepted_consents: z.array(consent).default([]),
});

export const myBookingsSchema = z.object({
  booking_status: z.string().nullish(),
  payment_status: z.string().nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
