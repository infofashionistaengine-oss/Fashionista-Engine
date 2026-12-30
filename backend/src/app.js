import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errors.js";
import { healthRoutes } from "./modules/health/health.routes.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/v1/health", healthRoutes);

app.use(notFound);
app.use(errorHandler);
