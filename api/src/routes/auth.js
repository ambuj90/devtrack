import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { parse, registerSchema, loginSchema } from "../lib/validate.js";
import { COOKIE, signSession, cookieOptions, requireAuth } from "../lib/auth.js";

export function authRoutes({ repos, secret, isProd, limit = true }) {
  const r = Router();
  // Slow down password guessing: 10 attempts per 15 minutes per IP.
  const limiter = limit
    ? rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false })
    : (_q, _s, n) => n();

  r.post("/register", limiter, async (req, res) => {
    const data = parse(registerSchema, req.body, res);
    if (!data) return;
    if (await repos.users.findByEmail(data.email)) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await repos.users.create({ name: data.name, email: data.email, passwordHash });
    res.cookie(COOKIE, signSession(user.id, secret), cookieOptions(isProd));
    res.status(201).json({ user });
  });

  r.post("/login", limiter, async (req, res) => {
    const data = parse(loginSchema, req.body, res);
    if (!data) return;
    const found = await repos.users.findByEmail(data.email);
    const ok = found && (await bcrypt.compare(data.password, found.passwordHash));
    // Same message whether the email or the password is wrong.
    if (!ok) return res.status(401).json({ error: "Email or password is incorrect" });
    const id = String(found.id ?? found._id);
    res.cookie(COOKIE, signSession(id, secret), cookieOptions(isProd));
    res.json({ user: { id, name: found.name, email: found.email } });
  });

  r.post("/logout", (_req, res) => {
    res.clearCookie(COOKIE, { path: "/" });
    res.json({ ok: true });
  });

  r.get("/me", requireAuth(secret), async (req, res) => {
    const user = await repos.users.findById(req.userId);
    if (!user) return res.status(401).json({ error: "Please log in" });
    res.json({ user });
  });

  return r;
}
