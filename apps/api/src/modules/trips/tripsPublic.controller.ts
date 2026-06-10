import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { browseSchema } from './tripsPublic.validators.js';
import * as svc from './tripsPublic.service.js';

export async function browse(req: Request, res: Response): Promise<void> {
  const params = validate(browseSchema, req.query);
  ok(res, await svc.browse(params));
}

export async function detail(req: Request, res: Response): Promise<void> {
  ok(res, await svc.detail(BigInt(req.params.id!)));
}
