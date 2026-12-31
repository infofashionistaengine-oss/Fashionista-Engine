import { createHmac } from "node:crypto";
import express from "express";
import request from "supertest";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../src/config/env.js";
import { prisma } from "../src/config/prisma.js";
import { redis } from "../src/config/redis.js";
import { requireAdmin } from "../src/middlewares/auth.js";
import { errorHandler } from "../src/middlewares/errors.js";
import { createOtp, useOtp } from "../src/modules/auth/otp.js";
import { cookieOptions } from "../src/modules/auth/sessions.js";
import { askCode, cleanStart, closeStores, cookieOf, get, net, ORIGIN, post, signIn, wrongFor } from "./helpers.js";

const ASHA = "asha@example.com";
let logged;

beforeEach(async () => {
  logged = ["log", "info", "warn", "error"].map((level) => vi.spyOn(console, level).mockImplementation(() => {}));
  await cleanStart();
});
afterEach(() => vi.restoreAllMocks());
afterAll(closeStores);
const logs = () => JSON.stringify(logged.flatMap((spy) => spy.mock.calls));

describe("sign in", () => {
  it("emails a code, and the code signs the customer in", async () => {
    const asked = await askCode(ASHA);
    expect(asked.status).toBe(200);
    expect(asked.body).toEqual({ expiresIn: 300, resendIn: 60 });
    expect(await prisma.user.count()).toBe(0); // no account before the email is proven
    expect(net.mails).toHaveLength(1);
    expect(net.mails[0].html).toContain(net.codeFor(ASHA));
    expect(net.mails[0].subject).not.toMatch(/\d{6}/);

    const res = await post("/auth/otp/verify", { email: ASHA, code: net.codeFor(ASHA) });
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: expect.any(String), email: ASHA, name: null, role: "CUSTOMER" });
    expect(res.headers["cache-control"]).toBe("no-store");

    const me = await get("/auth/me", cookieOf(res));
    expect(me.status).toBe(200);
    expect(me.body).toEqual(res.body);
  });

  it("answers the same for a new and an existing email", async () => {
    await prisma.user.create({ data: { email: ASHA } });
    const [existing, fresh] = [await askCode(ASHA), await askCode("new@example.com")];
    const seen = ({ status, body, headers: { date, etag, ...headers } }) => ({ status, body, headers });
    expect(seen(fresh)).toEqual(seen(existing));
  });

  it("treats capitals and spaces as the same email, stored in lowercase", async () => {
    await signIn(ASHA);
    await redis.del(`limit:otp-email-minute:${ASHA}`);
    await askCode("  ASHA@Example.com ");
    expect(net.mails.at(-1).to).toBe(ASHA);
    const res = await post("/auth/otp/verify", { email: "Asha@EXAMPLE.com", code: ` ${net.codeFor(ASHA)} ` });
    expect(res.status).toBe(200);
    expect(await prisma.user.findMany({ select: { email: true } })).toEqual([{ email: ASHA }]);
  });

  it.each([undefined, "", "asha", "asha@", 42, { $ne: null }, `${"a".repeat(250)}@example.com`])("refuses %o as an email", async (email) => {
    const res = await askCode(email);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_INPUT");
    expect(net.botChecks).toHaveLength(0);
  });

  it("refuses a request without a body", async () => {
    expect((await post("/auth/otp/request")).status).toBe(400);
    expect((await post("/auth/otp/verify")).status).toBe(400);
  });

  it("says so when the email can't be sent, and forgets the code", async () => {
    net.brevo = () => net.json({ code: "unauthorized", message: `Key not found for ${ASHA}` }, 401);
    const res = await askCode(ASHA);
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("EMAIL_FAILED");
    expect(await redis.exists(`otp:${ASHA}`)).toBe(0);
    expect(logs()).toContain("Brevo answered 401 (unauthorized)");
    expect(logs()).not.toContain(ASHA);
  });
});

