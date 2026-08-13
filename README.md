# TaskFlow Dashboard

TaskFlow is a responsive SaaS-style task and project management frontend built with Next.js. It supports project-scoped teams, permissions, tasks, calendar scheduling and dashboard analytics using local persisted data while the backend is being prepared.

## Stack

- Next.js 16 App Router
- React 19 and TypeScript
- CSS Modules
- Recharts
- PostgreSQL and Prisma ORM 7 (prepared server layer)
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
npm run dev
```

The UI still reads and writes local persisted data. PostgreSQL is prepared as the next data source, but it is not connected to the existing screens yet.

## Database

Set `DATABASE_URL` and `DIRECT_URL` in `.env`. They may be identical for a local PostgreSQL instance. For a hosted database, `DATABASE_URL` can be pooled while `DIRECT_URL` must be a direct connection used by Prisma CLI migrations.

```bash
npm run db:generate  # regenerate the typed Prisma client
npm run db:migrate   # create/apply a development migration
npm run db:deploy    # apply committed migrations in production
npm run db:seed      # explicitly upsert development fixtures
npm run db:studio    # inspect data locally
```

The committed initial migration was generated without applying it to a database. Apply it only to the intended development database. Never run `prisma migrate reset` against shared or production data.

Quality checks:

```bash
npm run lint
npm run format:check
npm run test
npm run build
```

## Architecture

`AuthProvider` is the single frontend boundary for the signed-in account. It currently receives a fixture account and is intentionally ready to be replaced by a server session.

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

- Authentication is a frontend fixture, not a server session.
- Permissions protect local operations but must be rechecked by the backend.
- Data is browser-local and not suitable for multi-user concurrency.
- Calendar items are task projections, not a separate event service.

## Backend roadmap

1. Provision PostgreSQL and apply the committed migration and seed.
2. Replace fixture auth with a server session.
3. Connect server actions/API routes to the prepared repositories and validation.
4. Hydrate UI providers from server data, one domain at a time.
5. Add dashboard aggregation endpoints and E2E tests.

See [docs/backend-contract.md](docs/backend-contract.md) for the proposed contract.
