import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { startScheduler } from './modules/scheduler/scheduler.js';

const app = createApp();

const server = app.listen(env.port, () => {
  logger.info(`Tripder API listening on :${env.port}`, { env: env.nodeEnv });
  if (env.schedulerEnabled) startScheduler();
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
