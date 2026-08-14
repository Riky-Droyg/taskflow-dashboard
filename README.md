# TaskFlow Dashboard

TaskFlow is a server-backed Next.js dashboard for project, team, task and calendar workflows. PostgreSQL is the source of truth; authentication and sessions are managed by Better Auth.

## Staging quick start

1. Provision PostgreSQL and create a dedicated staging database.
2. Copy `.env.example` into the hosting provider and replace every placeholder.
3. Set `APP_ENV=staging`, HTTPS `BETTER_AUTH_URL`, `EMAIL_PROVIDER=resend`, `EMAIL_FROM`, `RESEND_API_KEY`, and a generated `BETTER_AUTH_SECRET`.
4. Run `npm ci`, `npm run db:generate`, `npm run db:deploy`, `npm run build`.
5. Start with `npm run start` and verify `GET /api/health` returns HTTP 200.

Never use the local or test database as staging. Never run `prisma migrate reset` against staging or production.

## Local email preview

Run `npm run dev:mail`, then open [http://localhost:8025](http://localhost:8025). Verification, password-reset and invitation emails stay entirely on your machine. Use `npm run mail:up`/`npm run mail:down` when you want to control the inbox separately.

TaskFlow is a responsive SaaS-style task and project management application built with Next.js. Authentication and every primary workspace use PostgreSQL through authenticated server boundaries.

## Stack

- Next.js 16 App Router
- React 19 and TypeScript
- CSS Modules
- Recharts
- PostgreSQL and Prisma ORM 7 (prepared server layer)
- Better Auth email/password authentication and database sessions
- Zod server input validation
- Vitest
- Playwright
- ESLint and Prettier

## Routes

- `/dashboard` — project metrics, charts, recent tasks and schedule
- `/tasks` — task CRUD, search, filters, sorting and status changes
- `/projects` — accessible projects, roles, create/edit/archive/delete
- `/calendar` — month calendar and agenda
- `/team` — server-backed project teams and shared members
- `/settings` — local profile and preference UI

## Development

Use Node.js 22 LTS so the local, CI and container runtimes match.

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
npm run test:integration
npm run test:e2e
npm run build
```

## Architecture

Better Auth owns email/password credentials, database sessions and secure cookies. `getCurrentUser`/`requireUser` form the server data-access boundary; `AuthProvider` receives only the safe session user DTO.

`/projects` is server-backed. Its Server Actions validate with Zod, derive the actor from the session, enforce Owner permissions and write through Prisma. Project creation and its Owner membership share one transaction.

`/team` reads `ProjectMembership` records from PostgreSQL and uses authenticated Server Actions for changes. Tasks, Calendar, Dashboard and Settings use the same server session boundary and no primary runtime screen depends on `TeamProvider` or localStorage.

Tasks use `Task` and `TaskAssignee`; assignees must be project members. Duration status is derived during reads without hidden render-time writes. Calendar and Dashboard are projections of the same server tasks.

Project access is normalized through `ProjectMembership`:

```text
Project -> ProjectMembership -> User
```

`User` contains only general profile data. Project role and Owner/Admin/Executor access exist only in `ProjectMembership`, so one person can hold different access in different projects.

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

- Better Auth rate limiting is shared through PostgreSQL and works across application instances. High-volume deployments may later move the same boundary to Redis to reduce database traffic.
- Tasks, Projects, project teams and the shared Members catalog use cursor pagination with bounded server queries, server-side search and accessible “Load more” controls. Pending invitations are capped at 100 newest records and should gain a dedicated cursor only if invitation volume becomes significant.
- Invitation acceptance and ownership transfer are transactional. Task/project edits use `updatedAt` optimistic concurrency and reject stale writes; member profile edits remain last-write-wins.
- Duration status is derived. A future idempotent scheduled worker may persist completed status when external automation requires it.
- Calendar items are task projections, not a separate event service.
- Billing tables are prepared, but checkout, webhooks and payment SDKs are intentionally not connected.

## Production checklist

1. Use managed PostgreSQL with a pooled `DATABASE_URL` and direct `DIRECT_URL`.
2. Set a unique `BETTER_AUTH_SECRET` and canonical HTTPS `BETTER_AUTH_URL`.
3. Run `npm run db:deploy`; never use reset commands on shared data.
4. Configure invitation email delivery and confirm the shared `RateLimit` migration was applied.
5. Run CI, integration tests against a disposable database and Playwright smoke tests.

See [docs/backend-contract.md](docs/backend-contract.md) for the proposed contract.
