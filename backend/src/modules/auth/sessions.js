import { createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";
import { redis } from "../../config/redis.js";

const COOKIE = "sid";
const WEEK = 7 * 24 * 60 * 60;

/** Secure is off only on a developer's own http://localhost, where some browsers would drop the cookie. */
export const cookieOptions = (nodeEnv = env.NODE_ENV) => ({ httpOnly: true, secure: nodeEnv === "production", sameSite: "lax", path: "/" });

/** Redis keeps only a hash of the ID, so its contents can't be used to sign in as someone. */
const keyOf = (id) => `session:${createHash("sha256").update(id).digest("hex")}`;
const idFrom = (req) => req.headers.cookie?.match(/(?:^|;\s*)sid=([\w-]{43})(?=;|$)/)?.[1];

export async function readSession(req) {
  const id = idFrom(req);
  const saved = id && (await redis.get(keyOf(id)));
  return saved ? JSON.parse(saved) : null;
}

export async function deleteSession(req) {
  const id = idFrom(req);
  if (id) await redis.del(keyOf(id));
}

/** Always a new ID, never the one the browser sent, so nobody can plant a session ID before sign-in. */
export async function startSession(req, res, userId) {
  await deleteSession(req);
  const id = randomBytes(32).toString("base64url");
  await redis.set(keyOf(id), JSON.stringify({ userId }), "EX", WEEK);
  res.cookie(COOKIE, id, { ...cookieOptions(), maxAge: WEEK * 1000 });
}

export function clearSessionCookie(req, res) {
  if (req.headers.cookie?.includes(`${COOKIE}=`)) res.clearCookie(COOKIE, cookieOptions());
}
