import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";

// Before the app is loaded: a server with only the database and the website's address, as until the shop is live
vi.hoisted(() => { for (const name of ["REDIS_URL", "OTP_SECRET", "TURNSTILE_SECRET_KEY", "BREVO_API_KEY", "MAIL_FROM", "ALERT_EMAIL", "ADMIN_EMAIL", "ADMIN_PASSWORD"]) process.env[name] = ""; });

const { env } = await import("../src/config/env.js");
const { remove } = await import("../src/config/memory.js");
const { prisma } = await import("../src/config/prisma.js");
const { createOtp, useOtp } = await import("../src/modules/auth/otp.js");
const { cookieOf, get, post, wrongFor } = await import("./helpers.js");

let log;
let warn;
let who = 0;
let email;
beforeEach(() => {
  log = vi.spyOn(console, "log").mockImplementation(() => {});
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url) => { throw new Error(`A test tried to reach ${url}`); });
  email = `keyless${++who}@example.com`; // memory is not emptied between tests, so each has its own customer
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
afterAll(async () => { await prisma.user.deleteMany(); await prisma.$disconnect(); });

const ask = (to = email, ip = `198.51.100.${who}`) => post("/auth/otp/request", { email: to, turnstileToken: null }, { ip });
const codeInLog = () => log.mock.calls.flat().join("\n").match(/code is (\d{6})/)?.[1];
const LATER = (seconds) => vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + seconds * 1000 });

it("signs in and out with the code from the log, and never puts the code in the answer", async () => {
  expect(env.REDIS_URL).toBeUndefined();
  const asked = await ask();
  expect(asked.status).toBe(200);
  expect(asked.body).toEqual({ expiresIn: 300, resendIn: 60 });
  expect(JSON.stringify([asked.text, asked.headers])).not.toContain(codeInLog());

  const res = await post("/auth/otp/verify", { email, code: codeInLog() });
  expect(res.status).toBe(200);
  const cookie = cookieOf(res);
  expect((await get("/auth/me", cookie)).body.user.email).toBe(email);
  expect((await post("/auth/otp/verify", { email, code: codeInLog() })).body.error.code).toBe("OTP_INVALID"); // works once

  expect((await post("/auth/logout", undefined, { cookie })).status).toBe(204);
  expect((await get("/auth/me", cookie)).status).toBe(401);
});

it("ends codes after 5 minutes and sessions after 7 days", async () => {
  const code = await createOtp(email);
  LATER(301);
  expect(await useOtp(email, code)).toBe(false);
  vi.useRealTimers();

  await ask();
  const cookie = cookieOf(await post("/auth/otp/verify", { email, code: codeInLog() }));
  LATER(7 * 24 * 3600 - 60);
  expect((await get("/auth/me", cookie)).status).toBe(200);
  vi.useRealTimers();
  LATER(7 * 24 * 3600 + 1);
  expect((await get("/auth/me", cookie)).status).toBe(401);
});

it("allows only 5 attempts, also when guesses arrive together", async () => {
  const code = await createOtp(email);
  const guesses = [...Array(5).fill(wrongFor(code)), ...Array(20).fill(code)];
  expect(await Promise.all(guesses.map((guess) => useOtp(email, guess)))).toEqual(Array(25).fill(false));
  const second = await createOtp(email);
  for (let i = 0; i < 4; i++) expect(await useOtp(email, wrongFor(second))).toBe(false);
  expect(await useOtp(email, second)).toBe(true);
});

it("keeps the limit of one code a minute, and starts again after it", async () => {
  expect((await ask()).status).toBe(200);
  const again = await ask();
  expect(again.status).toBe(429);
  expect(Number(again.headers["retry-after"])).toBeGreaterThan(50);
  LATER(61);
  expect((await ask()).status).toBe(200);
});

it("keeps the daily cap, and writes its alerts to the log", async () => {
  LATER(3 * 24 * 3600); // a day no other test has used
  remove(`otp-emails:${new Date().toISOString().slice(0, 10)}`);
  const all = await Promise.all(Array.from({ length: 15 }, (_, i) => ask(`cap${i}@example.com`, `203.0.113.${i + 10}`)));
  expect(all.filter((res) => res.status === 200)).toHaveLength(10);
  expect(all.filter((res) => res.body.error?.code === "OTP_UNAVAILABLE")).toHaveLength(5);
  expect(warn.mock.calls.flat()).toEqual([expect.stringContaining("80%"), expect.stringContaining("100%")]);
});

it("has no password sign-in for admins without ADMIN_EMAIL and ADMIN_PASSWORD", async () => {
  for (const password of ["undefined", "x"]) {
    const res = await post("/auth/admin/login", { email, password });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("ADMIN_LOGIN_OFF");
    expect(res.headers["set-cookie"]).toBeUndefined();
  }
});

it("says in the health check that Redis is not set", async () => {
  expect((await get("/health")).body).toEqual({ status: "ok", database: "ok", redis: "not set" });
});
