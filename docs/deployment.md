# Deployment and rollback

## Build and migrate

Build the immutable runtime image:

```bash
docker build --target runner -t taskflow:<release> .
docker build --target migrate -t taskflow-migrate:<release> .
```

Take a managed PostgreSQL snapshot, then run the migration target once with staging `DATABASE_URL` and `DIRECT_URL`. Never run `prisma migrate reset` or `db push` against shared data.

Deploy the runtime image with the variables listed in `docs/staging-runbook.md`. Use at least two healthy revisions during a rolling deployment only after the shared `RateLimit` migration exists. `/api/health` is the readiness probe.

## Load smoke

Install k6 separately, create a dedicated staging user and run:

```bash
BASE_URL=https://staging.example.test \
TEST_EMAIL=load-test@example.test \
TEST_PASSWORD='<staging-only-password>' \
k6 run load/k6-smoke.js
```

The scenario is read-oriented, ramps to 10 virtual users and requires less than 1% failed requests with p95 below 750 ms. Increase load only after confirming database connection limits. Never reuse production credentials.

## Rollback drill

1. Record the current application release, migration list and backup identifier.
2. Deploy the candidate to staging and run health, auth and workspace smoke tests.
3. Redeploy the previous immutable runtime image without reverting additive migrations.
4. Confirm login, project access, task reads and `/api/health`.
5. Restore a snapshot only into a new database. Validate it before switching connection strings.
6. Record recovery time, failed checks and the person approving traffic restoration.

Schema changes must follow expand/migrate/contract. A rollback must never require deleting a new column or table during an incident.
