# TaskFlow backend contract

## Implementation status

Better Auth provides email/password registration, sign-in, sign-out and database sessions. Projects, Team, Tasks, Calendar, Dashboard and Settings read PostgreSQL through session-scoped repositories and mutate through authenticated Server Actions.

## Authentication

- `/api/auth/[...all]` mounts the Better Auth Next.js handler.
- `/signup` and `/login` are the only public application pages.
- `proxy.ts` redirects anonymous page requests to `/login`; secure reads and mutations independently verify the database session.
- Passwords are hashed by Better Auth and are never included in application DTOs.
- Better Auth performs origin checks and session cookie management; production cookies are secure.
- Rate limiting is enabled at the auth boundary. A distributed store should replace the in-process limiter for horizontally scaled production.
- A PostgreSQL trigger creates `UserSettings` and a Free `Subscription` in the same transaction as every new User.

## Entities

### User

Fields: `id`, `name`, unique normalized `email`, `avatarUrl`, `jobTitle`, timestamps. Authentication identity maps to exactly one user.

### Project

Fields: `id`, `name`, `description`, `color`, optional `startsAt`/`endsAt`, `status`, `createdByUserId`, timestamps. Every active project must have exactly one Owner membership.

### ProjectMembership

Fields: `id`, `projectId`, `userId`, `role`, `permission`. Unique constraint on `(projectId, userId)`. Permission is `owner`, `admin` or `executor`. Ownership transfer must run in a transaction.

### Task

Fields: `id`, `projectId`, `createdByUserId`, `title`, `description`, `status`, `priority`, `timingMode`, nullable `dueAt`, `startsAt`, `endsAt`, `calendarTone`, timestamps. Duration end must be later than start.

### TaskAssignee

Fields: `taskId`, `userId`. Unique `(taskId, userId)`. The user must have a membership in the task project.

### UserSettings

Fields: `userId`, `timezone`, notification preferences and other supported settings. One row per user.

### Billing preparation

`Plan`, `Subscription` and `StripeEvent` reserve normalized storage for a future Free/Pro billing flow. No payment SDK, checkout route or webhook handler is installed yet. Prices use integer minor currency units. Stripe event IDs are intended as idempotency keys.

## Permission enforcement

- Owner manages the project, memberships, ownership and all tasks.
- Admin manages non-owner members and tasks but cannot archive/delete the project or transfer ownership.
- Executor reads project data and edits only assigned tasks.
- Creating a project is an authenticated personal action; the creator becomes Owner atomically.
- Every read and mutation must be scoped to the current server session and checked server-side.
- Project creation and its Owner membership are created in one database transaction.
- Exactly one Owner per project and “assignee must be a project member” require transactional service checks; a normal relational constraint cannot express these cross-row rules by itself.

## PostgreSQL mapping

- Frontend `owner/admin/executor` maps to Prisma `OWNER/ADMIN/EXECUTOR`.
- Frontend `To Do/In Progress/Completed/Blocked` maps to `TODO/IN_PROGRESS/COMPLETED/BLOCKED`.
- Task timing remains either `DEADLINE` (`dueAt`) or `DURATION` (`startsAt` + `endsAt`).
- `ProjectMembership(projectId, userId)` and `TaskAssignee(taskId, userId)` are unique database keys.
- Creator foreign keys use `Restrict`; child memberships, assignments and tasks use explicit cascade rules where ownership is unambiguous.

## Migration rollout

1. Create a dedicated development PostgreSQL database.
2. Copy `.env.example` to `.env` and replace both URLs.
3. Run `npm run db:deploy`, then `npm run db:seed`.
4. Inspect fixtures with `npm run db:studio`.
5. Generate a unique `BETTER_AUTH_SECRET` and set the canonical `BETTER_AUTH_URL`.
6. Connect remaining domain reads and mutations incrementally; keep server authorization mandatory.

Do not run reset commands on shared or production databases. Production releases should use `db:deploy`, not `db:migrate`.

## Implemented boundary

- Better Auth route handler: `/api/auth/[...all]`.
- Project reads are scoped by `ProjectMembership.userId` from the session.
- Project create/update/archive/restore/delete use Server Actions with structured errors.
- Only Owner may mutate an existing project. Admin and Executor can read membership-scoped projects.
- Empty projects can be deleted; projects with tasks must be archived.
- Team reads are scoped to projects visible through the current session user's memberships.
- Owners manage Admins and Executors; Admins manage Executors only; Executors receive a read-only team view.
- Ownership transfer demotes the current Owner and promotes an existing member in one serializable transaction.
- General Members is a deduplicated, read-only view of users sharing an accessible project; permission is never global.
- Member search requires a query, excludes existing project members and returns only safe profile fields.
- New passwordless users are not created directly. A Better Auth-compatible invitation flow is required first.
- Task assignees must have ProjectMembership in the selected project. Owners and Admins manage tasks; Executors edit/status only their assigned tasks.
- Calendar and Dashboard are read-only projections of server tasks, not duplicated storage.
- Profile and notification preferences are persisted in User and UserSettings; account email is immutable in Settings.
- Invitations store only a SHA-256 token hash, expire after seven days and create membership transactionally after authenticated email matching.

## Implemented server actions

- `GET/POST /projects`
- `GET/PATCH/DELETE /projects/:id`
- `POST /projects/:id/archive`
- Team membership add/update/remove/search/ownership-transfer operations are implemented as authenticated Server Actions.
- Task create/update/status/delete operations are implemented as authenticated Server Actions.
- Profile and notification settings update through authenticated Server Actions.
- Project invitation create/accept operations use hashed, expiring, one-time tokens.
- `GET/POST /projects/:id/tasks`
- `GET/PATCH/DELETE /tasks/:id`
- `PATCH /tasks/:id/status`
- `GET/POST /members`
- `GET/PATCH /settings`
- `GET /dashboard?projectId=:id`

Mutations return structured error codes matching the frontend `OperationResult` model.

## Data flow

```text
Server Page
-> data/repository
-> initial state
-> client workspace
-> mutation
-> API or server action
-> cache invalidation and refresh
```

## Test and E2E status

Manually verified against the local PostgreSQL container: signup, automatic settings/subscription, sign-out, sign-in, create/update/archive/restore/delete project and automatic Owner membership. The temporary test account was removed after verification.

Vitest covers domain permissions, ownership, validation, safe DTOs and timing derivation. A guarded integration suite requires `DATABASE_URL_TEST` containing `test`; CI supplies an isolated PostgreSQL service. Playwright checks authenticated desktop and mobile access to all primary workspaces.

## Future automated E2E scenarios

1. Sign in and access only member projects.
2. Create a project and become Owner.
3. Add an existing or new member and assign access.
4. Transfer ownership safely.
5. Create, edit, assign and complete a task.
6. Verify Dashboard and Calendar projections.
7. Archive a project and select an accessible fallback.
