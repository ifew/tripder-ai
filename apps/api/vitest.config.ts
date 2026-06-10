import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    // Integration tests that need a real Postgres set TRIPDER_DB_TESTS=1.
    // Without it they self-skip so the pure-logic suite stays green anywhere.
  },
});
