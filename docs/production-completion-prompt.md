# Production completion implementation prompt

Implement the remaining scalability and operations work in TaskFlow without redesigning the product or weakening existing authorization:

1. Add cursor-based pagination for Tasks, Projects, project teams and the shared Members catalog with bounded page sizes, stable ordering, authenticated server actions and accessible “Load more” controls. Preserve current filters, modals and responsive behavior.
2. Replace per-process Better Auth throttling with its shared PostgreSQL rate-limit storage. Add only an additive Prisma migration and retain stricter rules for sign-in, signup, password reset and verification.
3. Add optimistic concurrency to task and project editing using the existing `updatedAt` value. A stale edit must return `CONFLICT`, preserve the newer PostgreSQL row and show an actionable UI error.
4. Add a read-oriented k6 staging smoke/load scenario. Never point it at production by default. Define latency and error-rate thresholds and document credentials and invocation.
5. Add a platform-neutral multi-stage production Dockerfile, a separate migration target, health checks and staging deployment/rollback documentation.
6. Add unit/integration/E2E coverage and run lint, format, unit, integration, build, E2E, audit and `git diff --check`. Never reset a database, force audit fixes, commit or push without approval.

Known product behavior must remain unchanged. Security and project-scoped permissions stay server-side.
