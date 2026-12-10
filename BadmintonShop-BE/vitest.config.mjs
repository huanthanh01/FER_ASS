import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.{js,mjs,cjs}'],
    hookTimeout: 120000,
    testTimeout: 30000,
    fileParallelism: false,
  },
});
