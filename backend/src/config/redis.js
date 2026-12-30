import { Redis } from "ioredis";
import { env } from "./env.js";

/** Gives up on a command after 2 reconnects, so requests fail quickly when Redis is down instead of hanging. */
export const redis = new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 2 });

redis.on("error", (err) => console.error("Redis:", err.message || err.code));
