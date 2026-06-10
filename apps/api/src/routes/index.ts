import { Router } from 'express';
import { healthRouter } from './health.js';
import { authRouter } from '../modules/auth/auth.routes.js';
import { profileRouter } from '../modules/profile/profile.routes.js';

/** Aggregates all feature routers under /api. */
export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
apiRouter.use(profileRouter);
