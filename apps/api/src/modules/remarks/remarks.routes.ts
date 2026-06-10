import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved } from '../../middleware/authn.js';
import { validate } from '../../http/validate.js';
import { ok } from '../../http/respond.js';
import * as svc from './remarks.service.js';

const remarkSchema = z.object({ remark_text: z.string().min(1).max(2000) });

export const remarksRouter = Router();
const og = [authenticate, requireOrganizerApproved] as const;

remarksRouter.post(
  '/organizer/bookings/:id/remarks',
  ...og,
  asyncHandler(async (req, res) => {
    const input = validate(remarkSchema, req.body);
    ok(res, await svc.addBookingRemark(req.auth!.id, BigInt(req.params.id!), input.remark_text));
  }),
);

remarksRouter.post(
  '/organizer/travelers/:userId/remarks',
  ...og,
  asyncHandler(async (req, res) => {
    const input = validate(remarkSchema, req.body);
    ok(res, await svc.addUserRemark(req.auth!.id, BigInt(req.params.userId!), input.remark_text));
  }),
);
