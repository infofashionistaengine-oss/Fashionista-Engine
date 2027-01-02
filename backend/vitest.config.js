import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The test database and Redis slot from docker-compose.yml. Set the TEST_ variables to use others.
    env: {
      NODE_ENV: "test",
      CLIENT_URL: "http://localhost:3000",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/fashionista_test",
      REDIS_URL: process.env.TEST_REDIS_URL ?? "redis://127.0.0.1:6379/1",
      TRUST_PROXY: "1",
      // Made-up values. tests/helpers.js answers in place of Cloudflare and Brevo, so nothing leaves this computer.
      OTP_SECRET: "only-for-tests-only-for-tests-only-for-tests",
      OTP_DAILY_LIMIT: "10",
      TURNSTILE_SECRET_KEY: "test-turnstile-key",
      BREVO_API_KEY: "test-brevo-key",
      MAIL_FROM: "shop@example.com",
      ALERT_EMAIL: "owner@example.com",
      SENTRY_DSN: "",
      ADMIN_EMAIL: "Admin@Example.com",
      ADMIN_PASSWORD: "only-for-tests-password",
    },
    globalSetup: "./tests/globalSetup.js",
    include: ["tests/**/*.test.js"],
    fileParallelism: false, // the files share one database
  },
});
