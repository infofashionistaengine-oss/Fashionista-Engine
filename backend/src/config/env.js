import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const urlOf = (protocol, example) => z.url({ protocol, error: `must be an address like ${example}` });
const email = z.email({ error: "must be an email address like name@example.com" });
const filled = z.string({ error: "is missing" }).min(1);

/** Cloudflare's public keys for development. They accept anyone, so production refuses to start with them. */
export const isTurnstileTestKey = (key) => /^[123]x0+AA$/.test(key);

/** The API can't run at all without these. Each phase adds the variables it needs here or in `launch`. */
const always = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  SHOP_LIVE: z.enum(["0", "1"], { error: "must be 1 when the shop is open to customers, otherwise empty" }).default("0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: urlOf(/^https?$/, "http://localhost:3000").transform((url) => new URL(url).origin),
  DATABASE_URL: urlOf(/^postgres(ql)?$/, "postgresql://user:password@host:5432/name"),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  OTP_DAILY_LIMIT: z.coerce.number().int().min(1).default(200),
});

/** Needed before customers come. Until SHOP_LIVE=1 a missing or wrong one is left out, and its stand-in is used. */
const launch = {
  REDIS_URL: urlOf(/^rediss?$/, "redis://127.0.0.1:6379"), // sign-ins are kept in memory: config/redis.js
  OTP_SECRET: filled.min(32, { error: "must be at least 32 characters" }), // a new one at each start: auth/otp.js
  TURNSTILE_SECRET_KEY: filled, // no bot check: auth/turnstile.js
  BREVO_API_KEY: filled, // emails are written to the server's log: utils/mail.js
  MAIL_FROM: email, // the same
  ALERT_EMAIL: email, // no alert emails: auth/dailyCap.js
  SENTRY_DSN: urlOf(/^https?$/, "https://key@host.ingest.sentry.io/123"), // no alerts: config/monitor.js
};

/** May both stay empty: then admins sign in with an emailed code only. A wrong one turns the password sign-in off. */
const adminLogin = {
  ADMIN_EMAIL: z.string({ error: "is missing" }).trim().toLowerCase().pipe(email),
  ADMIN_PASSWORD: filled.min(12, { error: "must be at least 12 characters" }),
};

/**
 * Lists every problem at once. Names only: values may be secrets, so they never go in the message.
 * `notReady` is what still has to be fixed before SHOP_LIVE can be 1.
 */
export function parseEnv(source) {
  // An empty line in .env (NAME=) means "not set"
  const given = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ""));
  const result = always.safeParse(given);
  const problems = (result.error?.issues ?? []).map((issue) => `${issue.path.join(".")}: ${issue.message}`);
  const production = given.NODE_ENV === "production";
  if (production && given.CLIENT_URL?.toLowerCase().startsWith("http://")) problems.push("CLIENT_URL: must start with https:// in production");

  const keys = {};
  const notReady = [];
  const wanted = given.ADMIN_EMAIL || given.ADMIN_PASSWORD ? { ...launch, ...adminLogin } : launch;
  for (const [name, rule] of Object.entries(wanted)) {
    const checked = rule.safeParse(given[name]);
    if (checked.success) keys[name] = checked.data;
    else notReady.push(`${name}: ${given[name] === undefined ? "is missing" : checked.error.issues[0].message}`);
  }
  if (!production) notReady.push("NODE_ENV: must be production");
  if (!(Number(given.TRUST_PROXY) >= 1)) notReady.push("TRUST_PROXY: must be the number of proxies in front of the API (1 or more)");
  if (isTurnstileTestKey(given.TURNSTILE_SECRET_KEY)) notReady.push("TURNSTILE_SECRET_KEY: is a public test key, which lets every bot in");

  if (given.SHOP_LIVE === "1") problems.push(...notReady);
  if (problems.length) throw new Error(`Check these environment variables (see .env.example):\n${listed(problems)}`);
  return Object.freeze({ ...result.data, ...keys, notReady });
}

export const listed = (lines) => lines.map((line) => `  - ${line}`).join("\n");

function load() {
  // Tests get their settings from vitest.config.js, so a developer's .env can't point them at a real database
  if (process.env.NODE_ENV !== "test") {
    dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)), quiet: true });
  }
  try {
    return parseEnv(process.env);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

export const env = load();
