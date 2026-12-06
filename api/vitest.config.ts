import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The integration suites share one test database and reset it before each
    // test, so test files must not run at the same time.
    fileParallelism: false,
  },
});
