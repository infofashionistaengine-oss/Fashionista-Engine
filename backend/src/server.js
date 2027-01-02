import { app } from "./app.js";
import { env, listed } from "./config/env.js";
import { monitor } from "./config/monitor.js";
import { prisma } from "./config/prisma.js";
import { redis } from "./config/redis.js";

async function connect(name, open) {
  try {
    await open();
  } catch (err) {
    console.error(`Could not connect to ${name}: ${err.message}`);
    if (env.NODE_ENV === "development") console.error("Is Docker Desktop running? Then try: npm run db:up");
    process.exit(1);
  }
}

if (env.NODE_ENV === "production" && env.SHOP_LIVE !== "1") {
  console.warn(`SHOP_LIVE is not 1, so this server may run without some keys. Do not open the shop to customers like this.\nTo fix first:\n${listed(env.notReady)}`);
}

await connect("PostgreSQL", () => prisma.$connect());
await connect("Redis", () => redis.connect());

const server = app.listen(env.PORT, (err) => {
  if (err) {
    console.error(err.code === "EADDRINUSE" ? `Port ${env.PORT} is already in use.` : err);
    process.exit(1);
  }
  console.log(`API ready on port ${env.PORT} (${env.NODE_ENV})`);
});

/** On a new release the host sends SIGTERM: finish open requests, then close the connections. */
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await Promise.allSettled([prisma.$disconnect(), redis.quit(), monitor.close()]);
    process.exit(0);
  });
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
