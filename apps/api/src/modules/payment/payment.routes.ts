import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved } from '../../middleware/authn.js';
import { makeRateLimiter } from '../../http/rateLimit.js';
import * as ctrl from './payment.controller.js';

export const paymentRouter = Router();

// Traveler proof upload (rate-limited per §7.7).
paymentRouter.post('/bookings/:id/payment-proof', authenticate, makeRateLimiter(), asyncHandler(ctrl.uploadProof));

// Organizer booking management.
const og = [authenticate, requireOrganizerApproved] as const;
paymentRouter.get('/organizer/bookings', ...og, asyncHandler(ctrl.organizerBookings));
paymentRouter.get('/organizer/bookings/:id', ...og, asyncHandler(ctrl.organizerBookingDetail));
paymentRouter.post('/organizer/bookings/:id/payment-verify', ...og, asyncHandler(ctrl.verifyPayment));
paymentRouter.post('/organizer/bookings/:id/payment-reject', ...og, asyncHandler(ctrl.rejectPayment));
paymentRouter.post('/organizer/bookings/:id/reject', ...og, asyncHandler(ctrl.rejectBooking));
