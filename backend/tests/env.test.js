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
  ...good, SHOP_LIVE: "1", NODE_ENV: "production", CLIENT_URL: "https://shop.example.com", TRUST_PROXY: "2",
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
    const message = messageFor({ SHOP_LIVE: "1", DATABASE_URL: "" });
    for (const name of [...Object.keys(good), "SENTRY_DSN", "TRUST_PROXY"]) expect(message).toContain(name);
  });

  it("needs only the database and the website's address until the shop is live", () => {
    const { NODE_ENV, CLIENT_URL, DATABASE_URL } = live;
    const env = parseEnv({ NODE_ENV, CLIENT_URL, DATABASE_URL });
    for (const name of ["REDIS_URL", "OTP_SECRET", "TURNSTILE_SECRET_KEY", "BREVO_API_KEY", "MAIL_FROM", "ALERT_EMAIL", "SENTRY_DSN", "TRUST_PROXY"]) expect(env.notReady.join()).toContain(name);
    const message = messageFor({ NODE_ENV });
    expect(message).toContain("CLIENT_URL");
    expect(message).toContain("DATABASE_URL");
    expect(message).not.toContain("REDIS_URL");
  });

  it("leaves out a wrong key until the shop is live, and says so without its value", () => {
    const env = parseEnv({ ...live, SHOP_LIVE: "", REDIS_URL: "https://hunter2.upstash.io" });
    expect(env.REDIS_URL).toBeUndefined();
    expect(env.notReady).toEqual([expect.stringContaining("REDIS_URL: must be an address like")]);
    expect(env.notReady.join()).not.toContain("hunter2");
  });

  it("takes an admin email and password, or neither", () => {
    expect(parseEnv(live)).not.toHaveProperty("ADMIN_PASSWORD");
    const both = { ...live, SHOP_LIVE: "", ADMIN_EMAIL: " Owner@Example.com ", ADMIN_PASSWORD: "twelve-chars" };
    expect(parseEnv(both)).toMatchObject({ ADMIN_EMAIL: "owner@example.com", ADMIN_PASSWORD: "twelve-chars", notReady: [] });

    const short = parseEnv({ ...both, ADMIN_PASSWORD: "hunter2" });
    expect(short).not.toHaveProperty("ADMIN_PASSWORD");
    expect(short.notReady).toEqual(["ADMIN_PASSWORD: must be at least 12 characters"]);
    expect(parseEnv({ ...both, ADMIN_EMAIL: "" }).notReady).toEqual(["ADMIN_EMAIL: is missing"]);
    expect(messageFor({ ...both, SHOP_LIVE: "1", ADMIN_PASSWORD: "hunter2" })).toContain("ADMIN_PASSWORD");
  });

  it("does not guess what SHOP_LIVE=yes means", () => {
    expect(messageFor({ ...live, SHOP_LIVE: "yes" })).toContain("SHOP_LIVE");
  });

  it("never prints a value, because it may be a secret", () => {
    expect(messageFor({ ...good, DATABASE_URL: "mysql://root:hunter2@host/db", PORT: "hunter2" })).not.toContain("hunter2");
    expect(messageFor({ ...good, SHOP_LIVE: "1", OTP_SECRET: "hunter2", MAIL_FROM: "hunter2", SENTRY_DSN: "hunter2" })).not.toContain("hunter2");
  });

  it("reduces CLIENT_URL to the origin that browsers send", () => {
    expect(parseEnv({ ...good, CLIENT_URL: "https://Shop.example.com/home/" }).CLIENT_URL).toBe("https://shop.example.com");
  });

  it("accepts a complete production set", () => {
    expect(parseEnv(live)).toMatchObject({ NODE_ENV: "production", TRUST_PROXY: 2, notReady: [] });
  });

  it.each([
    ["CLIENT_URL", "http://shop.example.com", "https://"],
    ["TRUST_PROXY", "", "proxies"],
    ["SENTRY_DSN", "", "missing"],
    ["REDIS_URL", "", "missing"],
    ["BREVO_API_KEY", "", "missing"],
    ["TURNSTILE_SECRET_KEY", "", "missing"],
    ["NODE_ENV", "development", "production"],
    ["TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA", "test key"],
    ["TURNSTILE_SECRET_KEY", "2x0000000000000000000000000000000AA", "test key"],
    ["TURNSTILE_SECRET_KEY", "3x0000000000000000000000000000000AA", "test key"],
  ])("refuses to open the shop with %s=%s", (name, value, reason) => {
    const message = messageFor({ ...live, [name]: value });
    expect(message).toContain(name);
    expect(message).toContain(reason);
  });
});
