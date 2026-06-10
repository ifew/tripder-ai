import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate } from '../../middleware/authn.js';
import * as ctrl from './profile.controller.js';

export const profileRouter = Router();

profileRouter.get('/profile', authenticate, asyncHandler(ctrl.getProfile));
profileRouter.put('/profile', authenticate, asyncHandler(ctrl.updateProfile));
