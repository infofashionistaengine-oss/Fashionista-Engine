import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The test database and Redis slot from docker-compose.yml. Set the TEST_ variables to use others.
    env: {
      NODE_ENV: "test",
      CLIENT_URL: "http://localhost:3000",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/fashionista_test",
      REDIS_URL: process.env.TEST_REDIS_URL ?? "redis://127.0.0.1:6379/1",
    },
    globalSetup: "./tests/globalSetup.js",
    include: ["tests/**/*.test.js"],
    fileParallelism: false, // the files share one database
  },
});
