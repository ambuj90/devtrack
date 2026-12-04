// In-memory repositories with the same shape as the Mongo ones. Used by tests.
import { randomUUID } from "node:crypto";

export function memoryRepos() {
  const users = [];
  const apps = [];
  return {
    users: {
      findByEmail: async (email) => users.find((u) => u.email === email) || null,
      findById: async (id) => {
        const u = users.find((x) => x.id === id);
        return u ? { id: u.id, name: u.name, email: u.email } : null;
      },
      create: async (data) => {
        if (users.some((u) => u.email === data.email)) {
          const e = new Error("duplicate"); e.code = 11000; throw e;
        }
        const u = { ...data, id: randomUUID(), _id: undefined };
        u._id = u.id; users.push(u);
        return { id: u.id, name: u.name, email: u.email };
      },
    },
    applications: {
      list: async (user, status) =>
        apps.filter((a) => a.user === user && (!status || a.status === status)).reverse(),
      create: async (user, data) => {
        const a = { ...data, id: randomUUID(), user, updatedAt: new Date() };
        apps.push(a); return a;
      },
      update: async (user, id, data) => {
        const a = apps.find((x) => x.id === id && x.user === user);
        if (!a) return null; Object.assign(a, data, { updatedAt: new Date() }); return a;
      },
      remove: async (user, id) => {
        const i = apps.findIndex((x) => x.id === id && x.user === user);
        if (i < 0) return false; apps.splice(i, 1); return true;
      },
      stats: async (user) =>
        apps.filter((a) => a.user === user).reduce((m, a) => ((m[a.status] = (m[a.status] || 0) + 1), m), {}),
    },
  };
}
