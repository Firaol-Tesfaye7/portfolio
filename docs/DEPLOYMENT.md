# Deployment

## Overview

| Part | Deployment target |
|---|---|
| Frontend | Vercel (static SPA) |
| Backend | Any Node.js 22+ host (Railway, Render, Fly.io, VPS) |
| Database | Managed PostgreSQL (Supabase, Railway, Neon, AWS RDS) |

---

## Prerequisites

- Node.js 22+
- A PostgreSQL 15+ database (empty, with a `portfolio` database created)
- A Vercel account for the frontend

---

## 1. Managed PostgreSQL setup

Create an empty database named `portfolio` on your chosen provider and note the
connection string. It will look like:

```
postgresql://USER:PASSWORD@HOST:5432/portfolio?sslmode=require
```

Most managed providers require `?sslmode=require`. Add it to `DATABASE_URL`.

---

## 2. Backend deployment

### Environment variables

Set these on your hosting provider (never commit them):

```
NODE_ENV=production
PORT=4000                       # or whatever port your host assigns
DATABASE_URL=postgresql://...
WEB_ORIGIN=https://your-frontend-domain.vercel.app
TRUST_PROXY=1                   # 1 if behind a single reverse proxy (most hosts)
SESSION_SECRET=<64-hex-chars>   # generate: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`TRUST_PROXY` controls `app.set('trust proxy', N)`. Set it to the number of
reverse proxies in front of the API. Most Node.js hosts use 1.

### Build and start

```bash
npm install
npm run build -w shared
npm run build -w backend
npm run db:generate -w backend
npm run db:migrate -w backend
node backend/dist/server.js
```

Or using the workspace script:

```bash
npm run build
npm run db:migrate -w backend
node backend/dist/server.js
```

### Create the first admin account

Run this once after the first successful deployment:

```bash
ADMIN_EMAIL=your@email.com ADMIN_PASSWORD=strongpassword \
  node backend/node_modules/.bin/tsx --env-file=backend/.env backend/prisma/create-admin.ts
```

The script is idempotent — it updates the password if the email already exists.
Remove or rotate the credentials from your environment after first login.

### Health check

The hosting provider should ping `GET /api/health` for liveness. It returns
`{"status":"ok"}` and does not check the database.

---

## 3. Frontend deployment (Vercel)

### Via Vercel CLI

```bash
npm install -g vercel
cd portfolio
vercel --prod
```

Vercel will detect `vercel.json` in the root and use:
- Build command: `npm run build -w shared && npm run build -w frontend`
- Output directory: `frontend/dist`

### Via Vercel dashboard

1. Import the GitHub repository.
2. Set Root Directory to `.` (repo root).
3. Override Build Command: `npm run build -w shared && npm run build -w frontend`
4. Override Output Directory: `frontend/dist`
5. Set the environment variable `VITE_API_URL` if the backend is on a different
   domain (see below).

### Cross-origin backend

If the backend is on a different domain from the frontend, set:

```
VITE_API_URL=https://your-backend.railway.app
```

Then update `frontend/src/lib/api.ts` to use:

```typescript
const BASE = import.meta.env.VITE_API_URL ?? '/api';
```

And update `WEB_ORIGIN` on the backend to match the Vercel frontend URL.
Also update `vercel.json` CORS headers if needed.

The default configuration assumes the frontend and backend are on the **same
origin** (Vite's proxy in development, same hostname in production). If you
deploy them separately, the contact form origin check and the CSRF cookie
`SameSite=Lax` behaviour both need adjustment.

---

## 4. Database migrations in production

Always run migrations before restarting the backend with new code:

```bash
npm run db:migrate -w backend
```

This runs `prisma migrate deploy`, which applies pending migrations in order.
It never destructively modifies data.

**Before every deployment:**
1. Run `prisma migrate diff` to confirm the migration matches the schema.
2. Back up the database.
3. Run `prisma migrate deploy`.
4. Deploy the new backend binary.
5. Verify `GET /api/health` responds.

---

## 5. Seed data (optional, first deployment only)

```bash
# 5 portfolio projects as DRAFT
npm run db:seed -w backend

# Enrich with sections, skills, journey milestones, profile
cd backend
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/enrich.ts

# Architecture diagrams for 3 projects
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/arch.ts
```

Set `SEED_PUBLISH=true` before seeding if you want projects to be immediately
published. The seed script never overwrites existing projects.

---

## 6. Checklist before going live

- [ ] `SESSION_SECRET` is a randomly generated 48+ byte hex string
- [ ] `NODE_ENV=production` on the backend
- [ ] `WEB_ORIGIN` matches the exact frontend origin (no trailing slash)
- [ ] `TRUST_PROXY` matches the number of reverse proxies on your host
- [ ] `DATABASE_URL` uses `?sslmode=require` for managed databases
- [ ] Admin password has been changed from the bootstrap value
- [ ] `prisma migrate diff` reports no difference
- [ ] `GET /api/health` returns `{"status":"ok"}`
- [ ] Contact form submission persists a row in `ContactMessage`
- [ ] Admin login sets cookies and redirects to dashboard
- [ ] `robots.txt` and `sitemap.xml` are served from the frontend

---

## Notes on the in-memory rate limiter

The login and contact rate limiters use in-memory storage. They reset on process
restart and do not share state across multiple instances. If you scale the backend
horizontally, replace them with a Redis-backed implementation before deployment.
