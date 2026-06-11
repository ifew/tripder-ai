import { z } from 'zod';

export const DOCUMENT_TYPES = ['national_id', 'business_license', 'guide_license', 'bank_book'] as const;
/** Minimum documents required for a submittable organizer request (TC-08/TC-09). */
export const REQUIRED_DOCUMENT_TYPES = ['national_id', 'bank_book'] as const;

export const submitOrganizerRequestSchema = z.object({
  request_note: z.string().max(2000).nullish(),
  documents: z
    .array(
      z.object({
        document_type: z.enum(DOCUMENT_TYPES),
        file_token: z.string().min(1),
      }),
    )
    .min(1),
});

export const adminListSchema = z.object({
  status: z.enum(['submitted', 'approved', 'rejected']).nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const rejectSchema = z.object({
  rejection_reason: z.string().min(1).max(2000),
});

export const approveSchema = z.object({
  approval_note: z.string().max(2000).nullish(),
});

export type SubmitOrganizerRequestInput = z.infer<typeof submitOrganizerRequestSchema>;
