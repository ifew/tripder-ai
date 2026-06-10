import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Rate limiter factory. Default is the spec's 3 req/s (detail-requirement §7.7),
 * applied per-route to auth/booking/search/sensitive endpoints. Disabled under test.
 */
export function makeRateLimiter(perSecond = env.rateLimitPerSecond) {
  return rateLimit({
    windowMs: 1000,
    limit: perSecond,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    handler: (req, res) => {
      res.status(429).json({ code: 'too_many_requests', message: 'Too many requests', details: null, trace_id: req.traceId ?? 'unknown' });
    },
  });
}

export const authRateLimiter = makeRateLimiter();
