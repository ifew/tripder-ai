import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate } from '../../middleware/authn.js';
import { makeRateLimiter } from '../../http/rateLimit.js';
import * as ctrl from './booking.controller.js';

export const bookingRouter = Router();

// Booking creation is rate-limited per §7.7.
bookingRouter.post('/bookings', authenticate, makeRateLimiter(), asyncHandler(ctrl.create));
bookingRouter.get('/bookings/me', authenticate, asyncHandler(ctrl.mine));
bookingRouter.get('/bookings/:id', authenticate, asyncHandler(ctrl.detail));
bookingRouter.get('/bookings/:id/payment-qr', authenticate, asyncHandler(ctrl.paymentQr));
