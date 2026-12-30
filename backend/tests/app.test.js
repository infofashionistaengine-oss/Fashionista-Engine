import express from "express";
import request from "supertest";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";
import { redis } from "../src/config/redis.js";
import { errorHandler } from "../src/middlewares/errors.js";
import { AppError } from "../src/utils/AppError.js";

const HEALTH = "/api/v1/health";
let logged;

beforeEach(() => { logged = vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => vi.restoreAllMocks());
afterAll(async () => { await prisma.$disconnect(); await redis.quit(); });

describe("health check", () => {
  it("is ok when PostgreSQL and Redis both answer", async () => {
    const res = await request(app).get(HEALTH);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: "ok", redis: "ok" });
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("returns 503 and names the store that is down, without the reason", async () => {
    vi.spyOn(redis, "ping").mockRejectedValue(new Error("connect ECONNREFUSED 10.0.0.7"));
    const res = await request(app).get(HEALTH);
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "down", database: "ok", redis: "down" });
  });

  it("does not hang when a store never answers", async () => {
    vi.spyOn(prisma, "$queryRaw").mockReturnValue(new Promise(() => {}));
    const res = await request(app).get(HEALTH);
    expect(res.body).toEqual({ status: "down", database: "down", redis: "ok" });
  });
});

describe("errors", () => {
  it("uses the agreed format for an unknown address", async () => {
    const res = await request(app).get("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: expect.any(String) } });
  });

  it("rejects broken JSON", async () => {
    const res = await request(app).post(HEALTH).set("Content-Type", "application/json").send('{"a":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });

  it("rejects a body over 100 KB", async () => {
    const res = await request(app).post(HEALTH).send({ a: "x".repeat(110_000) });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("shows an AppError as it is, and hides the details of anything else", async () => {
    const probe = express()
      .get("/known", () => { throw new AppError(409, "OUT_OF_STOCK", "Sold out."); })
      .get("/unknown", async () => { throw new Error("password=hunter2"); })
      .get("/item/:id", (req, res) => res.json(req.params))
      .use(errorHandler);

    const known = await request(probe).get("/known");
    expect(known.status).toBe(409);
    expect(known.body).toEqual({ error: { code: "OUT_OF_STOCK", message: "Sold out." } });
    expect(logged).not.toHaveBeenCalled();

    const unknown = await request(probe).get("/unknown?token=abc");
    expect(unknown.status).toBe(500);
    expect(unknown.body.error.code).toBe("INTERNAL_ERROR");
    expect(unknown.text).not.toContain("hunter2");
    expect(logged).toHaveBeenCalledOnce();
    expect(logged.mock.calls[0][0]).not.toContain("token");

    const badAddress = await request(probe).get("/item/%E0%A4%A");
    expect(badAddress.status).toBe(400);
    expect(badAddress.body.error.code).toBe("BAD_REQUEST");
  });
});

describe("browser protection", () => {
  it("allows only the website's origin, with cookies", async () => {
    const res = await request(app).options(HEALTH).set("Origin", "https://evil.example").set("Access-Control-Request-Method", "POST");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("sends security headers and does not name the framework", async () => {
    const res = await request(app).get(HEALTH);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
