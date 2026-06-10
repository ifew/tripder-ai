import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { traceMiddleware } from './http/trace.js';
import { errorMiddleware, notFoundMiddleware } from './http/errorMiddleware.js';
import { apiRouter } from './routes/index.js';

/** Builds the Express app. Exported separately from the server so tests can mount it with Supertest. */
export function createApp(): Express {
  const app = express();

  // BigInt ids serialise as JSON numbers (api-design contracts use `number`).
  app.set('json replacer', (_key: string, value: unknown) => (typeof value === 'bigint' ? Number(value) : value));

  app.use(helmet());
  app.use(cors({ origin: env.webBaseUrl === '*' ? true : [env.webBaseUrl], credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(traceMiddleware);

  app.use('/api', apiRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
