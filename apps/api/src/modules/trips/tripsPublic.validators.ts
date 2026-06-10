import { z } from 'zod';

export const browseSchema = z.object({
  activity_type: z.string().max(100).nullish(),
  destination_name: z.string().max(255).nullish(),
  travel_date_from: z.coerce.date().nullish(),
  travel_date_to: z.coerce.date().nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export type BrowseParams = z.infer<typeof browseSchema>;
