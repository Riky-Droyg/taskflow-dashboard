# TaskFlow backend contract

## Implementation status

The first persistence stage now exists in `prisma/schema.prisma` with a committed PostgreSQL migration, idempotent seed, Prisma client singleton, core read repositories, Zod schemas and a server permission matrix. It is deliberately not wired into the UI, so existing localStorage behavior is unchanged.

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
5. Add authentication before exposing mutations.
6. Connect server reads and mutations incrementally; keep server authorization mandatory.

Do not run reset commands on shared or production databases. Production releases should use `db:deploy`, not `db:migrate`.

## Suggested endpoints or server actions

- `GET/POST /projects`
- `GET/PATCH/DELETE /projects/:id`
- `POST /projects/:id/archive`
- `GET/POST /projects/:id/memberships`
- `PATCH/DELETE /projects/:id/memberships/:membershipId`
- `POST /projects/:id/transfer-ownership`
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

## Future E2E scenarios

1. Sign in and access only member projects.
2. Create a project and become Owner.
3. Add an existing or new member and assign access.
4. Transfer ownership safely.
5. Create, edit, assign and complete a task.
6. Verify Dashboard and Calendar projections.
7. Archive a project and select an accessible fallback.
