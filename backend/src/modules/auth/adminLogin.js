import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

// Takes the same time whatever was typed, so the speed of an answer gives nothing away
const digest = (text) => createHash("sha256").update(text).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));

/** Throws unless both match ADMIN_EMAIL and ADMIN_PASSWORD. The answer never says which of the two was wrong. */
export function checkAdminLogin(email, password) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new AppError(503, "ADMIN_LOGIN_OFF", "Password sign-in is off. Set ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more) on the API server.");
  }
  const right = [same(email, env.ADMIN_EMAIL), same(password, env.ADMIN_PASSWORD)];
  if (right.includes(false)) throw new AppError(401, "ADMIN_LOGIN_INVALID", "The email or password is wrong.");
}
