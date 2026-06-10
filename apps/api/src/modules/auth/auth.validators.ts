import { z } from 'zod';
import { isThaiMobile, passwordPolicyErrors } from '../../lib/validators.js';

const password = z.string().superRefine((val, ctx) => {
  for (const code of passwordPolicyErrors(val)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: code });
  }
});

const consent = z.object({
  consent_type: z.string().min(1),
  consent_version: z.string().min(1),
  accepted_at: z.string().min(1),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password,
  first_name: z.string().min(1).max(120),
  last_name: z.string().min(1).max(120),
  phone: z.string().refine(isThaiMobile, 'invalid_thai_mobile'),
  accepted_consents: z.array(consent).default([]),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const googleSchema = z.object({
  id_token: z.string().min(1),
  link_session_token: z.string().nullish(),
});

export const facebookSchema = z.object({
  access_token: z.string().min(1),
  link_session_token: z.string().nullish(),
});

export const forgotSchema = z.object({
  email: z.string().email(),
});

export const resetSchema = z.object({
  reset_token: z.string().min(1),
  new_password: password,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
