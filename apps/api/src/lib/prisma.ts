import { PrismaClient } from '@prisma/client';

/** Single shared Prisma client. Lazily connects on first query. */
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export type Tx = Parameters<Parameters<PrismaClient['$transaction']>[0]>[0];
