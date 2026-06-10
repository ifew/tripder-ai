import { z } from 'zod';

export const paymentProofSchema = z.object({
  payment_method: z.enum(['bank_transfer', 'promptpay_qr']),
  proof_file_token: z.string().min(1),
  reference_note: z.string().max(500).nullish(),
});

export const organizerBookingsSchema = z.object({
  trip_id: z.coerce.number().int().positive().nullish(),
  booking_status: z.string().nullish(),
  payment_status: z.string().nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const verifySchema = z.object({
  payment_record_id: z.number().int().positive(),
  verify_note: z.string().max(500).nullish(),
});

export const rejectPaymentSchema = z.object({
  payment_record_id: z.number().int().positive(),
  rejection_reason: z.string().min(1).max(500),
});

export const rejectBookingSchema = z.object({
  rejection_reason: z.string().min(1).max(500),
});

export type PaymentProofInput = z.infer<typeof paymentProofSchema>;
