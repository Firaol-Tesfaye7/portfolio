# Security

This document describes the security architecture of the portfolio platform. It
does not constitute a security guarantee. The application has not been
independently audited.

---

## Authentication

**Algorithm:** `node:crypto` scrypt with parameters N=16384, r=8, p=1, keylen=64.
Memory-hard. No third-party dependency.

**Hash format stored in `AdminUser.passwordHash`:** `{32-hex-salt}:{128-hex-derived-key}`

**Session tokens:** 32 random bytes from `crypto.randomBytes`, sent to the client
as a hex string in an `HttpOnly` cookie. The database stores the SHA-256 hash of
the token, never the raw token.

**Session cookie:** `HttpOnly`, `SameSite=Lax`, `Secure` in production,
`Path=/`, 8-hour expiry.

**CSRF:** Double-submit cookie pattern. A second `csrf` cookie (non-`HttpOnly`,
`SameSite=Strict`) is set alongside the session cookie. All state-mutating admin
requests must include an `X-CSRF-Token` header whose value matches the CSRF token
stored in the session row.

---

## Login protection

- Fixed-window rate limit: 10 attempts per IP per 15-minute window (in-memory).
  After 10 failures the IP receives `429 Too Many Requests` for the rest of the window.
- Password validation runs even when the email does not exist (dummy hash), preventing
  user enumeration via timing.
- Both "wrong email" and "wrong password" return `401 INVALID_CREDENTIALS` with
  the same message. No difference in response body or status code.

---

## Authorization

The `requireAuth` middleware verifies the session on every admin route server-side.
Authorization is never based on hiding UI elements or trusting client-supplied roles.
An unauthenticated request to any `/api/admin/*` endpoint returns `401`.

---

## Input validation

All public and admin inputs are validated with Zod before reaching the database.
Prisma's parameterized queries protect against SQL injection. No string concatenation
is used in database queries.

---

## HTTP security headers

All responses include:

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'none'; frame-ancestors 'none'` |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `no-referrer` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `Permissions-Policy` | `geolocation=(), microphone=(), camera=()` |

The API's CSP is intentionally restrictive (`default-src 'none'`) because API
responses are JSON, not HTML.

---

## CORS

The public contact endpoint checks the `Origin` header against `WEB_ORIGIN`.
Requests from other origins receive `403 FORBIDDEN`. Other public endpoints do
not require an `Origin` check. Admin endpoints rely on session cookies + CSRF.

---

## Rate limiting

| Endpoint | Limit |
|---|---|
| `POST /contact` | 5 per IP per 15 minutes |
| `POST /admin/auth/login` | 10 per IP per 15 minutes |

Both limiters use an in-memory fixed-window store. This is correct for a
single-process deployment. A Redis-backed limiter is needed for multi-instance
deployments.

---

## Secrets management

- `DATABASE_URL` and `SESSION_SECRET` are loaded from environment variables only.
- No secrets are committed to the repository.
- `backend/.env` is covered by `.gitignore`.
- `SESSION_SECRET` minimum length is validated at startup (Zod, 32 chars).

**Generating a production SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## Admin account bootstrap

The first admin account is created by running `prisma/create-admin.ts` with
`ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables. The script is idempotent.
Credentials should be rotated after first login. No default or hardcoded password
exists in the codebase.

---

## Known limitations and non-guarantees

- The in-memory rate limiter resets on process restart.
- Sessions are not invalidated on password change (no such feature is implemented).
- There is no account lockout — the rate limiter limits attempts per IP, not per account.
- The application has not been independently penetration-tested.
- File uploads are not implemented; if added, file type validation and storage
  isolation would be required.
- `ALLOWED` results from PATHFINDER do not guarantee live AWS access — that is a
  limitation of the project itself, not of this platform.

---

## Audit logging

All mutating admin operations (create, update, delete, publish, unpublish) write
a row to `AuditLog` with the userId, action, entity type, and entity ID. Audit
failures are logged to stderr but do not abort the main operation.
