import { monitor } from "../config/monitor.js";
import { AppError } from "../utils/AppError.js";

const BODY_ERRORS = {
  "entity.parse.failed": new AppError(400, "INVALID_JSON", "The request body is not valid JSON."),
  "entity.too.large": new AppError(413, "PAYLOAD_TOO_LARGE", "The request body is too large."),
};

export function notFound(req, res, next) {
  next(new AppError(404, "NOT_FOUND", "This address does not exist."));
}

/** Every error leaves the API as { "error": { "code", "message" } }. Express needs all four arguments here. */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let known = err instanceof AppError ? err : BODY_ERRORS[err?.type];
  // Other bad requests that Express itself rejects, such as a broken %-code in the address
  if (!known && err?.status >= 400 && err.status < 500) known = new AppError(err.status, "BAD_REQUEST", "The request could not be read.");

  if (!known) {
    // Path without the query string, and never the body or cookies: those can hold private data.
    // Only the stack: a Redis error also carries the command it failed on, with its values.
    console.error(`${req.method} ${req.baseUrl}${req.path} failed:`, err?.stack ?? err);
    monitor.error(err);
    known = new AppError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
  }
  if (known.retryAfter) res.set("Retry-After", String(known.retryAfter));
  res.status(known.status).json({ error: { code: known.code, message: known.message } });
}
