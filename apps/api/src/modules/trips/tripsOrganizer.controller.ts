import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { createTripSchema, updateTripSchema, listSchema, closeSchema } from './tripsOrganizer.validators.js';
import * as svc from './tripsOrganizer.service.js';

export async function create(req: Request, res: Response): Promise<void> {
  const input = validate(createTripSchema, req.body);
  ok(res, await svc.createTrip(req.auth!.id, input));
}
export async function update(req: Request, res: Response): Promise<void> {
  const input = validate(updateTripSchema, req.body);
  ok(res, await svc.updateTrip(req.auth!.id, BigInt(req.params.id!), input));
}
export async function list(req: Request, res: Response): Promise<void> {
  const params = validate(listSchema, req.query);
  ok(res, await svc.listTrips(req.auth!.id, params));
}
export async function open(req: Request, res: Response): Promise<void> {
  ok(res, await svc.openTrip(req.auth!.id, BigInt(req.params.id!)));
}
export async function close(req: Request, res: Response): Promise<void> {
  const input = validate(closeSchema, req.body);
  ok(res, await svc.closeTrip(req.auth!.id, BigInt(req.params.id!), input.close_reason));
}
