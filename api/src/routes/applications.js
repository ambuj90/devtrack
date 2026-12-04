import { Router } from "express";
import { parse, applicationSchema, STATUSES } from "../lib/validate.js";
import { requireAuth } from "../lib/auth.js";

export function applicationRoutes({ repos, secret }) {
  const r = Router();
  r.use(requireAuth(secret)); // every route below needs a logged-in user

  r.get("/", async (req, res) => {
    const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;
    res.json({ applications: await repos.applications.list(req.userId, status) });
  });

  r.get("/stats", async (req, res) => {
    const counts = await repos.applications.stats(req.userId);
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    res.json({ total, counts: Object.fromEntries(STATUSES.map((s) => [s, counts[s] || 0])) });
  });

  r.post("/", async (req, res) => {
    const data = parse(applicationSchema, req.body, res);
    if (!data) return;
    res.status(201).json({ application: await repos.applications.create(req.userId, data) });
  });

  r.patch("/:id", async (req, res) => {
    const data = parse(applicationSchema.partial(), req.body, res);
    if (!data) return;
    const updated = await repos.applications.update(req.userId, req.params.id, data);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json({ application: updated });
  });

  r.delete("/:id", async (req, res) => {
    const ok = await repos.applications.remove(req.userId, req.params.id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  });

  return r;
}
