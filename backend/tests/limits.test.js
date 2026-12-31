import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redis } from "../src/config/redis.js";
import { monitor } from "../src/config/monitor.js";
import { visitorOf } from "../src/middlewares/rateLimit.js";
import { checkBot } from "../src/modules/auth/turnstile.js";
import { askCode, cleanStart, closeStores, get, net, post, signIn } from "./helpers.js";

const ASHA = "asha@example.com";
let errors;
beforeEach(async () => {
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  await cleanStart();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
afterAll(closeStores);

describe("bot check", () => {
  const refused = async (res) => {
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("BOT_CHECK_FAILED");
    expect(net.mails).toHaveLength(0);
    expect(await redis.keys("otp*")).toEqual([]); // no code, and nothing taken from the daily cap
    expect(await redis.keys("limit:otp-email*")).toEqual([]); // nothing taken from this customer's limit
  };
  const answer = (body) => () => net.json({ success: true, hostname: "localhost", action: "sign-in", ...body });

  it("asks Cloudflare with our key and the token from the page", async () => {
    await askCode(ASHA, { turnstileToken: "from-page" });
    expect(net.botChecks).toEqual([{ secret: "test-turnstile-key", response: "from-page" }]);
  });

  it.each([null, "", 7, ["a"], "x".repeat(2049)])("refuses a missing or odd token without asking Cloudflare (%#)", async (turnstileToken) => {
    await refused(await post("/auth/otp/request", { email: ASHA, turnstileToken }));
    expect(net.botChecks).toHaveLength(0);
  });

  it.each([
    ["a wrong token", answer({ success: false, "error-codes": ["invalid-input-response"] })],
    ["an expired or used token", answer({ success: false, "error-codes": ["timeout-or-duplicate"] })],
    ["a token from another website", answer({ hostname: "evil.example" })],
    ["a token from Cloudflare's test page", answer({ hostname: "example.com", action: undefined })],
    ["a token made for another action", answer({ action: "newsletter" })],
    ["a token without an action", answer({ action: undefined })],
    ["success that is not exactly true", answer({ success: "true" })],
    ["an empty answer", () => net.json(null)],
    ["an error page", () => new Response("<h1>502</h1>", { status: 502 })],
    ["no connection", () => { throw new TypeError("fetch failed"); }],
  ])("refuses %s", async (_, cloudflare) => {
    net.cloudflare = cloudflare;
    await refused(await askCode(ASHA));
  });

  it("gives up when Cloudflare never answers", async () => {
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => { expect(ms).toBe(5000); return AbortSignal.abort(new Error("timed out")); });
    net.cloudflare = (_, { signal }) => new Promise((_, reject) => { if (signal.aborted) reject(signal.reason); });
    await refused(await askCode(ASHA));
  });

  it("accepts a token once, even if Cloudflare accepts it again", async () => {
    expect((await askCode(ASHA, { turnstileToken: "same" })).status).toBe(200);
    expect((await askCode("ravi@example.com", { turnstileToken: "same" })).body.error.code).toBe("BOT_CHECK_FAILED");
    const [key] = await redis.keys("turnstile:*");
    expect(key).not.toContain("same");
    expect(await redis.ttl(key)).toBeGreaterThan(295);
  });

  it("accepts a token once when it is sent many times together", async () => {
    const all = await Promise.all(Array.from({ length: 10 }, (_, i) => askCode(`user${i}@example.com`, { turnstileToken: "same" })));
    expect(all.filter((res) => res.status === 200)).toHaveLength(1);
    expect(net.mails).toHaveLength(1);
  });

  it("does not use up a customer's limit when a bot fails it", async () => {
    const good = net.cloudflare;
    net.cloudflare = answer({ success: false });
    for (let i = 0; i < 10; i++) expect((await askCode(ASHA, { ip: "198.51.100.9" })).status).toBe(403);
    net.cloudflare = good;
    expect((await askCode(ASHA)).status).toBe(200);
  });

  it("reports a wrong secret key in the log, without the key", async () => {
    net.cloudflare = answer({ success: false, "error-codes": ["invalid-input-secret"] });
    await refused(await askCode(ASHA));
    expect(errors.mock.calls.flat().join(" ")).toContain("invalid-input-secret");
    expect(errors.mock.calls.flat().join(" ")).not.toContain("test-turnstile-key");
  });

  it("works with Cloudflare's own test keys, which is what they really answer", async () => {
    const [pass, fail, spent] = [1, 2, 3].map((n) => `${n}x0000000000000000000000000000000AA`);
    const token = "XXXX.DUMMY.TOKEN.XXXX";
    net.cloudflare = ({ secret }) => net.json(secret === pass
      ? { success: true, "error-codes": [], hostname: "example.com", metadata: { result_with_testing_key: true } }
      : { success: false, "error-codes": [secret === fail ? "invalid-input-response" : "timeout-or-duplicate"] });
    await checkBot(token, "sign-in", pass);
    await checkBot(token, "sign-in", pass); // the test token is the same every time
    await expect(checkBot(token, "sign-in", fail)).rejects.toMatchObject({ code: "BOT_CHECK_FAILED" });
    await expect(checkBot(token, "sign-in", spent)).rejects.toMatchObject({ code: "BOT_CHECK_FAILED" });
    await expect(checkBot("", "sign-in", pass)).rejects.toMatchObject({ code: "BOT_CHECK_FAILED" });

    // The same answer to a real key is refused
    net.cloudflare = answer({ hostname: "example.com", action: undefined });
    await expect(checkBot(token, "sign-in", "0x4AAAAAAAreal-key")).rejects.toMatchObject({ code: "BOT_CHECK_FAILED" });
  });
});

describe("rate limits", () => {
  const limited = (res) => {
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("RATE_LIMITED");
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(0);
  };

  it("send one code a minute to an email, however it is written and wherever it is asked from", async () => {
    expect((await askCode(ASHA)).status).toBe(200);
    const res = await askCode("ASHA@example.com", { ip: "198.51.100.7" });
    limited(res);
    expect(Number(res.headers["retry-after"])).toBeLessThanOrEqual(60);
    expect(net.mails).toHaveLength(1);
    expect((await askCode("ravi@example.com")).status).toBe(200);
  });

  it("send one code when an email is asked for many times together", async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) => askCode(ASHA, { ip: `198.51.100.${i}` })));
    expect(net.mails).toHaveLength(1);
  });

  it("send 5 codes an hour to an email", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await askCode(ASHA)).status).toBe(200);
      await redis.del(`limit:otp-email-minute:${ASHA}`);
    }
    const res = await askCode(ASHA);
    limited(res);
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(3500);
    expect(net.mails).toHaveLength(5);
  });

  it("allow 20 code requests an hour from one address, counted before the bot check", async () => {
    net.cloudflare = () => net.json({ success: false });
    for (let i = 0; i < 20; i++) expect((await askCode(ASHA)).status).toBe(403);
    const res = await askCode(ASHA);
    limited(res);
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(3500);
    expect(net.botChecks).toHaveLength(20);
    expect((await askCode(ASHA, { ip: "198.51.100.7" })).status).toBe(403);
  });

  it("allow 20 guesses in 15 minutes from one address, across all emails", async () => {
    for (let i = 0; i < 20; i++) expect((await post("/auth/otp/verify", { email: `user${i}@example.com`, code: "123456" })).status).toBe(400);
    const res = await post("/auth/otp/verify", { email: ASHA, code: "123456" });
    limited(res);
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(890);
    expect(Number(res.headers["retry-after"])).toBeLessThanOrEqual(900);
  });

  it("allow 100 requests a minute from one address, except for health checks", async () => {
    const all = await Promise.all(Array.from({ length: 101 }, () => get("/nope")));
    expect(all.filter((res) => res.status === 404)).toHaveLength(100);
    limited(all.find((res) => res.status !== 404));
    expect((await get("/health")).status).toBe(200);
  });

  it("can't be escaped with a made-up X-Forwarded-For", async () => {
    net.cloudflare = () => net.json({ success: false });
    // One proxy in front (TRUST_PROXY=1): it adds the real address last, after whatever the visitor sent
    for (let i = 0; i < 20; i++) await askCode(ASHA, { ip: `10.0.0.${i}, 203.0.113.50` });
    limited(await askCode(ASHA, { ip: "10.9.9.9, 203.0.113.50" }));
  });

  it("count a whole IPv6 block as one visitor", () => {
    expect(visitorOf("2001:db8:1:2:3:4:5:6")).toBe("2001:db8:1:2::/64");
    expect(visitorOf("2001:DB8:1:2::9")).toBe("2001:db8:1:2::/64");
    expect(visitorOf("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(visitorOf("::1")).toBe("0:0:0:0::/64");
    expect(visitorOf("::ffff:203.0.113.1")).toBe("203.0.113.1");
    expect(visitorOf("203.0.113.1")).toBe("203.0.113.1");
  });
});

