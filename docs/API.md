# API Reference

Base URL: `/api`

All responses use `Content-Type: application/json`.

Error shape:
```json
{ "error": { "code": "ERROR_CODE", "message": "Human-readable message" } }
```

---

## Public endpoints

No authentication required. All project endpoints return only `PUBLISHED` records.

### Health

```
GET /health
```
Returns `{"status":"ok"}`. Does not check the database.

---

### Projects

```
GET /projects
```

Query parameters:

| Param | Type | Default | Notes |
|---|---|---|---|
| `search` | string | — | Case-insensitive title/summary search |
| `category` | slug | — | Filter by category slug |
| `technology` | slug | — | Filter by technology slug |
| `status` | enum | — | COMPLETED, IN_PROGRESS, ACADEMIC, EXPERIMENT, CONCEPT |
| `sort` | enum | `featured` | `featured` or `title` |
| `page` | int | 1 | 1–1000 |
| `pageSize` | int | 12 | 1–50 |

Response:
```json
{
  "items": [ProjectSummary],
  "total": 5,
  "page": 1,
  "pageSize": 12
}
```

```
GET /projects/:slug
```
Returns `ProjectDetail` or `404 NOT_FOUND`.

---

### Categories

```
GET /categories
```
Returns `[{ "slug": string, "name": string }]` — categories of published projects.

---

### Technologies

```
GET /technologies
```
Returns `[{ "slug": string, "name": string }]` — technologies used in published projects.

---

### Skills

```
GET /skills
```
Returns `[SkillCategory]` — visible skill categories with their visible skills.

---

### Journey

```
GET /journey
```
Returns `[JourneyMilestone]` — visible milestones, ordered by `sortOrder`.

---

### Profile

```
GET /profile
```
Returns `Profile` or `404 NOT_FOUND`.

---

### Contact

```
POST /contact
```

Rate limited: 5 messages per IP per 15 minutes.
Origin header must match `WEB_ORIGIN` when present.

Body:
```json
{
  "name": "string (2–100 chars)",
  "email": "valid email",
  "subject": "string (3–150 chars)",
  "message": "string (10–5000 chars)"
}
```

Success: `201 { "received": true }`

---

## Admin endpoints

All admin endpoints require a valid session cookie (`session=…`). State-mutating
methods (`POST`, `PUT`, `PATCH`, `DELETE`) additionally require the `X-CSRF-Token`
header matching the `csrf` cookie value.

Unauthorized requests return `401 UNAUTHORIZED`.

---

### Auth

```
POST /admin/auth/login
```
Body: `{ "email": string, "password": string }`

Rate limited: 10 attempts per IP per 15 minutes.

Success: `200 { "ok": true }` + sets `session` and `csrf` cookies.

```
POST /admin/auth/logout
```
Clears session from database and cookies.

```
GET /admin/auth/me
```
Returns `{ "userId": string }` or `401`.

---

### Overview

```
GET /admin/overview
```
Returns live database counts and recent audit log entries.

---

### Projects (admin)

```
GET    /admin/projects?page=1&pageSize=20
GET    /admin/projects/:id
POST   /admin/projects
PUT    /admin/projects/:id
PATCH  /admin/projects/:id/publish     body: { "state": "PUBLISHED"|"DRAFT" }
DELETE /admin/projects/:id
```

---

### Messages

```
GET    /admin/messages?page=1&pageSize=20&filter=unread|archived
GET    /admin/messages/:id      (auto-marks as read)
PATCH  /admin/messages/:id      body: { "readAt"?: Date|null, "archivedAt"?: Date|null }
DELETE /admin/messages/:id
```

---

### Skills

```
GET    /admin/skills
POST   /admin/skills
PATCH  /admin/skills/:id
DELETE /admin/skills/:id
```

---

### Journey

```
GET    /admin/journey
POST   /admin/journey
PUT    /admin/journey/:id
DELETE /admin/journey/:id
```

---

### Profile

```
GET  /admin/profile
PUT  /admin/profile
```
