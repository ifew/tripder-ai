import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authRateLimiter } from '../../http/rateLimit.js';
import * as ctrl from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/auth/register', authRateLimiter, asyncHandler(ctrl.register));
authRouter.post('/auth/login', authRateLimiter, asyncHandler(ctrl.login));
authRouter.post('/auth/google', authRateLimiter, asyncHandler(ctrl.google));
authRouter.post('/auth/facebook', authRateLimiter, asyncHandler(ctrl.facebook));
authRouter.post('/auth/forgot-password', authRateLimiter, asyncHandler(ctrl.forgotPassword));
authRouter.post('/auth/reset-password', authRateLimiter, asyncHandler(ctrl.resetPassword));
// Additive (DLR refresh lifecycle / revoke support):
authRouter.post('/auth/refresh', authRateLimiter, asyncHandler(ctrl.refresh));
authRouter.post('/auth/logout', asyncHandler(ctrl.logout));
