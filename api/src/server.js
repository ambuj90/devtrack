// The real app wired to MongoDB. Used locally and on Vercel.
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { connect, mongoRepos } from "./repos/mongo.js";
import { env } from "./lib/env.js";

export const app = createApp({
  repos: mongoRepos,
  secret: env.jwtSecret,
  isProd: env.isProd,
  ready: () => connect(env.mongoUri),
  health: async () => ({
    db: mongoose.connection.readyState === 1 ? "up" : "down",
    env: { MONGODB_URI: Boolean(env.mongoUri), JWT_SECRET: Boolean(env.jwtSecret) },
  }),
});
