import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved } from '../../middleware/authn.js';
import * as ctrl from './tripsOrganizer.controller.js';

export const tripsOrganizerRouter = Router();

const guard = [authenticate, requireOrganizerApproved] as const;

tripsOrganizerRouter.post('/organizer/trips', ...guard, asyncHandler(ctrl.create));
tripsOrganizerRouter.get('/organizer/trips', ...guard, asyncHandler(ctrl.list));
tripsOrganizerRouter.put('/organizer/trips/:id', ...guard, asyncHandler(ctrl.update));
tripsOrganizerRouter.post('/organizer/trips/:id/open', ...guard, asyncHandler(ctrl.open));
tripsOrganizerRouter.post('/organizer/trips/:id/close', ...guard, asyncHandler(ctrl.close));
