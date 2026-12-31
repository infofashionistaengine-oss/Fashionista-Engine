import { createHmac, randomInt } from "node:crypto";
import { env } from "../../config/env.js";
import { redis } from "../../config/redis.js";

export const OTP_SECONDS = 5 * 60;
const MAX_ATTEMPTS = 5;

const keyOf = (email) => `otp:${email}`;
const hashOf = (email, code) => createHmac("sha256", env.OTP_SECRET).update(`${email}:${code}`).digest("hex");

const SAVE = `
redis.call('DEL', KEYS[1])
redis.call('HSET', KEYS[1], 'hash', ARGV[1], 'attempts', 0)
return redis.call('EXPIRE', KEYS[1], ARGV[2])`;

/** Makes a code and forgets the previous one. Only its hash is stored. */
export async function createOtp(email) {
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  await redis.eval(SAVE, 1, keyOf(email), hashOf(email, code), OTP_SECONDS);
  return code;
}

export const deleteOtp = (email) => redis.del(keyOf(email));

// Counting, comparing and deleting are one step in Redis. As separate steps, guesses sent together could
// all be compared before the first one is counted, and one code could sign in twice.
const CHECK = `
local hash = redis.call('HGET', KEYS[1], 'hash')
if not hash then return 0 end
local attempts = redis.call('HINCRBY', KEYS[1], 'attempts', 1)
local right = hash == ARGV[1]
if right or attempts >= tonumber(ARGV[2]) then redis.call('DEL', KEYS[1]) end
return right and 1 or 0`;

/** True only for the right code, once. Wrong, expired, used and blocked codes all look the same. */
export async function useOtp(email, code) {
  return (await redis.eval(CHECK, 1, keyOf(email), hashOf(email, code), MAX_ATTEMPTS)) === 1;
}
