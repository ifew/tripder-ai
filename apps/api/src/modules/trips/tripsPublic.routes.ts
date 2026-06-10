import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { makeRateLimiter } from '../../http/rateLimit.js';
import * as ctrl from './tripsPublic.controller.js';

export const tripsPublicRouter = Router();

// Search endpoint is rate-limited per §7.7.
tripsPublicRouter.get('/trips', makeRateLimiter(), asyncHandler(ctrl.browse));
tripsPublicRouter.get('/trips/:id', asyncHandler(ctrl.detail));
