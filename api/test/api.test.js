import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { memoryRepos } from "../src/repos/memory.js";

const SECRET = "test-secret-only-for-tests";
let agent;

beforeEach(() => {
  const app = createApp({ repos: memoryRepos(), secret: SECRET, limit: false });
  agent = request.agent(app); // keeps the session cookie between requests
});

async function signUp(email = "asha@example.com") {
  return agent.post("/api/auth/register").send({ name: "Asha", email, password: "s3cure-pass" });
}

describe("auth", () => {
  it("registers a user and sets an httpOnly cookie", async () => {
    const res = await signUp();
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("asha@example.com");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toMatch(/HttpOnly/);
  });

  it("rejects a duplicate email", async () => {
    await signUp();
    const res = await signUp();
    expect(res.status).toBe(409);
  });

  it("gives the same error for a wrong email and a wrong password", async () => {
    await signUp();
    const a = await agent.post("/api/auth/login").send({ email: "nobody@example.com", password: "x" });
    const b = await agent.post("/api/auth/login").send({ email: "asha@example.com", password: "wrong" });
    expect(a.status).toBe(401);
    expect(a.body.error).toBe(b.body.error);
  });

  it("validates input on the server", async () => {
    const res = await agent.post("/api/auth/register").send({ name: "A", email: "not-an-email", password: "123" });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields)).toEqual(expect.arrayContaining(["name", "email", "password"]));
  });
});

describe("applications", () => {
  it("needs a logged-in user", async () => {
    const res = await agent.get("/api/applications");
    expect(res.status).toBe(401);
  });

  it("creates, lists, updates and deletes an application", async () => {
    await signUp();
    const created = await agent.post("/api/applications").send({ company: "Acme", role: "Junior Developer" });
    expect(created.status).toBe(201);
    expect(created.body.application.status).toBe("applied");
    const id = created.body.application.id;

    const list = await agent.get("/api/applications");
    expect(list.body.applications).toHaveLength(1);

    const upd = await agent.patch(`/api/applications/${id}`).send({ status: "interview" });
    expect(upd.body.application.status).toBe("interview");

    const stats = await agent.get("/api/applications/stats");
    expect(stats.body).toMatchObject({ total: 1, counts: { interview: 1, applied: 0 } });

    expect((await agent.delete(`/api/applications/${id}`)).status).toBe(200);
    expect((await agent.get("/api/applications")).body.applications).toHaveLength(0);
  });

  it("never shows one user's data to another", async () => {
    await signUp("asha@example.com");
    const { body } = await agent.post("/api/applications").send({ company: "Acme", role: "Intern" });
    await agent.post("/api/auth/logout");
    await signUp("ravi@example.com");
    expect((await agent.get("/api/applications")).body.applications).toHaveLength(0);
    expect((await agent.patch(`/api/applications/${body.application.id}`).send({ status: "offer" })).status).toBe(404);
  });

  it("rejects an unknown status", async () => {
    await signUp();
    const res = await agent.post("/api/applications").send({ company: "Acme", role: "Intern", status: "hired" });
    expect(res.status).toBe(400);
  });
});
