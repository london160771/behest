import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { environment: 'node', include: ['test/live/**/*.test.js'], testTimeout: 60000, fileParallelism: false },
});
