import { logger } from '../../lib/logger.js';

/**
 * Scheduler entry point. Real jobs (reminders, auto-close, retention) are registered in U17.
 * Stubbed here so the server boots; gated behind SCHEDULER_ENABLED.
 */
export function startScheduler(): void {
  logger.info('Scheduler enabled (jobs registered in U17)');
}
