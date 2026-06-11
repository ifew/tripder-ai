import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { updateProfileSchema } from './profile.validators.js';
import * as profileService from './profile.service.js';

export async function getProfile(req: Request, res: Response): Promise<void> {
  ok(res, await profileService.getProfile(req.auth!.id));
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const input = validate(updateProfileSchema, req.body);
  ok(res, await profileService.updateProfile(req.auth!.id, input));
}
