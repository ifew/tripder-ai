import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireAdmin } from '../../middleware/authn.js';
import { validate } from '../../http/validate.js';
import { ok } from '../../http/respond.js';
import * as svc from './moderation.service.js';

const submitSchema = z.object({ trip_id: z.number().int().positive(), reason: z.string().min(1).max(255), detail: z.string().max(2000).nullish() });
const listSchema = z.object({ status: z.string().nullish(), page: z.coerce.number().int().min(1).default(1), page_size: z.coerce.number().int().min(1).max(100).default(20) });
const updateSchema = z.object({ status: z.string().min(1), decision_reason: z.string().max(2000).nullish() });

export const moderationRouter = Router();

// Public-ish: any authenticated user can report content.
moderationRouter.post('/content-reports', authenticate, asyncHandler(async (req, res) => {
  ok(res, await svc.submitReport(req.auth!.id, validate(submitSchema, req.body)));
}));

// Admin moderation queue (additive endpoints per D4).
moderationRouter.get('/admin/content-reports', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  ok(res, await svc.adminList(validate(listSchema, req.query)));
}));
moderationRouter.get('/admin/content-reports/:id', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  ok(res, await svc.adminDetail(BigInt(req.params.id!)));
}));
moderationRouter.put('/admin/content-reports/:id', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  ok(res, await svc.updateStatus(req.auth!.id, BigInt(req.params.id!), validate(updateSchema, req.body)));
}));
