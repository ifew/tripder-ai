import { Router } from 'express';
import { healthRouter } from './health.js';
import { authRouter } from '../modules/auth/auth.routes.js';
import { profileRouter } from '../modules/profile/profile.routes.js';
import { uploadsRouter } from '../modules/uploads/uploads.routes.js';
import { filesRouter } from '../modules/files/files.routes.js';
import { organizerRequestsRouter } from '../modules/organizer-requests/organizerRequests.routes.js';
import { tripsPublicRouter } from '../modules/trips/tripsPublic.routes.js';
import { tripsOrganizerRouter } from '../modules/trips/tripsOrganizer.routes.js';
import { payoutRouter } from '../modules/payout/payout.routes.js';
import { costRouter } from '../modules/cost/cost.routes.js';
import { bookingRouter } from '../modules/booking/booking.routes.js';
import { paymentRouter } from '../modules/payment/payment.routes.js';
import { remarksRouter } from '../modules/remarks/remarks.routes.js';
import { notificationsRouter } from '../modules/notifications/notifications.routes.js';
import { reportsRouter } from '../modules/reports/reports.routes.js';
import { moderationRouter } from '../modules/moderation/moderation.routes.js';
import { auditRouter } from '../modules/audit/audit.routes.js';

/** Aggregates all feature routers under /api. */
export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
apiRouter.use(profileRouter);
apiRouter.use(uploadsRouter);
apiRouter.use(filesRouter);
apiRouter.use(organizerRequestsRouter);
apiRouter.use(tripsPublicRouter);
apiRouter.use(payoutRouter);
apiRouter.use(tripsOrganizerRouter);
apiRouter.use(costRouter);
apiRouter.use(bookingRouter);
apiRouter.use(paymentRouter);
apiRouter.use(remarksRouter);
apiRouter.use(notificationsRouter);
apiRouter.use(reportsRouter);
apiRouter.use(moderationRouter);
apiRouter.use(auditRouter);
