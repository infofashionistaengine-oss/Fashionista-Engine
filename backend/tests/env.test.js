import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

const good = {
  NODE_ENV: "development",
  CLIENT_URL: "http://localhost:3000",
  DATABASE_URL: "postgresql://user:pass@host:5432/db",
  REDIS_URL: "rediss://default:pass@host:6379",
};
const messageFor = (source) => {
  try { parseEnv(source); } catch (err) { return err.message; }
  throw new Error("expected parseEnv to fail");
};

describe("environment variables", () => {
  it("accepts a complete set and fills in the port", () => {
    expect(parseEnv(good)).toMatchObject({ PORT: 5000, DATABASE_URL: good.DATABASE_URL });
    expect(parseEnv({ ...good, PORT: "8080" }).PORT).toBe(8080);
  });

  it("lists every missing or empty variable at once", () => {
    const message = messageFor({ DATABASE_URL: "" });
    for (const name of ["NODE_ENV", "CLIENT_URL", "DATABASE_URL", "REDIS_URL"]) expect(message).toContain(name);
  });

  it("never prints a value, because it may be a secret", () => {
    expect(messageFor({ ...good, DATABASE_URL: "mysql://root:hunter2@host/db", PORT: "hunter2" })).not.toContain("hunter2");
  });

  it("reduces CLIENT_URL to the origin that browsers send", () => {
    expect(parseEnv({ ...good, CLIENT_URL: "https://Shop.example.com/home/" }).CLIENT_URL).toBe("https://shop.example.com");
  });

  it("requires https for the website in production", () => {
    expect(messageFor({ ...good, NODE_ENV: "production" })).toContain("https://");
    expect(parseEnv({ ...good, NODE_ENV: "production", CLIENT_URL: "https://shop.example.com" }).NODE_ENV).toBe("production");
  });
});
