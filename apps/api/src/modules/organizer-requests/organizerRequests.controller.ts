import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import * as svc from './organizerRequests.service.js';
import {
  submitOrganizerRequestSchema,
  adminListSchema,
  rejectSchema,
  approveSchema,
} from './organizerRequests.validators.js';

export async function submit(req: Request, res: Response): Promise<void> {
  const input = validate(submitOrganizerRequestSchema, req.body);
  ok(res, await svc.submitRequest(req.auth!.id, input));
}

export async function getMine(req: Request, res: Response): Promise<void> {
  ok(res, await svc.getMyRequest(req.auth!.id));
}

export async function adminList(req: Request, res: Response): Promise<void> {
  const params = validate(adminListSchema, req.query);
  ok(res, await svc.adminList(params));
}

export async function adminDetail(req: Request, res: Response): Promise<void> {
  ok(res, await svc.adminDetail(req.auth!.id, BigInt(req.params.id!)));
}

export async function approve(req: Request, res: Response): Promise<void> {
  validate(approveSchema, req.body);
  ok(res, await svc.approve(req.auth!.id, BigInt(req.params.id!)));
}

export async function reject(req: Request, res: Response): Promise<void> {
  const input = validate(rejectSchema, req.body);
  ok(res, await svc.reject(req.auth!.id, BigInt(req.params.id!), input.rejection_reason));
}
