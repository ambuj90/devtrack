// Small fetch helper. Cookies are sent automatically (same origin).
export type Status = "wishlist" | "applied" | "interview" | "offer" | "rejected";
export const STATUSES: Status[] = ["wishlist", "applied", "interview", "offer", "rejected"];

export type Application = {
  id: string; company: string; role: string; status: Status;
  location?: string; link?: string; appliedOn?: string; notes?: string; updatedAt?: string;
};
export type User = { id: string; name: string; email: string };

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string[]>) { super(message); }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    credentials: "same-origin",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error || "Request failed", res.status, body.fields);
  return body as T;
}
