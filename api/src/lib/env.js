import { createHmac } from "node:crypto";

// Read configuration from environment variables. Never hard-code secrets.
const mongoUri = process.env.MONGODB_URI || process.env.STORAGE_URL || process.env.MONGODB_URL;

// Best practice: set JWT_SECRET to its own long random value.
// Fallback: derive a key from the (already secret) database URI so the app
// still starts on a fresh deploy. Setting JWT_SECRET later overrides it.
function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!mongoUri) return undefined;
  console.warn("[env] JWT_SECRET is not set; using a key derived from the database URI. Set JWT_SECRET in production.");
  return createHmac("sha256", mongoUri).update("devtrack-jwt-v1").digest("base64url");
}

export const env = {
  mongoUri,
  jwtSecret: jwtSecret(),
  jwtSecretIsSet: Boolean(process.env.JWT_SECRET),
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 4000,
};
