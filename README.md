# DevTrack

A job-application tracker for freshers and developers, built step by step with AI in
**BUILD WITH AI · 09** on the [Ambuj Sharma YouTube channel](https://www.youtube.com/@ambujsharma7642).

- **web/** Next.js (App Router) + Tailwind CSS
- **api/** Node.js + Express + MongoDB (Mongoose), JWT login in an httpOnly cookie
- Tests: Vitest + Supertest · CI: GitHub Actions · Hosting: Vercel + MongoDB Atlas

## Run it locally

```bash
# 1. API
cd api
cp .env.example .env        # add your MongoDB URI and a long random JWT_SECRET
npm install
npm run dev                 # http://localhost:4000  (no database? try: npm run dev:memory)
npm test

# 2. Web (new terminal)
cd web
npm install
npm run dev                 # http://localhost:3000, /api/* is forwarded to the API
```

## Deploy (Vercel)

1. Import the repo twice: one project with root directory `api`, one with `web`.
2. API project env: `MONGODB_URI`, `JWT_SECRET`.
3. Web project env: `API_URL` = the API project's URL (for example `https://devtrack-api.vercel.app`).
4. In MongoDB Atlas → Network Access, allow Vercel to connect.

## How the pieces fit

```
Browser → Next.js (web) → /api/* rewrite → Express (api) → MongoDB Atlas
```

The browser only talks to the Next.js site, so the login cookie is first-party and httpOnly.

Made by [Ambuj Sharma](https://ambujsharma.com) · MIT License
