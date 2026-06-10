import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { optionalAuth } from '../../middleware/authn.js';
import { download } from './files.controller.js';

export const filesRouter = Router();

// Signed download — optionalAuth so the actor is recorded in the audit log when present.
filesRouter.get('/files/:id', optionalAuth, asyncHandler(download));
