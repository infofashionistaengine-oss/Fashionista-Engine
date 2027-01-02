import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { env } from "../src/config/env.js";
import { prisma } from "../src/config/prisma.js";
import { redis } from "../src/config/redis.js";
import { cleanStart, closeStores, cookieOf, get, post, signIn } from "./helpers.js";

const ADMIN = "admin@example.com";
const PASSWORD = env.ADMIN_PASSWORD;
let logged;
beforeEach(async () => {
  logged = ["log", "info", "warn", "error"].map((level) => vi.spyOn(console, level).mockImplementation(() => {}));
  await cleanStart();
});
afterEach(() => vi.restoreAllMocks());
afterAll(closeStores);

const login = (body, options) => post("/auth/admin/login", body, options);

it("signs in with the email and password from the settings, as an admin", async () => {
  const res = await login({ email: " ADMIN@example.com ", password: PASSWORD });
  expect(res.status).toBe(200);
  expect(res.body.user).toEqual({ id: expect.any(String), email: ADMIN, name: null, role: "ADMIN" });
  expect(res.headers["cache-control"]).toBe("no-store");
  for (const part of ["HttpOnly", "SameSite=Lax"]) expect(res.headers["set-cookie"][0]).toContain(part);
  expect((await get("/auth/me", cookieOf(res))).body).toEqual(res.body);
});

it("makes an existing customer with that email an admin, and ends the sign-in this browser had", async () => {
  const before = await signIn(ADMIN);
  expect(before.res.body.user.role).toBe("CUSTOMER");
  const res = await login({ email: ADMIN, password: PASSWORD }, { cookie: before.cookie });
  expect(res.body.user).toMatchObject({ id: before.res.body.user.id, role: "ADMIN" });
  expect((await get("/auth/me", before.cookie)).status).toBe(401);
});

it("gives one answer for a wrong email and a wrong password, and changes nothing", async () => {
  const wrong = [
    await login({ email: ADMIN, password: `${PASSWORD}x` }),
    await login({ email: ADMIN, password: PASSWORD.toUpperCase() }),
    await login({ email: ADMIN, password: ` ${PASSWORD}` }),
    await login({ email: "asha@example.com", password: PASSWORD }),
  ];
  for (const res of wrong) {
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: { code: "ADMIN_LOGIN_INVALID", message: "The email or password is wrong." } });
    expect(res.headers["set-cookie"]).toBeUndefined();
  }
  expect(await prisma.user.count()).toBe(0);
});

it.each([undefined, {}, { email: ADMIN }, { email: ADMIN, password: "" }, { email: ADMIN, password: { $ne: null } }, { email: ADMIN, password: "x".repeat(201) }, { email: "admin", password: PASSWORD }])("refuses odd input (%#)", async (body) => {
  const res = await login(body);
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("INVALID_INPUT");
});

it("allows 10 tries in 15 minutes from one address, even if the next one is right", async () => {
  for (let i = 0; i < 10; i++) expect((await login({ email: ADMIN, password: `wrong-${i}` })).status).toBe(401);
  const res = await login({ email: ADMIN, password: PASSWORD });
  expect(res.status).toBe(429);
  expect(Number(res.headers["retry-after"])).toBeGreaterThan(890);
  expect((await login({ email: ADMIN, password: PASSWORD }, { ip: "198.51.100.7" })).status).toBe(200);
});

it("can't be used from another website", async () => {
  for (const origin of [null, "https://evil.example"]) expect((await login({ email: ADMIN, password: PASSWORD }, { origin })).body.error.code).toBe("ORIGIN_NOT_ALLOWED");
});

it("never logs the password", async () => {
  await login({ email: ADMIN, password: "a-wrong-password" });
  vi.spyOn(redis, "set").mockRejectedValue(new Error("Redis is out of memory"));
  expect((await login({ email: ADMIN, password: PASSWORD })).status).toBe(500);
  const logs = JSON.stringify(logged.flatMap((spy) => spy.mock.calls));
  expect(logs).toContain("Redis is out of memory");
  for (const secret of [PASSWORD, "a-wrong-password"]) expect(logs).not.toContain(secret);
});
