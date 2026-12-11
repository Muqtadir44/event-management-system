import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    testTimeout: 25000,
    hookTimeout: 30000,
    fileParallelism: false,
  },
});
