import { execSync } from "node:child_process";

/** Brings the test database up to date before the tests run. */
export default function setup({ config }) {
  const { DATABASE_URL, REDIS_URL } = config.env;
  // Tests delete rows, so they only ever run on a database made for them
  if (!new URL(DATABASE_URL).pathname.endsWith("_test")) throw new Error("The test database name must end with _test.");
  // They also empty the Redis slot. The app always uses slot 0
  if (!/^\/[1-9]\d*$/.test(new URL(REDIS_URL).pathname)) throw new Error("The test Redis address must end with a slot number other than 0, like /1.");
  try {
    execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL }, stdio: "pipe" });
  } catch (err) {
    throw new Error(`Could not prepare the test database. Start it with: npm run db:up\n${err.stderr}`);
  }
}
