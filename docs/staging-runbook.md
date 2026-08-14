# Staging runbook

## Required environment

- `APP_ENV=staging`
- `APP_VERSION`: commit SHA or release identifier
- `DATABASE_URL`: pooled runtime PostgreSQL URL when the provider supports pooling
- `DIRECT_URL`: direct PostgreSQL URL used by Prisma migrations
- `BETTER_AUTH_URL`: public HTTPS origin with no path suffix
- `BETTER_AUTH_SECRET`: independently generated secret of at least 32 characters
- `EMAIL_PROVIDER=resend`
- `EMAIL_FROM`: verified sender address
- `RESEND_API_KEY`: staging-specific Resend key

Optional: `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_AUTH_TOKEN`. The official Sentry SDK is installed but remains disabled when no DSN is configured. `SENTRY_AUTH_TOKEN` enables source-map upload during the staging build.

Authentication throttling uses Better Auth's in-process memory store. This is correct for local development and a single staging instance. Before scaling beyond one application instance, replace it at the `authRateLimit` boundary with a shared database or Redis-compatible limiter; otherwise limits apply independently per instance.

## Deployment

1. Take a provider snapshot or confirm the latest automated backup.
2. Deploy the candidate image/build to staging.
3. Run `npm run db:deploy` exactly once as a release command.
4. Check `/api/health`; it must report `status: ok` and `database: reachable`.
5. Run the smoke checklist below.

The runtime `DATABASE_URL` should use the provider's pooled endpoint when available. `DIRECT_URL` must remain a direct connection and is used only by the release migration command. Set an instance connection limit appropriate for the database plan.

Do not run `db:migrate` on staging: it is a development command. Do not run `prisma migrate reset`, `db push`, or the seed command against persistent staging data.

## Smoke checklist

- Sign up, receive verification email, verify, sign in and sign out.
- Request a password reset; confirm the response does not reveal whether an account exists.
- Change password and revoke another active session in Settings → Security.
- Create a project and confirm the creator becomes Owner.
- Add an existing member and send, resend, cancel and accept an invitation.
- Create, edit, change status and delete a task; confirm a cross-project assignee is rejected.
- Verify Tasks project filtering, Dashboard links, Calendar navigation and Team project context.
- Confirm mobile pages have no horizontal overflow.

## Rollback

1. Stop traffic to the failed release and redeploy the previous application artifact.
2. Prisma migrations must be backward compatible. Do not roll back a database by deleting tables or columns during incident response.
3. If a migration caused data corruption, restore the provider snapshot into a new database, verify it, then switch `DATABASE_URL`/`DIRECT_URL` during a maintenance window.
4. Re-run `/api/health` and the smoke checklist.

## Backup and restore drill

1. Record the provider snapshot identifier and application release before deployment.
2. At least once per release cycle, restore the snapshot into a new, isolated database.
3. Run migrations against that restored database, point a temporary staging instance at it and complete read-only smoke checks.
4. Never overwrite the active database during a restore drill. Switch traffic only after integrity checks and explicit incident approval.

## Diagnostics

Application logs are structured JSON and contain only allowlisted operational fields. Use `x-request-id` from health responses to correlate checks. Passwords, auth tokens, cookies, secrets, raw provider errors and email addresses are discarded. A `503` health response means the process is alive but PostgreSQL is unavailable. Search Sentry by release, environment and request ID; source maps require `SENTRY_AUTH_TOKEN` during the build.
