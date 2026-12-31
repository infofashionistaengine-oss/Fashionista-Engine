import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const READ_ONLY = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Stops other websites from sending requests with a customer's cookie. Browsers always add Origin to these requests,
 * so one without it is refused too. A webhook has no Origin: mount it before this check.
 */
export function checkOrigin(req, res, next) {
  if (READ_ONLY.has(req.method) || req.get("origin") === env.CLIENT_URL) return next();
  next(new AppError(403, "ORIGIN_NOT_ALLOWED", "This request did not come from our website."));
}
