import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

const good = {
  NODE_ENV: "development",
  CLIENT_URL: "http://localhost:3000",
  DATABASE_URL: "postgresql://user:pass@host:5432/db",
  REDIS_URL: "rediss://default:pass@host:6379",
  OTP_SECRET: "x".repeat(32),
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
  BREVO_API_KEY: "key",
  MAIL_FROM: "shop@example.com",
  ALERT_EMAIL: "owner@example.com",
};
const live = {
  ...good, NODE_ENV: "production", CLIENT_URL: "https://shop.example.com", TRUST_PROXY: "2",
  TURNSTILE_SECRET_KEY: "0x4AAAAAAAreal", SENTRY_DSN: "https://key@o1.ingest.sentry.io/1",
};
const messageFor = (source) => {
  try { parseEnv(source); } catch (err) { return err.message; }
  throw new Error("expected parseEnv to fail");
};

describe("environment variables", () => {
  it("accepts a complete set and fills in the port", () => {
    expect(parseEnv(good)).toMatchObject({ PORT: 5000, DATABASE_URL: good.DATABASE_URL });
    expect(parseEnv({ ...good, PORT: "8080" }).PORT).toBe(8080);
    expect(parseEnv({ ...good, OTP_DAILY_LIMIT: "", SENTRY_DSN: "" })).toMatchObject({ OTP_DAILY_LIMIT: 200, TRUST_PROXY: 0 });
  });

  it("lists every missing or empty variable at once", () => {
    const message = messageFor({ DATABASE_URL: "" });
    for (const name of Object.keys(good)) expect(message).toContain(name);
  });

  it("never prints a value, because it may be a secret", () => {
    expect(messageFor({ ...good, DATABASE_URL: "mysql://root:hunter2@host/db", PORT: "hunter2" })).not.toContain("hunter2");
    expect(messageFor({ ...good, OTP_SECRET: "hunter2", MAIL_FROM: "hunter2", SENTRY_DSN: "hunter2" })).not.toContain("hunter2");
  });

  it("reduces CLIENT_URL to the origin that browsers send", () => {
    expect(parseEnv({ ...good, CLIENT_URL: "https://Shop.example.com/home/" }).CLIENT_URL).toBe("https://shop.example.com");
  });

  it("accepts a complete production set", () => {
    expect(parseEnv(live)).toMatchObject({ NODE_ENV: "production", TRUST_PROXY: 2 });
  });

  it.each([
    ["CLIENT_URL", "http://shop.example.com", "https://"],
    ["TRUST_PROXY", "", "proxies"],
    ["SENTRY_DSN", "", "alerts"],
    ["TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA", "test key"],
    ["TURNSTILE_SECRET_KEY", "2x0000000000000000000000000000000AA", "test key"],
    ["TURNSTILE_SECRET_KEY", "3x0000000000000000000000000000000AA", "test key"],
  ])("refuses to start in production with %s=%s", (name, value, reason) => {
    const message = messageFor({ ...live, [name]: value });
    expect(message).toContain(name);
    expect(message).toContain(reason);
  });
});
