<div align="center">

# DevTrack

**A job-application tracker for freshers and developers.**
Track every application from wishlist to offer, in one private dashboard.

[![CI](https://github.com/ambuj90/devtrack/actions/workflows/ci.yml/badge.svg)](https://github.com/ambuj90/devtrack/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Built step by step with AI in **BUILD WITH AI · 09** on the
[Ambuj Sharma YouTube channel](https://www.youtube.com/@ambujsharma7642).

![DevTrack landing page](docs/screenshots/landing.png)

</div>

## Features

- **Every application in one place**: company, role, job link, notes and the date you applied.
- **A clear pipeline**: `wishlist → applied → interview → offer` (plus `rejected`), with live counts per stage.
- **Private by default**: secure login, so only you can see your data.
- **Secure sessions**: a JWT in an `httpOnly` cookie, passwords hashed with bcrypt, rate-limited auth routes, Helmet headers and Zod validation on every request body.
- **Runs without a database**: `npm run dev:memory` starts the API with an in-memory store, which is handy for trying it out.
- **Tested and checked on every push**: Vitest + Supertest API tests, plus a production build of the web app in GitHub Actions.

| Log in | Mobile |
| --- | --- |
| ![Login screen](docs/screenshots/login.png) | <img src="docs/screenshots/mobile.png" alt="DevTrack on a phone" width="260"> |

## Tech stack

| Layer | Technology |
| --- | --- |
| Web | Next.js (App Router), React, TypeScript, Tailwind CSS |
| API | Node.js, Express, Mongoose, Zod, Helmet, express-rate-limit |
| Auth | JWT in an httpOnly cookie, bcrypt |
| Database | MongoDB Atlas (or an in-memory store for local development) |
| Tests and CI | Vitest, Supertest, GitHub Actions |
| Hosting | Vercel (two projects: `web` and `api`) |

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages| W[Next.js web]
  W -->|/api/* rewrite| A[Express API]
  A -->|Mongoose| D[(MongoDB Atlas)]
```

The browser only ever talks to the Next.js site. Requests to `/api/*` are rewritten to the Express API, so the login cookie stays **first-party and httpOnly**, and the browser needs no CORS setup.

```
devtrack/
├── api/                 Express API
│   ├── src/routes/      auth.js, applications.js
│   ├── src/repos/       mongo.js + memory.js (same interface)
│   ├── src/lib/         auth, env, validation (Zod)
│   └── test/            Vitest + Supertest
├── web/                 Next.js App Router + Tailwind
│   ├── app/             /, /login, /register, /dashboard
│   └── components/      AuthForm, Dashboard, Logo
└── .github/workflows/   CI: API tests + web build
```

### API endpoints

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account (rate-limited) |
| `POST` | `/api/auth/login` | Log in and set the session cookie (rate-limited) |
| `POST` | `/api/auth/logout` | Clear the session |
| `GET` | `/api/auth/me` | The current user |
| `GET` | `/api/applications` | List your applications |
| `GET` | `/api/applications/stats` | Counts per pipeline stage |
| `POST` | `/api/applications` | Add an application |
| `PATCH` | `/api/applications/:id` | Update an application or move its stage |
| `DELETE` | `/api/applications/:id` | Remove an application |
| `GET` | `/api/health` | Health check |

## Run it locally

Requirements: Node.js 22 (as used in CI) and, optionally, a MongoDB connection string.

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
3. Web project env: `API_URL` = the API project's URL.
4. In MongoDB Atlas → Network Access, allow Vercel to connect.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © [Ambuj Sharma](https://ambujsharma.com) ·
[LinkedIn](https://www.linkedin.com/in/ambuj-sharma-213a7663/) ·
[YouTube](https://www.youtube.com/@ambujsharma7642)
