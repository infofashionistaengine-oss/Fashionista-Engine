import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const urlOf = (protocol, example) => z.url({ protocol, error: `must be an address like ${example}` });
const email = z.email({ error: "must be an email address like name@example.com" });
const filled = z.string({ error: "is missing" }).min(1);

/** Cloudflare's public keys for development. They accept anyone, so production refuses to start with them. */
export const isTurnstileTestKey = (key) => /^[123]x0+AA$/.test(key);

/** Each phase adds the variables it needs here, so a missing one stops the server at start, not mid-order. */
const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    CLIENT_URL: urlOf(/^https?$/, "http://localhost:3000").transform((url) => new URL(url).origin),
    DATABASE_URL: urlOf(/^postgres(ql)?$/, "postgresql://user:password@host:5432/name"),
    REDIS_URL: urlOf(/^rediss?$/, "redis://127.0.0.1:6379"),
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),

    OTP_SECRET: filled.min(32, { error: "must be at least 32 characters" }),
    OTP_DAILY_LIMIT: z.coerce.number().int().min(1).default(200),
    TURNSTILE_SECRET_KEY: filled,
    BREVO_API_KEY: filled,
    MAIL_FROM: email,
    ALERT_EMAIL: email,
    SENTRY_DSN: urlOf(/^https?$/, "https://key@host.ingest.sentry.io/123").optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    const problem = (name, message) => ctx.addIssue({ code: "custom", path: [name], message });
    if (!env.CLIENT_URL.startsWith("https://")) problem("CLIENT_URL", "must start with https:// in production");
    if (env.TRUST_PROXY < 1) problem("TRUST_PROXY", "must be the number of proxies in front of the API in production (1 or more)");
    if (isTurnstileTestKey(env.TURNSTILE_SECRET_KEY)) problem("TURNSTILE_SECRET_KEY", "is a public test key, which lets every bot in");
    if (!env.SENTRY_DSN) problem("SENTRY_DSN", "is needed in production, for the alerts");
  });

/** Lists every problem at once. Names only: values may be secrets, so they never go in the message. */
export function parseEnv(source) {
  // An empty line in .env (NAME=) means "not set"
  const result = schema.safeParse(Object.fromEntries(Object.entries(source).filter(([, value]) => value !== "")));
  if (result.success) return Object.freeze(result.data);
  const problems = result.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Check these environment variables (see .env.example):\n${problems.join("\n")}`);
}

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
