import { z } from 'zod';
import { isThaiMobile } from '../../lib/validators.js';

export const updateProfileSchema = z.object({
  first_name: z.string().min(1).max(120),
  last_name: z.string().min(1).max(120),
  phone: z.string().refine(isThaiMobile, 'invalid_thai_mobile'),
  emergency_phone: z.string().refine(isThaiMobile, 'invalid_thai_mobile').nullish(),
  emergency_relation: z.string().max(120).nullish(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
