import jwt from "jsonwebtoken";

export const COOKIE = "dt_session";

export function signSession(userId, secret) {
  return jwt.sign({ sub: String(userId) }, secret, { expiresIn: "7d" });
}

export function cookieOptions(isProd) {
  return {
    httpOnly: true,          // JavaScript in the browser cannot read it
    secure: isProd,          // HTTPS only in production
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

// Middleware: every protected route checks the session on the server.
export function requireAuth(secret) {
  return (req, res, next) => {
    const token = req.cookies?.[COOKIE];
    if (!token) return res.status(401).json({ error: "Please log in" });
    try {
      req.userId = jwt.verify(token, secret).sub;
      next();
    } catch {
      res.status(401).json({ error: "Session expired, please log in again" });
    }
  };
}
