import { z } from 'zod';
import { isBankAccountNumber, isThaiMobile, isThaiNationalId } from '../../lib/validators.js';

export const bankAccountSchema = z.object({
  account_name: z.string().min(1).max(255),
  bank_name: z.string().min(1).max(120),
  branch_name: z.string().max(120).nullish(),
  account_type: z.string().min(1).max(50),
  account_number: z.string().refine(isBankAccountNumber, 'invalid_bank_account_number'),
});

export const promptpaySchema = z
  .object({
    promptpay_type: z.enum(['phone', 'national_id']),
    promptpay_value: z.string().min(1),
  })
  .superRefine((val, ctx) => {
    const ok = val.promptpay_type === 'phone' ? isThaiMobile(val.promptpay_value) : isThaiNationalId(val.promptpay_value);
    if (!ok) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'invalid_promptpay_value', path: ['promptpay_value'] });
  });

export type BankAccountInput = z.infer<typeof bankAccountSchema>;
export type PromptpayInput = z.infer<typeof promptpaySchema>;
