import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved, requireAdmin } from '../../middleware/authn.js';
import { validate } from '../../http/validate.js';
import { ok } from '../../http/respond.js';
import * as svc from './reports.service.js';

const pageSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const reportsRouter = Router();
const og = [authenticate, requireOrganizerApproved] as const;

reportsRouter.get('/reports/organizer/trips', ...og, asyncHandler(async (req, res) => {
  ok(res, await svc.organizerTripReport(req.auth!.id, validate(pageSchema, req.query)));
}));

reportsRouter.get('/reports/organizer/refunds', ...og, asyncHandler(async (req, res) => {
  ok(res, await svc.organizerRefundReport(req.auth!.id, validate(pageSchema, req.query)));
}));

reportsRouter.get('/reports/admin/organizer-performance', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  ok(res, await svc.adminOrganizerPerformance(validate(pageSchema, req.query)));
}));
