import { Redis } from "ioredis";
import { env } from "./env.js";
import { memory } from "./memory.js";

/** Gives up on a command after 2 reconnects, so requests fail quickly when Redis is down instead of hanging. */
const server = env.REDIS_URL ? new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 2 }) : null;
server?.on("error", (err) => console.error("Redis:", err.message || err.code));

/** Without REDIS_URL, which is allowed only until the shop is live, the same commands work in this server's memory. */
export const redis = server ?? memory;

/**
 * Several commands on one key that nothing can come between. `lua` runs inside Redis. `js` does the same in memory,
 * and must not be async: that is what makes it one step there.
 */
export const oneStep = (lua, js) => async (key, ...args) => (server ? server.eval(lua, 1, key, ...args) : js(key, ...args));
