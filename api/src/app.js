import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { authRoutes } from "./routes/auth.js";
import { applicationRoutes } from "./routes/applications.js";

// Build the Express app. Dependencies are passed in, so tests can use fakes.
export function createApp({ repos, secret, isProd = false, ready = async () => {}, health = async () => ({}) , limit = true }) {
  if (!secret) throw new Error("JWT_SECRET is not set");
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  // Make sure the database is connected before handling a request.
  app.use(async (_req, _res, next) => {
    try { await ready(); next(); } catch (e) { next(e); }
  });

  app.get("/api/health", async (_req, res) => res.json({ ok: true, ...(await health()) }));
  app.use("/api/auth", authRoutes({ repos, secret, isProd, limit }));
  app.use("/api/applications", applicationRoutes({ repos, secret }));

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  // One error handler: log details on the server, send a safe message to the client.
  app.use((err, _req, res, _next) => {
    if (err?.name === "CastError") return res.status(404).json({ error: "Not found" });
    if (err?.code === 11000) return res.status(409).json({ error: "Already exists" });
    console.error("[api]", err);
    res.status(500).json({ error: "Something went wrong" });
  });
  return app;
}
