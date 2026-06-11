import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate } from '../../middleware/authn.js';
import { validate } from '../../http/validate.js';
import { ok } from '../../http/respond.js';
import * as svc from './notifications.service.js';

const listSchema = z.object({
  is_read: z.coerce.boolean().nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const notificationsRouter = Router();

notificationsRouter.get(
  '/notifications',
  authenticate,
  asyncHandler(async (req, res) => {
    const params = validate(listSchema, req.query);
    ok(res, await svc.list(req.auth!.id, params));
  }),
);

notificationsRouter.post(
  '/notifications/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    ok(res, await svc.markRead(req.auth!.id, BigInt(req.params.id!)));
  }),
);
