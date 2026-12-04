import { z } from "zod";

export const STATUSES = ["wishlist", "applied", "interview", "offer", "rejected"];

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(100),
});

export const applicationSchema = z.object({
  company: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(80),
  status: z.enum(STATUSES).default("applied"),
  location: z.string().trim().max(80).optional().default(""),
  link: z.string().trim().url().max(300).optional().or(z.literal("")).default(""),
  appliedOn: z.coerce.date().optional(),
  notes: z.string().trim().max(1000).optional().default(""),
});

// Express helper: validate req.body, reply 400 with readable errors.
export function parse(schema, body, res) {
  const r = schema.safeParse(body);
  if (!r.success) {
    res.status(400).json({ error: "Invalid input", fields: r.error.flatten().fieldErrors });
    return null;
  }
  return r.data;
}
