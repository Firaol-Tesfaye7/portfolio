# Database

PostgreSQL 17, managed via Prisma 6.

## Schema overview

| Table | Purpose |
|---|---|
| `AdminUser` | Administrator accounts (email + scrypt hash) |
| `Session` | Active sessions (token hash + CSRF token + expiry) |
| `AuditLog` | Immutable log of admin mutations |
| `Project` | Portfolio projects (slug, title, summary, status, publishState) |
| `ProjectCategory` | Categories (Full-Stack, Cybersecurity, …) |
| `Technology` | Technology tags (Python, React, …) |
| `ProjectTechnology` | Many-to-many join: Project ↔ Technology |
| `ProjectSection` | Case-study content blocks (problem, architecture, …) |
| `ProjectImage` | Project screenshots/diagrams |
| `SkillCategory` | Skill groupings (Languages, Frontend, …) |
| `Skill` | Individual skills with visibility and sort order |
| `JourneyMilestone` | Timeline entries with kind (education/project/work) |
| `Profile` | Single profile row (id = 1, upserted) |
| `ContactMessage` | Inbound contact form submissions |
| `SiteSetting` | Key-value store for site-wide settings |

## Enums

**ProjectStatus:** `COMPLETED` | `IN_PROGRESS` | `ACADEMIC` | `EXPERIMENT` | `CONCEPT`

**PublishState:** `DRAFT` | `PUBLISHED`

## Key design decisions

- **Projects use `publishState`** to separate content management (always visible
  to admin) from public visibility (only `PUBLISHED` rows served by public API).
- **Sessions store a SHA-256 hash** of the token, not the raw token. The raw token
  lives only in the client cookie.
- **Profile uses a singleton row** (`id = 1`) via upsert — simpler than a
  settings table for single-owner portfolios.
- **ProjectSection uses a `(projectId, kind)` unique constraint** so sections
  are addressable by kind (problem, architecture, …) without an extra lookup.
- **AuditLog never cascades deletes** — `userId` is set to `null` on user deletion
  (`onDelete: SetNull`) so the audit trail is preserved.

## Migration

One migration (`20261229000000_init`) covers the full initial schema.

```bash
# Apply to target database
npm run db:migrate -w backend

# Verify no drift between schema and database
cd backend
node ../node_modules/prisma/build/index.js migrate diff \
  --from-schema-datasource prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma \
  --exit-code
```

A zero exit code means no difference. Any output means the database and schema
have drifted — create a new migration before deploying.

## Seeding

```bash
# Seed 5 portfolio projects (as DRAFT unless SEED_PUBLISH=true)
npm run db:seed -w backend

# Enrich with sections, skills, journey, profile
cd backend
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/enrich.ts

# Add architecture diagrams to 3 projects
node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/arch.ts
```

## Indexes

Covered by the schema:
- `Session`: `(userId)`, `(expiresAt)` — for sweep queries
- `AuditLog`: `(createdAt)` — for recent-activity queries
- `Project`: `(publishState, featured)`, `(categoryId)`
- `ProjectTechnology`: `(technologyId)`
- `ProjectImage`: `(projectId)`
- `Skill`: `(categoryId)`
- `ContactMessage`: `(createdAt)`
