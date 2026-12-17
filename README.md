# MindMates — Health Monitoring Dashboard

Light mint/white dashboard matching the reference: MindMates header
(Home / Services / Contact / About Us + teal Register pill), left sidebar
(avatar, Dashboard, Questionnaire, Query Status, Logout), "Hello <name>,"
and query cards with status dots — **Successful** (green), **Ongoing**
(yellow), **Pending** (red).

## Stack note (honest)

The brief said **Java / Spring / ReactJs**. Java/Maven were not available in
the build sandbox, so no Spring build is faked. This is implemented with the
proven deployable stack used for OFFSCRIPT: **Next.js App Router + React +
TypeScript + Tailwind** (repo root) and **Express + TypeScript** (`backend/`)
with **Prisma + PostgreSQL**, Zod validation, bcryptjs password hashing, JWT
auth with `USER` / `COUNSELLOR` / `ADMIN` roles, Helmet, CORS allowlist, auth
rate limiting and centralized errors. The architecture maps 1:1 to Spring:
Express routes ≈ `@RestController`, controllers/services ≈ `@Service`,
Prisma models ≈ JPA entities/repositories, Zod schemas ≈ Bean Validation.

## Features (all real, no mocks)

- Landing page: hero with reference-style query cards, services, how it
  works, FAQ, wellness disclaimer footer.
- Register / login (registration cannot self-assign a role).
- Dashboard: latest wellness score, check-in count, SVG trend chart from real
  entries, open-query count, recent query cards.
- Questionnaire: multi-step mood / sleep quality / stress / energy (1–10)
  + notes, saved to PostgreSQL with a computed wellness score (0–100;
  stress inverted) and history.
- Queries: raise a query (title/category/message) → `PENDING`; query-status
  list with counsellor reply thread; user can reply and close their own
  query; counsellor/admin console lists all queries, filters by status,
  replies (first staff reply moves `PENDING → ONGOING`), and marks
  Ongoing / Successful (Resolved) / Closed. Status transitions are validated
  server-side; closed is terminal.
- Health metrics: log weight, sleep hours, steps, heart rate; history +
  averages.
- No medical diagnosis claims anywhere; the wellness score is labelled a
  self-reflection aid, with a crisis disclaimer in the footer.

## API

`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`,
`GET /api/dashboard`, `POST|GET /api/check-ins`,
`POST /api/queries`, `GET /api/queries/me`,
`GET /api/queries` (counsellor/admin), `GET /api/queries/:id`,
`POST /api/queries/:id/replies`, `PATCH /api/queries/:id/status`,
`POST|GET /api/metrics`, `GET /api/health`, `GET /api/ready`.

## Run locally

```bash
# PostgreSQL required; create a database, e.g. mindmates_dev
cd backend && cp .env.example .env   # set DATABASE_URL, JWT_SECRET, admin/counsellor env
npm install && npx prisma migrate deploy && npx prisma db seed
npm run dev                          # API on :4001
cd .. && cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:4001
npm install && npm run dev           # web on :3000
```

Seed creates admin/counsellor only from `ADMIN_*` / `COUNSELLOR_*` env vars.
Sample queries are seeded **only** when `SEED_DEMO_DATA=true`, attached to a
clearly-labelled demo user (`demo@mindmates.local`) — that is demo data, not
real user data.

## Deployment

Two Vercel projects (same pattern as OFFSCRIPT): web at repo root with
`NEXT_PUBLIC_API_URL`; API with root directory `backend/`
(`backend/api/index.ts` + `backend/vercel.json` run migrations + seed during
build and map Supabase `POSTGRES_*` vars to `DATABASE_URL`). Set
`JWT_SECRET`, `CORS_ORIGINS` (exact web origin), `ADMIN_*`, `COUNSELLOR_*`
in the API project's environment. Never commit real credentials.

## Tests

```bash
cd backend && npm run lint && npm run typecheck && npm run build && npm run test:unit
npm run lint && npm run typecheck && npm test && npm run build
```

Backend unit tests cover wellness-score calculation, query status
transitions, and validation (including role self-assign stripping).
Frontend unit tests cover status labels and the trend chart.

## Live deployment

- Web: https://mindmates-web-three.vercel.app
- API: https://mindmates-api.vercel.app/api/health
