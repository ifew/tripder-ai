import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved } from '../../middleware/authn.js';
import * as ctrl from './cost.controller.js';

export const costRouter = Router();

const guard = [authenticate, requireOrganizerApproved] as const;

costRouter.get('/organizer/cost-masters', ...guard, asyncHandler(ctrl.listMasters));
costRouter.post('/organizer/cost-masters', ...guard, asyncHandler(ctrl.createMaster));
costRouter.post('/organizer/trips/:id/cost-items', ...guard, asyncHandler(ctrl.addCostItems));
