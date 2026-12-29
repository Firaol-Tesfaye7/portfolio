# Architecture

## Overview

This is an npm workspaces monorepo with three packages:

```
portfolio/
├── shared/      TypeScript types and Zod schemas shared between backend and frontend
├── backend/     Express API server (Node.js + TypeScript)
└── frontend/    React SPA (Vite + TypeScript + Tailwind CSS)
```

The public website is a client-rendered SPA. The admin dashboard is a separate route
tree (`/admin/*`) within the same SPA, protected by session authentication. There is
no server-side rendering.

## Frontend

**Tech:** React 19, TypeScript 6, Tailwind CSS 4, Framer Motion 12, React Router 7,
TanStack Query 5, React Hook Form 7, Lucide React.

**Structure:**
```
src/
├── admin/           Admin dashboard (auth context, guard, shell, 6 page modules)
├── app/             App root with routing (public shell + admin area)
├── components/
│   ├── features/    CommandPalette, Terminal, ArchitectureViewer
│   ├── layout/      NavBar, Footer, PageShell, ErrorBoundary
│   └── ui/          Button, Badge, Card, Input, Textarea, Dialog, Toast,
│                    Skeleton, EmptyState, Reveal, SectionHeading, StatusBadge
├── hooks/           useTheme, useReducedMotion, useKeyboard
├── lib/             api.ts, cn.ts, motion.ts, theme.ts
├── pages/           7 public pages
└── styles/          index.css (design tokens + base styles)
```

**Routing:**
- `/`               Home
- `/about`          About
- `/projects`       Project list (search + filters + pagination)
- `/projects/:slug` Project case study
- `/skills`         Technology explorer
- `/journey`        Timeline
- `/contact`        Contact form
- `/admin/*`        Admin dashboard (auth-gated, separate layout)

**Data fetching:** TanStack Query with 60-second stale time. All API calls go through
`src/lib/api.ts` which is the single centralized API client.

**State:** No global state store. Each page fetches its own data via React Query.
Auth state lives in `AdminAuthContext`. Theme preference persists to `localStorage`.

## Backend

**Tech:** Node.js 22+, Express 5, TypeScript 6, Prisma 6, PostgreSQL 17,
Zod 4, cookie-parser.

**Structure:**
```
src/
├── config/      env.ts — Zod-validated environment variables
├── middleware/  security headers, rate limit, auth guard, error handler
├── routes/
│   ├── public.ts           — public API endpoints
│   └── admin/              — 7 admin route modules (auth guarded)
├── services/
│   ├── store.ts            — PublicStore interface
│   ├── prisma-store.ts     — Prisma implementation
│   ├── auth.ts             — AuthService (login/verify/logout)
│   └── audit.ts            — AuditService
└── utils/
    ├── crypto.ts           — scrypt hashing, token generation
    └── params.ts           — type-safe route param extraction
```

**Request lifecycle:**
1. `securityHeaders` sets response headers
2. `cookieParser` parses cookies
3. `express.json` parses bodies (32 kB limit)
4. Route handler runs
5. `errorHandler` catches any error and returns a sanitized response

**createApp factory** accepts `store`, `db`, `auth`, `audit`, `webOrigin`,
`trustProxy`. This design makes the app fully testable without a database.

## Database

PostgreSQL 17 with Prisma ORM. See `docs/DATABASE.md` for the full schema.

## Signature features

**Interactive Terminal** (`/` hero + `Ctrl+\``) — full command-line interface
with history, Tab autocomplete, real navigation actions.

**Command Palette** (`Ctrl+K`) — keyboard-accessible navigation and actions.

**Architecture Viewer** (project detail pages) — interactive node-and-edge
diagrams rendered from each project's `architecture` JSON field.

**Dark/light theme** — persisted to `localStorage`, no flash on load (inline
script in `<head>`).

**Page transitions** — Framer Motion `AnimatePresence`, respects
`prefers-reduced-motion`.
