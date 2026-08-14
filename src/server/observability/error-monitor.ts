import { env } from "@/server/env";
import { logger } from "./logger";

export function captureException(error: unknown, context: Record<string, unknown> = {}) {
  logger.error("unhandled_exception", {
    ...context,
    errorName: error instanceof Error ? error.name : "UnknownError",
    errorMessage: error instanceof Error ? error.message : "Unknown error",
  });
  // Adapter boundary: initialize the Sentry SDK here when it is added to the deployment.
  if (env.SENTRY_DSN) void env.SENTRY_DSN;
}
