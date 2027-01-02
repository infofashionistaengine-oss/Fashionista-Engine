import { createHash } from "node:crypto";
import { env, isTurnstileTestKey } from "../../config/env.js";
import { redis } from "../../config/redis.js";
import { AppError } from "../../utils/AppError.js";

const URL_VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;
const TOKEN_SECONDS = 5 * 60;

async function askCloudflare(secret, token) {
  const res = await fetch(URL_VERIFY, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return res.json();
}

async function isHuman(token, action, secret) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  const result = await askCloudflare(secret, token);
  if (result?.success !== true) {
    const codes = [result?.["error-codes"]].flat().join(", ");
    // A wrong key stops every sign-in, so say so. The other codes are ordinary bad tokens.
    if (codes.includes("secret")) console.error("Turnstile refused our secret key:", codes);
    return false;
  }

  // Cloudflare's test keys always answer hostname "example.com", no action, and the same token every time, so the
  // checks below can't pass with them. Only those published keys skip them, and env.js refuses the keys in production.
  if (isTurnstileTestKey(secret)) return true;

  if (result.hostname !== new URL(env.CLIENT_URL).hostname || result.action !== action) return false;

  // NX: of two requests with the same token, only the first can write it
  const key = `turnstile:${createHash("sha256").update(token).digest("hex")}`;
  return (await redis.set(key, "1", "EX", TOKEN_SECONDS, "NX")) === "OK";
}

/**
 * Throws unless Cloudflare confirms a person solved the check on our own page. No answer counts as a no.
 * Without a key there is no check: env.js allows that only until the shop is live.
 */
export async function checkBot(token, action, secret = env.TURNSTILE_SECRET_KEY) {
  if (!secret) return;
  const human = await isHuman(token, action, secret).catch((err) => {
    console.error("Turnstile check failed:", err.message);
    return false;
  });
  if (!human) throw new AppError(403, "BOT_CHECK_FAILED", "We could not confirm that you are not a bot. Please try again.");
}
