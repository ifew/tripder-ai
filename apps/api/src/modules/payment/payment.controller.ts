import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { paymentProofSchema, organizerBookingsSchema, verifySchema, rejectPaymentSchema, rejectBookingSchema } from './payment.validators.js';
import * as svc from './payment.service.js';

export async function uploadProof(req: Request, res: Response): Promise<void> {
  const input = validate(paymentProofSchema, req.body);
  ok(res, await svc.uploadProof(req.auth!.id, BigInt(req.params.id!), input));
}
export async function organizerBookings(req: Request, res: Response): Promise<void> {
  const params = validate(organizerBookingsSchema, req.query);
  ok(res, await svc.organizerBookings(req.auth!.id, params));
}
export async function organizerBookingDetail(req: Request, res: Response): Promise<void> {
  ok(res, await svc.organizerBookingDetail(req.auth!.id, BigInt(req.params.id!)));
}
export async function verifyPayment(req: Request, res: Response): Promise<void> {
  const input = validate(verifySchema, req.body);
  ok(res, await svc.verifyPayment(req.auth!.id, BigInt(req.params.id!), BigInt(input.payment_record_id)));
}
export async function rejectPayment(req: Request, res: Response): Promise<void> {
  const input = validate(rejectPaymentSchema, req.body);
  ok(res, await svc.rejectPayment(req.auth!.id, BigInt(req.params.id!), BigInt(input.payment_record_id), input.rejection_reason));
}
export async function rejectBooking(req: Request, res: Response): Promise<void> {
  const input = validate(rejectBookingSchema, req.body);
  ok(res, await svc.rejectBooking(req.auth!.id, BigInt(req.params.id!), input.rejection_reason));
}
