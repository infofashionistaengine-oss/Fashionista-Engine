import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const urlOf = (protocol, example) => z.url({ protocol, error: `must be an address like ${example}` });

/** Each phase adds the variables it needs here, so a missing one stops the server at start, not mid-order. */
const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    CLIENT_URL: urlOf(/^https?$/, "http://localhost:3000").transform((url) => new URL(url).origin),
    DATABASE_URL: urlOf(/^postgres(ql)?$/, "postgresql://user:password@host:5432/name"),
    REDIS_URL: urlOf(/^rediss?$/, "redis://127.0.0.1:6379"),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && !env.CLIENT_URL.startsWith("https://")) {
      ctx.addIssue({ code: "custom", path: ["CLIENT_URL"], message: "must start with https:// in production" });
    }
  });

/** Lists every problem at once. Names only: values may be secrets, so they never go in the message. */
export function parseEnv(source) {
  const result = schema.safeParse(source);
  if (result.success) return Object.freeze(result.data);
  const problems = result.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Check these environment variables (see .env.example):\n${problems.join("\n")}`);
}

function load() {
  // Tests get their settings from vitest.config.js, so a developer's .env can't point them at a real database
  if (process.env.NODE_ENV !== "test") {
    dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)), quiet: true });
  }
  try {
    return parseEnv(process.env);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

export const env = load();
