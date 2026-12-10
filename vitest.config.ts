import { defineConfig } from 'vitest/config';

// `npm test` runs the service suite. `npm run task2` runs the task 2 tests only.
export default defineConfig(({ mode }) => {
  const tasks = mode === 'tasks';
  return {
    test: {
      include: [tasks ? 'tasks/**/*.test.ts' : 'test/**/*.test.ts'],
      globalSetup: tasks ? [] : ['test/global-setup.ts'],
      fileParallelism: false,
      env: {
        DATABASE_URL:
          process.env.TEST_DATABASE_URL ?? 'postgres://app:app@localhost:5433/approvals_test',
      },
    },
  };
});
