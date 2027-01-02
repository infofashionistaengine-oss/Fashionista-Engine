import { isIPv6 } from "node:net";
import { increase } from "../config/memory.js";
import { oneStep } from "../config/redis.js";
import { AppError } from "../utils/AppError.js";

// One step in Redis, so a counter can never be left without an end time
const countUse = oneStep(`
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return { count, redis.call('TTL', KEYS[1]) }`, increase);

const inWords = (seconds) => (seconds < 60 ? `${seconds} second${seconds === 1 ? "" : "s"}` : `${Math.ceil(seconds / 60)} minute${seconds <= 60 ? "" : "s"}`);

/** Counts one use, and refuses it when `who` already had `max` in this window. */
export async function useLimit(name, who, max, windowSeconds) {
  const [count, left] = await countUse(`limit:${name}:${who}`, windowSeconds);
  if (count <= max) return;
  const retryAfter = Math.max(1, left);
  throw Object.assign(new AppError(429, "RATE_LIMITED", `Too many tries. Please wait ${inWords(retryAfter)}.`), { retryAfter });
}

/** One IPv6 connection owns a whole /64 block of addresses, so the block counts as one visitor. */
export function visitorOf(ip = "unknown") {
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  if (v4 || !isIPv6(ip)) return v4 ?? ip;
  const [head, tail] = ip.toLowerCase().split("::").map((part) => (part ? part.split(":") : []));
  const groups = tail ? [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail] : head;
  return `${groups.slice(0, 4).join(":")}::/64`;
}

export const limitPerIp = (name, max, windowSeconds) => async (req, res, next) => {
  await useLimit(name, visitorOf(req.ip), max, windowSeconds);
  next();
};
