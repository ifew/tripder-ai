import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireRole, requireAdmin } from '../../middleware/authn.js';
import * as ctrl from './organizerRequests.controller.js';

export const organizerRequestsRouter = Router();

// Traveler-facing
organizerRequestsRouter.post('/organizer-requests', authenticate, requireRole('traveler'), asyncHandler(ctrl.submit));
organizerRequestsRouter.get('/organizer-requests/me', authenticate, asyncHandler(ctrl.getMine));

// Admin-facing
organizerRequestsRouter.get('/admin/organizer-requests', authenticate, requireAdmin, asyncHandler(ctrl.adminList));
organizerRequestsRouter.get('/admin/organizer-requests/:id', authenticate, requireAdmin, asyncHandler(ctrl.adminDetail));
organizerRequestsRouter.post('/admin/organizer-requests/:id/approve', authenticate, requireAdmin, asyncHandler(ctrl.approve));
organizerRequestsRouter.post('/admin/organizer-requests/:id/reject', authenticate, requireAdmin, asyncHandler(ctrl.reject));
