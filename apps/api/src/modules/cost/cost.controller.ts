import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { createCostMasterSchema, listCostMasterSchema, addCostItemsSchema } from './cost.validators.js';
import * as svc from './cost.service.js';

export async function listMasters(req: Request, res: Response): Promise<void> {
  const params = validate(listCostMasterSchema, req.query);
  ok(res, await svc.listCostMasters(req.auth!.id, params.is_active ?? null));
}
export async function createMaster(req: Request, res: Response): Promise<void> {
  const input = validate(createCostMasterSchema, req.body);
  ok(res, await svc.createCostMaster(req.auth!.id, input.name));
}
export async function addCostItems(req: Request, res: Response): Promise<void> {
  const input = validate(addCostItemsSchema, req.body);
  ok(res, await svc.addCostItems(req.auth!.id, BigInt(req.params.id!), input));
}
