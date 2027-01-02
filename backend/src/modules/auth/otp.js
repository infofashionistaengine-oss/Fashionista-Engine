import { createHmac, randomBytes, randomInt } from "node:crypto";
import { env } from "../../config/env.js";
import { read, remove, write } from "../../config/memory.js";
import { oneStep, redis } from "../../config/redis.js";

export const OTP_SECONDS = 5 * 60;
const MAX_ATTEMPTS = 5;

// Without one, codes from before a restart stop working. Allowed only until the shop is live
const SECRET = env.OTP_SECRET ?? randomBytes(32).toString("hex");

const keyOf = (email) => `otp:${email}`;
const hashOf = (email, code) => createHmac("sha256", SECRET).update(`${email}:${code}`).digest("hex");

const save = oneStep(`
redis.call('DEL', KEYS[1])
redis.call('HSET', KEYS[1], 'hash', ARGV[1], 'attempts', 0)
return redis.call('EXPIRE', KEYS[1], ARGV[2])`, (key, hash, seconds) => write(key, { hash, attempts: 0 }, seconds));

/** Makes a code and forgets the previous one. Only its hash is stored. */
export async function createOtp(email) {
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  await save(keyOf(email), hashOf(email, code), OTP_SECONDS);
  return code;
}

export const deleteOtp = (email) => redis.del(keyOf(email));

// Counting, comparing and deleting are one step in Redis. As separate steps, guesses sent together could
// all be compared before the first one is counted, and one code could sign in twice.
const check = oneStep(`
local hash = redis.call('HGET', KEYS[1], 'hash')
if not hash then return 0 end
local attempts = redis.call('HINCRBY', KEYS[1], 'attempts', 1)
local right = hash == ARGV[1]
if right or attempts >= tonumber(ARGV[2]) then redis.call('DEL', KEYS[1]) end
return right and 1 or 0`, (key, hash, maxAttempts) => {
  const saved = read(key)?.value;
  if (!saved) return 0;
  saved.attempts += 1;
  const right = saved.hash === hash;
  if (right || saved.attempts >= maxAttempts) remove(key);
  return Number(right);
});

/** True only for the right code, once. Wrong, expired, used and blocked codes all look the same. */
export async function useOtp(email, code) {
  return (await check(keyOf(email), hashOf(email, code), MAX_ATTEMPTS)) === 1;
}
