# TaskFlow Dashboard

TaskFlow is a SaaS-style task and project management application built with Next.js and TypeScript. It combines authentication, task CRUD, project-scoped roles and permissions, team management, a calendar, and dashboard analytics in a server-backed architecture with PostgreSQL as the source of truth.

## Screenshot / Preview

> Screenshot coming soon. A current dashboard preview still needs to be added to the repository.

<!-- TODO: Add an up-to-date TaskFlow dashboard screenshot here. -->

## Live Demo

**Live Demo: coming soon**

## Key Features

- Email and password authentication with database-backed sessions
- Task creation, reading, editing, deletion, search, filters, sorting, and status changes
- Project roles and Owner/Admin/Executor permission rules
- Team membership management within projects
- Monthly calendar and agenda views derived from task data
- Dashboard metrics, charts, recent tasks, and schedule summaries
- Authenticated server boundaries for primary workspace data
- PostgreSQL persistence for users, projects, memberships, tasks, and sessions

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- PostgreSQL
- Prisma ORM 7
- Better Auth
- Zod
- CSS Modules
- Recharts
- Vitest and Testing Library
- Playwright
- ESLint and Prettier

## Architecture

Better Auth owns email/password credentials, database sessions, and secure cookies. `getCurrentUser` and `requireUser` form the server data-access boundary; `AuthProvider` receives only a safe session user DTO.

Project Server Actions validate input with Zod, derive the actor from the session, enforce permissions, and write through Prisma. Project creation and its Owner membership share one transaction.

Team membership is stored in `ProjectMembership`. Tasks use `Task` and `TaskAssignee`, and assignees must be members of the relevant project. Calendar and Dashboard are projections of the same server-backed tasks.

Project access is normalized as:

```text
Project -> ProjectMembership -> User
```

A user's project-specific Owner/Admin/Executor access exists in `ProjectMembership`, allowing the same person to have different roles across projects.

### Main Routes

- `/dashboard` — project metrics, charts, recent tasks, and schedule
- `/tasks` — task CRUD, search, filters, sorting, and status changes
- `/projects` — accessible projects, roles, create/edit/archive/delete actions
- `/calendar` — monthly calendar and agenda
- `/team` — project teams and shared members
- `/settings` — profile and preference UI

### Folder Structure

- `src/app` — routes and workspace composition
- `src/components/features` — domain UI
- `src/components/providers` — authentication and state boundaries
- `src/components/ui` — reusable controls and states
- `src/lib/taskflow` — pure operations and selectors
- `src/lib/storage` — local schema migration
- `src/lib/permissions` — project-scoped authorization rules
- `src/lib/data` — route data and repository contracts
- `src/server/db` — singleton Prisma client with the PostgreSQL adapter
- `src/server/repositories` — project-scoped reads and atomic project creation
- `src/server/validation` — Zod schemas for server mutation boundaries
- `src/server/permissions` — backend authorization matrix
- `prisma` — schema, migrations, fixtures, and seed script
- `src/types` — shared domain types

## Local Development

### Requirements

- Node.js
- npm
- PostgreSQL

### Setup

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Generate a unique `BETTER_AUTH_SECRET` before the first run:

```bash
openssl rand -base64 32
```

Add the generated value to `.env`, then open `/signup` to create an account. Better Auth stores a password hash in `Account`, creates a database session, and sets an HTTP-only session cookie.

After `npm run db:seed`, the local development fixture account is:

```text
Email: oleksandr@mail.com
Password: TaskflowDemo123!
```

These credentials are development fixtures only and must not be used in production.

### Database Commands

Set `DATABASE_URL` and `DIRECT_URL` in `.env`. They may be identical for local PostgreSQL. With a hosted database, `DATABASE_URL` can be pooled while `DIRECT_URL` must be a direct connection for Prisma CLI migrations.

```bash
npm run db:generate  # regenerate the typed Prisma client
npm run db:migrate   # create/apply a development migration
npm run db:deploy    # apply committed migrations
npm run db:seed      # upsert development fixtures
npm run db:studio    # inspect data locally
```

Apply migrations only to the intended database. Never run `prisma migrate reset` against shared, staging, or production data.

## Testing / Quality Checks

```bash
npm run lint
npm run format:check
npm run test
npm run test:integration
npm run test:e2e
npm run build
```

The project uses Vitest for unit and integration coverage, Testing Library for component behavior, Playwright for end-to-end flows, ESLint for static analysis, and Prettier for formatting checks.

## Production / Staging Notes

1. Provision a dedicated PostgreSQL database. Never reuse the local or test database.
2. Copy `.env.example` into the hosting provider and replace every placeholder.
3. Set `APP_ENV=staging` when applicable, an HTTPS `BETTER_AUTH_URL`, `EMAIL_PROVIDER=resend`, `EMAIL_FROM`, `RESEND_API_KEY`, and a unique `BETTER_AUTH_SECRET`.
4. Run `npm ci`, `npm run db:generate`, `npm run db:deploy`, and `npm run build`.
5. Start with `npm run start` and verify that `GET /api/health` returns HTTP 200.
6. Before production, configure invitation email delivery and distributed authentication rate limiting.

See [docs/backend-contract.md](docs/backend-contract.md) for the backend contract.

## Current Limitations

- Invitation email delivery requires a production mail provider; development returns an acceptance URL in the UI.
- Duration status is derived. A future idempotent scheduled worker may persist completed status if external automation requires it.
- Calendar items are task projections, not a separate event service.
- Billing tables are prepared, but checkout, webhooks, and payment SDKs are intentionally not connected.
