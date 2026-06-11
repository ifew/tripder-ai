import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireAdmin } from '../../middleware/authn.js';
import { validate } from '../../http/validate.js';
import { ok } from '../../http/respond.js';
import { prisma } from '../../lib/prisma.js';

const listSchema = z.object({
  entity_type: z.string().nullish(),
  action_type: z.string().nullish(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(50),
});

export const auditRouter = Router();

// Admin audit-log viewer (U16).
auditRouter.get('/admin/audit-logs', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  const p = validate(listSchema, req.query);
  const where = {
    ...(p.entity_type ? { entity_type: p.entity_type } : {}),
    ...(p.action_type ? { action_type: p.action_type } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { created_at: 'desc' }, skip: (p.page - 1) * p.page_size, take: p.page_size }),
    prisma.auditLog.count({ where }),
  ]);
  ok(res, {
    items: rows.map((r) => ({ id: r.id, actor_user_id: r.actor_user_id, action_type: r.action_type, entity_type: r.entity_type, entity_id: r.entity_id, detail: r.detail, created_at: r.created_at })),
    pagination: { page: p.page, page_size: p.page_size, total },
  });
}));
