import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate } from '../../middleware/authn.js';
import { env } from '../../config/env.js';
import { upload } from './uploads.controller.js';

const uploader = multer({ storage: multer.memoryStorage(), limits: { fileSize: env.storage.maxUploadBytes } });

export const uploadsRouter = Router();

uploadsRouter.post('/uploads', authenticate, uploader.single('file'), asyncHandler(upload));
