import cron from 'node-cron';
import { logger } from '../../lib/logger.js';
import { runAllJobs } from './jobs.js';

let running = false;

/**
 * Registers the hourly job runner (detail-requirement §1.13). Gated behind
 * SCHEDULER_ENABLED. A simple in-process lock prevents overlapping runs.
 */
export function startScheduler(): void {
  // At minute 0 of every hour, ICT (UTC+7).
  cron.schedule(
    '0 * * * *',
    async () => {
      if (running) {
        logger.warn('Scheduler tick skipped — previous run still in progress');
        return;
      }
      running = true;
      try {
        await runAllJobs(new Date());
      } catch (e) {
        logger.error('Scheduler run failed', { error: (e as Error).message });
      } finally {
        running = false;
      }
    },
    { timezone: 'Asia/Bangkok' },
  );
  logger.info('Scheduler started (hourly, Asia/Bangkok)');
}
