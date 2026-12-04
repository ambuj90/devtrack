// Read configuration from environment variables. Never hard-code secrets.
export const env = {
  mongoUri: process.env.MONGODB_URI || process.env.STORAGE_URL || process.env.MONGODB_URL,
  jwtSecret: process.env.JWT_SECRET,
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 4000,
};