describe("codes", () => {
  const verify = (code, email = ASHA) => post("/auth/otp/verify", { email, code });

  it("are kept only as an HMAC-SHA256 hash, for 5 minutes", async () => {
    await askCode(ASHA);
    const code = net.codeFor(ASHA);
    const saved = await redis.hgetall(`otp:${ASHA}`);
    expect(saved).toEqual({ hash: createHmac("sha256", env.OTP_SECRET).update(`${ASHA}:${code}`).digest("hex"), attempts: "0" });
    expect(await redis.ttl(`otp:${ASHA}`)).toBeGreaterThan(295);
    expect(await redis.ttl(`otp:${ASHA}`)).toBeLessThanOrEqual(300);
  });

  it("work once", async () => {
    await askCode(ASHA);
    const code = net.codeFor(ASHA);
    expect((await verify(code)).status).toBe(200);
    const again = await verify(code);
    expect(again.status).toBe(400);
    expect(again.body.error.code).toBe("OTP_INVALID");
    expect(again.headers["set-cookie"]).toBeUndefined();
  });

  it("work only for the email they were sent to", async () => {
    await askCode(ASHA);
    await askCode("ravi@example.com");
    if (net.codeFor(ASHA) !== net.codeFor("ravi@example.com")) expect((await verify(net.codeFor(ASHA), "ravi@example.com")).status).toBe(400);
    expect((await verify(net.codeFor(ASHA))).status).toBe(200);
  });

  it("stop working when they expire", async () => {
    await askCode(ASHA);
    await redis.pexpire(`otp:${ASHA}`, 1);
    await new Promise((done) => setTimeout(done, 20));
    expect((await verify(net.codeFor(ASHA))).body.error.code).toBe("OTP_INVALID");
  });

  it("stop working when a newer one is sent", async () => {
    const old = await createOtp(ASHA);
    let code = await createOtp(ASHA);
    while (code === old) code = await createOtp(ASHA);
    expect(await useOtp(ASHA, old)).toBe(false);
    expect(await useOtp(ASHA, code)).toBe(true);
  });

  it("allow a right guess on the 5th attempt, and none after 5 wrong ones", async () => {
    await askCode(ASHA);
    const code = net.codeFor(ASHA);
    for (let i = 0; i < 4; i++) expect((await verify(wrongFor(code))).status).toBe(400);
    expect((await verify(code)).status).toBe(200);

    const second = await createOtp(ASHA);
    for (let i = 0; i < 5; i++) expect((await verify(wrongFor(second))).status).toBe(400);
    expect((await verify(second)).body.error.code).toBe("OTP_INVALID");
  });

  it("allow only 5 attempts when guesses arrive together", async () => {
    const code = await createOtp(ASHA);
    // The right code is 6th in line behind 5 wrong ones, all sent before any answer comes back
    const guesses = [...Array(5).fill(wrongFor(code)), ...Array(20).fill(code)];
    expect(await Promise.all(guesses.map((guess) => useOtp(ASHA, guess)))).toEqual(Array(25).fill(false));
  });

  it("sign in only one of several identical requests sent together", async () => {
    await askCode(ASHA);
    const code = net.codeFor(ASHA);
    const all = await Promise.all(Array.from({ length: 12 }, (_, i) => post("/auth/otp/verify", { email: ASHA, code }, { ip: `198.51.100.${i}` })));
    expect(all.filter((res) => res.status === 200)).toHaveLength(1);
    expect(await redis.keys("session:*")).toHaveLength(1);
  });

  it.each(["12345", "1234567", "12a456", 123456, undefined])("refuse %o as a code", async (code) => {
    expect((await verify(code)).body.error.code).toBe("INVALID_INPUT");
  });
});

