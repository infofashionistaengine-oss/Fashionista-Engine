import request from "supertest";
import { vi } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";
import { redis } from "../src/config/redis.js";

export const ORIGIN = "http://localhost:3000";
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/**
 * Stands in for the internet. Change `cloudflare` or `brevo` in a test to make them answer differently.
 * Any other address throws, so a test can't reach a real service by accident.
 */
export const net = {
  reset() {
    net.mails = [];
    net.botChecks = [];
    net.cloudflare = () => json({ success: true, hostname: "localhost", action: "sign-in", "error-codes": [] });
    net.brevo = () => json({ messageId: "<1@example.com>" }, 201);
    vi.stubGlobal("fetch", async (url, init) => {
      const body = JSON.parse(init.body);
      if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
        net.botChecks.push(body);
        return net.cloudflare(body, init);
      }
      if (url === "https://api.brevo.com/v3/smtp/email") {
        net.mails.push({ to: body.to[0].email, subject: body.subject, text: body.textContent, html: body.htmlContent });
        return net.brevo(body, init);
      }
      throw new Error(`A test tried to reach ${url}`);
    });
  },
  json,
  alerts: () => net.mails.filter((m) => m.to === "owner@example.com"),
  codes: () => net.mails.filter((m) => m.to !== "owner@example.com"),
  codeFor: (email) => net.mails.findLast((m) => m.to === email)?.text.match(/\b\d{6}\b/)?.[0],
};

export async function cleanStart() {
  net.reset();
  await redis.flushdb();
  await prisma.user.deleteMany();
}

export async function closeStores() {
  vi.unstubAllGlobals();
  await redis.flushdb();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
  await redis.quit();
}

let tokens = 0;
/** A request from our own website. `ip` is what the proxy in front of the API would report. */
export function post(path, body, { ip = "203.0.113.1", origin = ORIGIN, cookie } = {}) {
  const req = request(app).post(`/api/v1${path}`).set("X-Forwarded-For", ip);
  if (origin) req.set("Origin", origin);
  if (cookie) req.set("Cookie", cookie);
  return req.send(body);
}
export const get = (path, cookie) => {
  const req = request(app).get(`/api/v1${path}`).set("X-Forwarded-For", "203.0.113.1");
  return cookie ? req.set("Cookie", cookie) : req;
};
export const askCode = (email, { turnstileToken = `token-${++tokens}`, ...options } = {}) => post("/auth/otp/request", { email, turnstileToken }, options);
export const cookieOf = (res) => res.headers["set-cookie"]?.[0].split(";")[0];

export async function signIn(email, { cookie, ip } = {}) {
  await redis.del(`limit:otp-email-minute:${email}`);
  await askCode(email, { ip });
  const res = await post("/auth/otp/verify", { email, code: net.codeFor(email) }, { cookie, ip });
  return { res, cookie: cookieOf(res) };
}
export const wrongFor = (code) => (code === "000000" ? "111111" : "000000");
