# Firaol Tesfaye: Engineering Portfolio

Status: **Foundation and public API written; in progress.** This is not yet a portfolio website.

## What has been checked

| Part | State |
|---|---|
| `shared/`, `backend/src/config` | Type-checked (TypeScript 6.0, Zod 4.6) |
| Express app | 12 tests pass with an in-memory store (Express 5.3); **not type-checked**, Express types were unavailable |
| `npm run build`, `typecheck`, `test` scripts | **Not run** as written |
| Initial SQL migration | Applied to a clean PostgreSQL 16 database |
| `schema.prisma` | Written by hand; **not validated by Prisma** |
| `prisma-store.ts`, `server.ts`, `seed.ts` | **Never run or type-checked** (need the Prisma client) |
| `frontend/` | Skeleton only; **never installed, built or run** |
| Dependency versions | **Not resolved against the npm registry**; no lockfile yet |

## Run locally

Needs Node 22+ and PostgreSQL.

```bash
npm install
cp backend/.env.example backend/.env   # then edit it
npm run db:generate -w backend
npm run db:migrate -w backend
npm run db:seed -w backend
npm run typecheck
npm test
npm run dev:api     # http://localhost:4000/api/health
npm run dev:web     # http://localhost:5173
```

## First checks after installing

```bash
cd backend
npx prisma validate
npm run db:migrate          # needs DATABASE_URL in backend/.env
npx prisma migrate diff --from-schema-datasource prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma --exit-code
```

The last command must report no difference between the database and the schema.
Commit `package-lock.json` after the first successful install.

## Not built yet

Profile, skills and journey endpoints, pages, signature features, admin dashboard, authentication, deployment.