describe("sessions", () => {
  it("use the cookie settings from the TRD", async () => {
    const { res, cookie } = await signIn(ASHA);
    const header = res.headers["set-cookie"][0];
    for (const part of ["HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=604800"]) expect(header).toContain(part);
    expect(header).not.toContain("Domain");
    expect(cookieOptions("production")).toEqual({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    expect(cookieOptions("development").secure).toBe(false);

    const [key] = await redis.keys("session:*");
    expect(key).not.toContain(cookie.slice(4)); // only a hash of the ID is stored
    expect(await redis.ttl(key)).toBeGreaterThan(604_790);
  });

  it("get a new ID at every sign-in, and the old one stops working", async () => {
    const first = await signIn(ASHA);
    const second = await signIn(ASHA, { cookie: first.cookie });
    expect(second.cookie).not.toBe(first.cookie);
    expect((await get("/auth/me", first.cookie)).status).toBe(401);
    expect((await get("/auth/me", second.cookie)).status).toBe(200);
  });

  it("never take over an ID that someone planted in the browser", async () => {
    const planted = `sid=${"A".repeat(43)}`;
    const { cookie } = await signIn(ASHA, { cookie: planted });
    expect(cookie).not.toBe(planted);
    expect((await get("/auth/me", planted)).status).toBe(401);
  });

  it("end at sign out", async () => {
    const { cookie } = await signIn(ASHA);
    const res = await post("/auth/logout", undefined, { cookie });
    expect(res.status).toBe(204);
    expect(res.headers["set-cookie"][0]).toMatch(/^sid=;.*Expires=Thu, 01 Jan 1970/);
    expect(await redis.keys("session:*")).toHaveLength(0);
    expect((await get("/auth/me", cookie)).status).toBe(401);
    expect((await post("/auth/logout", undefined, { cookie })).status).toBe(401);
  });

  it("leave other devices signed in at sign out", async () => {
    const [phone, laptop] = [await signIn(ASHA), await signIn(ASHA)];
    await post("/auth/logout", undefined, { cookie: phone.cookie });
    expect((await get("/auth/me", laptop.cookie)).status).toBe(200);
  });

  it("are refused when missing, broken, expired, or the account is gone", async () => {
    for (const cookie of [undefined, "sid=", "sid=abc", "sid=../../etc", `other=1; sid=${"x".repeat(43)}`]) {
      const res = await get("/auth/me", cookie);
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("NOT_SIGNED_IN");
    }
    const { cookie } = await signIn(ASHA);
    await prisma.user.deleteMany();
    expect((await get("/auth/me", cookie)).status).toBe(401);
    const again = await signIn(ASHA);
    await redis.del(await redis.keys("session:*"));
    expect((await get("/auth/me", again.cookie)).status).toBe(401);
  });
});

describe("admin only", () => {
  const admin = express().get("/admin", requireAdmin, (req, res) => res.json({ ok: true })).use(errorHandler);
  const visit = (cookie = "") => request(admin).get("/admin").set("Cookie", cookie);

  it("lets in admins, and nobody else", async () => {
    expect((await visit()).status).toBe(401);
    const { cookie } = await signIn(ASHA);
    const refused = await visit(cookie);
    expect(refused.status).toBe(403);
    expect(refused.body.error.code).toBe("ADMIN_ONLY");

    // The role is changed in the database, and counts from the next request
    await prisma.user.update({ where: { email: ASHA }, data: { role: "ADMIN" } });
    expect((await visit(cookie)).status).toBe(200);
    await prisma.user.update({ where: { email: ASHA }, data: { role: "CUSTOMER" } });
    expect((await visit(cookie)).status).toBe(403);
  });

  it("can't be asked for at sign-in", async () => {
    await askCode(ASHA);
    const res = await post("/auth/otp/verify", { email: ASHA, code: net.codeFor(ASHA), role: "ADMIN" });
    expect(res.body.user.role).toBe("CUSTOMER");
  });
});

describe("other websites", () => {
  it.each([null, "https://evil.example", "http://localhost:3001", "http://localhost:3000.evil.example", "null"])("can't send requests (Origin: %s)", async (origin) => {
    const { cookie } = await signIn(ASHA);
    const before = net.mails.length;
    for (const [path, body] of [["/auth/otp/request", { email: "x@example.com", turnstileToken: "t" }], ["/auth/otp/verify", { email: ASHA, code: "123456" }], ["/auth/logout", {}]]) {
      const res = await post(path, body, { origin, cookie });
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("ORIGIN_NOT_ALLOWED");
    }
    expect(net.mails).toHaveLength(before);
    expect((await get("/auth/me", cookie)).status).toBe(200);
  });

  it("can't read answers: only our website is named, with cookies allowed", async () => {
    for (const origin of [ORIGIN, "https://evil.example"]) {
      const res = await post("/auth/otp/verify", { email: ASHA, code: "123456" }, { origin });
      expect(res.headers["access-control-allow-origin"]).toBe(ORIGIN);
      expect(res.headers["access-control-allow-credentials"]).toBe("true");
      expect(res.headers["x-content-type-options"]).toBe("nosniff"); // Helmet
    }
  });
});

it("never logs codes, cookies, tokens or keys", async () => {
  await askCode(ASHA, { turnstileToken: "secret-token" });
  const code = net.codeFor(ASHA);
  await post("/auth/otp/verify", { email: ASHA, code: wrongFor(code) });
  const res = await post("/auth/otp/verify", { email: ASHA, code });
  const cookie = cookieOf(res);

  // Failures are where values slip into logs: Redis errors carry the whole command
  const down = Object.assign(new Error("Redis is out of memory"), { command: { name: "eval", args: [code, cookie] } });
  vi.spyOn(redis, "eval").mockRejectedValue(down);
  expect((await post("/auth/otp/verify", { email: ASHA, code }, { cookie })).status).toBe(500);
  vi.mocked(redis.eval).mockRestore();
  net.cloudflare = () => { throw new Error("no network"); };
  await askCode("other@example.com", { turnstileToken: "secret-token-2" });

  expect(logs()).toContain("Redis is out of memory");
  for (const secret of [code, cookie.slice(4), "secret-token", env.OTP_SECRET, env.BREVO_API_KEY, env.TURNSTILE_SECRET_KEY]) expect(logs()).not.toContain(secret);
});
