import { mkdir, access, constants } from 'node:fs/promises';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

/**
 * Startup readiness checks (U18 / risks: storage misconfig, DB). Verifies DB
 * connectivity and that the file storage root is writable before serving traffic.
 */
export async function runStartupChecks(): Promise<void> {
  // DB
  await prisma.$queryRaw`SELECT 1`;
  logger.info('Startup check: database reachable');

  // Storage
  await mkdir(env.storage.root, { recursive: true });
  await access(env.storage.root, constants.W_OK);
  logger.info('Startup check: storage writable', { root: env.storage.root });

  // Secrets sanity in production
  if (env.isProd) {
    const weak = [env.jwt.accessSecret, env.jwt.refreshSecret, env.signedUrl.secret].some((s) => s.startsWith('dev-') || s.length < 16);
    if (weak) throw new Error('Refusing to start: weak secrets configured in production');
  }
}
