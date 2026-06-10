import { z } from 'zod';

export const createCostMasterSchema = z.object({ name: z.string().min(1).max(120) });

export const listCostMasterSchema = z.object({ is_active: z.coerce.boolean().nullish() });

export const addCostItemsSchema = z.object({
  items: z
    .array(
      z.object({
        cost_master_item_id: z.number().int().positive().nullish(),
        item_name: z.string().min(1).max(120),
        amount: z.number().nonnegative(),
      }),
    )
    .min(1),
});

export type AddCostItemsInput = z.infer<typeof addCostItemsSchema>;
