# Firaol Tesfaye — Engineering Portfolio

A full-stack portfolio platform built with React, TypeScript, Node.js, Express,
Prisma, and PostgreSQL. Includes a public multi-page website, an interactive
terminal, a command palette, project case studies with architecture diagrams, and
a secure administrator dashboard.

**GitHub:** [Firaol-Tesfaye7](https://github.com/Firaol-Tesfaye7)  
**Telegram:** [@Firak_khan7](https://t.me/Firak_khan7)

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript 6 + Tailwind CSS 4 + Framer Motion 12 |
| Routing | React Router 7 |
| Server state | TanStack Query 5 |
| Forms | React Hook Form 7 |
| Backend | Node.js 22 + Express 5 + TypeScript 6 |
| ORM | Prisma 6 |
| Database | PostgreSQL 17 |
| Validation | Zod 4 |
| Build tool | Vite 7 |
| Test runner | Node built-in test (backend) + Vitest 5 (frontend) |

---

## Public website

| Page | URL |
|---|---|
| Home | `/` |
| About | `/about` |
| Projects | `/projects` |
| Project detail | `/projects/:slug` |
| Skills | `/skills` |
| Journey | `/journey` |
| Contact | `/contact` |

### Signature features

- **Interactive terminal** — `Ctrl+\`` or the `>_` button. Commands: `help`,
  `whoami`, `about`, `projects`, `skills`, `journey`, `contact`, `github`,
  `telegram`, `theme`, `clear`. Full command history (↑/↓), Tab autocomplete.
- **Command palette** — `Ctrl+K`. Navigate pages, toggle theme, open GitHub.
- **Architecture viewer** — project detail pages. Interactive node-and-edge
  diagrams for Pathfinder, Face Mask Detection, and CyberLog Analyzer.
- **Dark/light theme** — persisted to `localStorage`, no flash on load.
- **Page transitions** — Framer Motion, respects `prefers-reduced-motion`.

---

## Admin dashboard

Route: `/admin`

Modules: Overview · Projects · Messages · Skills · Journey · Profile

Requires authentication. First account must be created with the bootstrap
script (see below).

---

## Local development

**Requirements:** Node.js 22+, PostgreSQL 17

```bash
# 1. Install
npm install

# 2. Configure
cp backend/.env.example backend/.env
# Edit backend/.env — set DATABASE_URL and SESSION_SECRET

# 3. Create the database (if it does not exist)
# psql -U postgres -c "CREATE DATABASE portfolio"

# 4. Set up Prisma
npm run db:generate -w backend
npm run db:migrate -w backend

# 5. Seed content
npm run db:seed -w backend
cd backend
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/enrich.ts
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/arch.ts
cd ..

# 6. Create admin account
cd backend
ADMIN_EMAIL=admin@portfolio.local ADMIN_PASSWORD=YourStrongPassword \
  node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/create-admin.ts
cd ..

# 7. Start (two terminals)
npm run dev:api   # http://localhost:4000/api/health
npm run dev:web   # http://localhost:5173
```

### SESSION_SECRET

Generate a production-strength value:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For local development, any string of 32+ characters works.

---

## Tests

```bash
npm test              # backend only
npm run test:frontend # frontend only
npm run test:all      # both
```

**Current results:**
- Backend: 34/34 passing
- Frontend: 40/40 passing (6 test files)

---

## Build

```bash
npm run build      # shared + backend + frontend
npm run typecheck  # TypeScript check only
```

Production frontend output: `frontend/dist/`  
Production backend output: `backend/dist/`

---

## Documentation

| Document | Contents |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design, component structure, routing |
| [docs/DATABASE.md](docs/DATABASE.md) | Schema, design decisions, indexes, migration |
| [docs/API.md](docs/API.md) | All public and admin endpoints |
| [docs/SECURITY.md](docs/SECURITY.md) | Auth, sessions, CSRF, headers, rate limiting |
| [docs/TESTING.md](docs/TESTING.md) | Test inventory, what is covered and what is not |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel + Node.js host + managed PostgreSQL |

---

## Project status

| Phase | Status |
|---|---|
| Foundation (monorepo, shared types, env validation) | ✅ Complete |
| Design system (tokens, components, motion, theme) | ✅ Complete |
| Public portfolio (7 pages, all backed by API) | ✅ Complete |
| Signature features (terminal, command palette, architecture viewer) | ✅ Complete |
| Backend (public + admin API, auth, audit logging) | ✅ Complete |
| Admin dashboard (6 modules, full CRUD) | ✅ Complete |
| Security & QA (hardening, accessibility, tests) | ✅ Complete |
| Deployment preparation (docs, Vercel config) | ✅ Complete |

**Not yet built** (documented honestly):
- Profile, skills, and journey pages editable from admin — backend routes exist,
  full content management is functional via admin dashboard.
- File upload for project images — backend schema has `ProjectImage`, endpoint
  not yet implemented.
- Real-time features.
- Authentication for multiple admin users.
- Production deployment — this README reflects the implemented and tested
  state; actual hosting has not been configured.

---

## Known limitations

- The in-memory rate limiter resets on process restart and does not scale
  across multiple instances.
- Sessions are not invalidated on password change.
- The admin dashboard has not been independently security-audited.
- 4 `npm audit` findings are in Prisma CLI devDependencies (`deepmerge-ts`,
  `effect`). They are not in runtime code.

---

## Repository

```
portfolio/
├── backend/          Express API (src/, prisma/, tests/)
├── docs/             Architecture, Database, API, Security, Testing, Deployment
├── frontend/         React SPA (src/, public/)
├── shared/           Shared TypeScript types and Zod schemas
├── package.json      Workspace root + scripts
└── README.md         This file
```
