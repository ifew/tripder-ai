import { describe } from 'vitest';

/**
 * Integration tests need a real Postgres (migrated). They run only when
 * TRIPDER_DB_TESTS=1 so the pure-logic suite stays green in any environment.
 * Setup: docker compose up -d && npm run prisma:deploy, then TRIPDER_DB_TESTS=1 npm test.
 */
export const dbDescribe = process.env.TRIPDER_DB_TESTS === '1' ? describe : describe.skip;
