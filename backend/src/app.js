import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errors.js";
import { checkOrigin } from "./middlewares/origin.js";
import { limitPerIp } from "./middlewares/rateLimit.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { healthRoutes } from "./modules/health/health.routes.js";

export const app = express();

// How many proxies (host, Cloudflare) stand in front, so req.ip is the customer and not a proxy or a made-up header
app.set("trust proxy", env.TRUST_PROXY);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));

// Before the limit, so the hosting service can check as often as it needs
app.use("/api/v1/health", healthRoutes);

app.use(limitPerIp("api", 100, 60));
app.use(checkOrigin);

app.use("/api/v1/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);
