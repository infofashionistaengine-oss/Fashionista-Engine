import { setTimeout as wait } from "node:timers/promises";
import { Router } from "express";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { redis } from "../../config/redis.js";

const LIMIT_MS = 2000;

async function check(name, ask) {
  try {
    await Promise.race([
      ask(),
      wait(LIMIT_MS, undefined, { ref: false }).then(() => { throw new Error(`no answer in ${LIMIT_MS} ms`); }),
    ]);
    return "ok";
  } catch (err) {
    console.error(`Health check, ${name}:`, err.message);
    return "down";
  }
}

export const healthRoutes = Router();

/** For the hosting service and uptime monitors: 200 when both stores answer, otherwise 503. */
healthRoutes.get("/", async (req, res) => {
  const [database, cache] = await Promise.all([
    check("database", () => prisma.$queryRaw`SELECT 1`),
    check("redis", () => redis.ping()),
  ]);
  const ok = database === "ok" && cache === "ok";
  res.set("Cache-Control", "no-store").status(ok ? 200 : 503).json({ status: ok ? "ok" : "down", database, redis: env.REDIS_URL ? cache : "not set" });
});
