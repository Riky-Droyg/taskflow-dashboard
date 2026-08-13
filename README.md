# TaskFlow Dashboard

TaskFlow is a responsive SaaS-style task and project management application built with Next.js. Authentication and Projects use PostgreSQL; the remaining workspaces still use local persisted data during the incremental backend migration.

## Stack

- Next.js 16 App Router
- React 19 and TypeScript
- CSS Modules
- Recharts
- PostgreSQL and Prisma ORM 7 (prepared server layer)
- Better Auth email/password authentication and database sessions
- Zod server input validation
- Vitest
- ESLint and Prettier

## Routes

- `/dashboard` — project metrics, charts, recent tasks and schedule
- `/tasks` — task CRUD, search, filters, sorting and status changes
- `/projects` — accessible projects, roles, create/edit/archive/delete
- `/calendar` — month calendar and agenda
- `/team` — project teams and general members
- `/settings` — local profile and preference UI

## Development

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Generate a unique `BETTER_AUTH_SECRET` before first run:

```bash
openssl rand -base64 32
```

Place the result in `.env`. Open `/signup` to create an account. Better Auth stores only a password hash in `Account`, creates a database session and sets an HTTP-only session cookie.

After `npm run db:seed`, the local development demo account is:

```text
Email: oleksandr@mail.com
Password: TaskflowDemo123!
```

These credentials are fixtures only and must not be used in production.

## Database

Set `DATABASE_URL` and `DIRECT_URL` in `.env`. They may be identical for a local PostgreSQL instance. For a hosted database, `DATABASE_URL` can be pooled while `DIRECT_URL` must be a direct connection used by Prisma CLI migrations.

```bash
npm run db:generate  # regenerate the typed Prisma client
npm run db:migrate   # create/apply a development migration
npm run db:deploy    # apply committed migrations in production
npm run db:seed      # explicitly upsert development fixtures
npm run db:studio    # inspect data locally
```

Apply committed migrations only to the intended database. Never run `prisma migrate reset` against shared or production data.

Quality checks:

```bash
npm run lint
npm run format:check
npm run test
npm run build
```

## Architecture

Better Auth owns email/password credentials, database sessions and secure cookies. `getCurrentUser`/`requireUser` form the server data-access boundary; `AuthProvider` receives only the safe session user DTO.

`/projects` is server-backed. Its Server Actions validate with Zod, derive the actor from the session, enforce Owner permissions and write through Prisma. Project creation and its Owner membership share one transaction.

`TeamProvider` hydrates and persists local state, exposes derived active-project data and delegates business mutations to pure operations in `src/lib/taskflow/operations.ts`.

Project access is normalized through `ProjectMembership`:

```text
Project -> ProjectMembership -> TeamMember
```

`TeamMember` contains only general profile data. Project role and Owner/Admin/Executor access exist only in `ProjectMembership`.

Local data uses `taskflow.state.v4`. The migration reads legacy v2/v3 and individual storage keys, normalizes them once, writes v4 and removes obsolete keys.

## Folder structure

- `src/app` — routes and workspace composition
- `src/components/features` — domain UI
- `src/components/providers` — auth and local state boundaries
- `src/components/ui` — reusable controls and states
- `src/lib/taskflow` — pure operations and selectors
- `src/lib/storage` — local schema migration
- `src/lib/permissions` — project-scoped authorization rules
- `src/lib/data` — current route data and future repository contracts
- `src/server/db` — singleton Prisma client using the PostgreSQL adapter
- `src/server/repositories` — project-scoped database reads and atomic project creation
- `src/server/validation` — Zod schemas for server mutation boundaries
- `src/server/permissions` — backend authorization matrix
- `prisma` — schema, migration, repeatable fixtures and seed script
- `src/types` — shared domain types

## Current limitations

- Tasks, Dashboard, Calendar, Team and Settings still use `TeamProvider` and localStorage.
- A newly registered user can use Projects immediately, but local-only workspaces show no connected fixture member until those domains move to PostgreSQL.
- The selected server project is temporarily stored under `taskflow.server.active-project`; local task selection remains separate.
- Calendar items are task projections, not a separate event service.

## Backend roadmap

1. Move ProjectMembership/Team management to PostgreSQL.
2. Move Tasks and assignees to PostgreSQL.
3. Derive Calendar and Dashboard from server tasks.
4. Move Settings, then remove the legacy localStorage migration.
5. Add an isolated test database and automated E2E suite.

See [docs/backend-contract.md](docs/backend-contract.md) for the proposed contract.
