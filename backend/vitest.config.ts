import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts'],
    // Provide the env the app validates at import time, so unit tests run
    // without a real .env or database.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test?schema=public',
      JWT_SECRET: 'test-secret-at-least-16-chars-long',
      JWT_EXPIRES_IN: '1h',
    },
  },
});
