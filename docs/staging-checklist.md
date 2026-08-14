# Staging readiness checklist

## Before deploy

- [ ] CI lint, format, unit, integration, build and E2E checks are green.
- [ ] `npm audit --audit-level=high` passes.
- [ ] Environment validation passes with `APP_ENV=staging`.
- [ ] Database backup/snapshot exists.
- [ ] Resend sender domain and API key are staging-specific.
- [ ] Better Auth URL is the exact public HTTPS origin.

## After deploy

- [ ] `/api/health` is HTTP 200 and does not expose connection strings.
- [ ] Auth verification, reset, sign-in and sign-out work.
- [ ] Session list and revoke work.
- [ ] Project, member, invitation and task permission checks work for Owner/Admin/Executor.
- [ ] Dashboard, Tasks, Projects, Team, Calendar and Settings load on desktop and mobile.
- [ ] Logs contain no tokens, passwords, secrets or raw email addresses.

## Release decision

- [ ] Known limitations are documented.
- [ ] Rollback owner and previous build identifier are recorded.
- [ ] Product owner approves the staging candidate.
