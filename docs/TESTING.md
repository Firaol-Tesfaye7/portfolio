# Testing

## Running the tests

```bash
# Backend only (builds shared first)
npm test

# Frontend only
npm run test:frontend

# All tests
npm run test:all
```

## Backend tests

**Runner:** Node.js built-in test runner via `tsx --test`.

**Location:** `backend/tests/*.test.ts`

**Current results:** 34 tests, 34 passing.

| File | Tests | What it covers |
|---|---|---|
| `auth.test.ts` | 11 | 401 on all 6 admin resources, login 401/400, /me 401, public endpoints accessible |
| `foundation.test.ts` | 6 | Security headers (X-Frame-Options, Permissions-Policy, CSP, nosniff, no X-Powered-By), 404 shape, body-parser rejection, env validation, SESSION_SECRET length, contact schema |
| `public-api.test.ts` | 7 | Project list defaults/filters, invalid filters rejected, 404 project, contact store/reject/fail/rate-limit |
| `security.test.ts` | 10 | Injection in search, XSS verbatim storage, public data isolation, all admin 401, login rate limit at 10, oversized password, identical error codes, stack trace not leaked |

**Design principle:** All tests use in-memory stubs (`helpers.ts`). No database
connection is required to run the backend test suite.

## Frontend tests

**Runner:** Vitest 5 with jsdom environment and `@testing-library/react`.

**Location:** `frontend/src/**/*.test.{ts,tsx}`

**Current results:** 40 tests across 6 files, 40 passing.

| File | Tests | What it covers |
|---|---|---|
| `smoke.test.tsx` | 1 | Test infrastructure sanity check |
| `Badge.test.tsx` | 2 | Render, variant class |
| `Button.test.tsx` | 5 | Render, click, loading/disabled, variant class |
| `Input.test.tsx` | 3 | Label, error+aria-invalid, required indicator |
| `Terminal.test.tsx` | 10 | Render open/closed, welcome message, help, whoami, error, clear, navigate+close, ESC, Tab autocomplete |
| `accessibility.test.tsx` | 19 | Input label association, aria-describedby, aria-hidden, Textarea label+error, Button aria-busy/disabled/role, EmptyState heading, StatusBadge labels, SectionHeading h2 |

## What is not tested

- **End-to-end browser tests** (Playwright/Cypress): not set up. The admin auth
  flow, contact form submission, and project filtering were verified manually
  against the running server.
- **Database integration tests**: the backend tests use in-memory stubs. The
  Prisma store (`prisma-store.ts`) is not covered by automated tests — it was
  verified against the real database during development.
- **Visual regression tests**: not set up.
- **Performance benchmarks**: not set up.

If you add database integration tests, use a separate test database and run
`prisma migrate deploy` against it before the test run.

## Test conventions

- Backend tests: each test spins up its own Express server on a random port
  and tears it down at the end. Tests are isolated.
- Frontend tests: each test file gets a fresh jsdom environment.
- No test modifies shared mutable state.
- `console.error` is mocked in tests that expect internal errors to prevent
  noise in the test output.
