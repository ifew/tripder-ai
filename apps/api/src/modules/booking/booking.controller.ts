import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { errors } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { buildPromptpayQrForUser } from '../payout/payout.service.js';
import { createBookingSchema, myBookingsSchema } from './booking.validators.js';
import * as svc from './booking.service.js';

export async function create(req: Request, res: Response): Promise<void> {
  const input = validate(createBookingSchema, req.body);
  ok(res, await svc.createBooking(req.auth!.id, input));
}

export async function mine(req: Request, res: Response): Promise<void> {
  const params = validate(myBookingsSchema, req.query);
  ok(res, await svc.myBookings(req.auth!.id, params));
}

export async function detail(req: Request, res: Response): Promise<void> {
  ok(res, await svc.getBooking({ id: req.auth!.id, role: req.auth!.role }, BigInt(req.params.id!)));
}

/** Booking-scoped PromptPay QR — visible only to the booking owner. */
export async function paymentQr(req: Request, res: Response): Promise<void> {
  const booking = await prisma.booking.findUnique({ where: { id: BigInt(req.params.id!) }, include: { trip: true } });
  if (!booking) throw errors.notFound('Booking not found');
  if (booking.user_id !== req.auth!.id) throw errors.forbidden('Not the owner of this booking');
  ok(res, await buildPromptpayQrForUser(booking.trip.organizer_user_id));
}