// The test cap is 10 emails a day (vitest.config.js)
describe("daily cap", () => {
  const askMany = (from, to) => Promise.all(Array.from({ length: to - from }, (_, i) => askCode(`user${from + i}@example.com`, { ip: `198.51.100.${from + i}` })));
  let alert;
  beforeEach(() => { alert = vi.spyOn(monitor, "alert"); });

  it("holds when requests arrive together", async () => {
    const all = await askMany(0, 30);
    expect(all.filter((res) => res.status === 200)).toHaveLength(10);
    const refused = all.filter((res) => res.status !== 200);
    expect(new Set(refused.map((res) => `${res.status} ${res.body.error.code}`))).toEqual(new Set(["503 OTP_UNAVAILABLE"]));
    expect(net.codes()).toHaveLength(10);
    expect(await redis.keys("otp:*")).toHaveLength(10);
    await vi.waitFor(() => expect(net.alerts()).toHaveLength(2));
  });

  it("sends one alert at 80% and one at 100%, by email and to Sentry", async () => {
    await askMany(0, 7);
    expect(alert).not.toHaveBeenCalled();
    await askMany(7, 8);
    await vi.waitFor(() => expect(net.alerts()).toHaveLength(1));
    expect(net.alerts()[0].subject).toContain("80%");
    await askMany(8, 9);
    expect(alert).toHaveBeenCalledTimes(1);
    await askMany(9, 10);
    await vi.waitFor(() => expect(net.alerts()).toHaveLength(2));
    expect(net.alerts()[1].subject).toContain("100%");
    await askMany(10, 15);
    expect(net.alerts()).toHaveLength(2);
    expect(alert.mock.calls.flat()).toEqual(net.alerts().map((m) => m.subject));
  });

  it("does not affect customers who are already signed in", async () => {
    const { cookie } = await signIn(ASHA);
    await askMany(0, 9);
    expect((await askCode("late@example.com")).body.error.code).toBe("OTP_UNAVAILABLE");
    expect((await get("/auth/me", cookie)).status).toBe(200);
  });

  it("starts again the next day", async () => {
    await askMany(0, 11);
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 24 * 60 * 60 * 1000 });
    expect((await askCode("tomorrow@example.com")).status).toBe(200);
  });

  it("still sends codes when the alert can't be sent", async () => {
    net.brevo = (body) => (body.to[0].email === "owner@example.com" ? net.json({ code: "invalid_parameter" }, 400) : net.json({}, 201));
    const all = await askMany(0, 10);
    expect(all.every((res) => res.status === 200)).toBe(true);
    await vi.waitFor(() => expect(errors.mock.calls.filter(([m]) => m.startsWith("Daily limit alert"))).toHaveLength(2));
  });
});
