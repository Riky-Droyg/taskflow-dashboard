import { env } from "@/server/env";
import { logger } from "./logger";
import * as Sentry from "@sentry/nextjs";

export function captureException(error: unknown, context: Record<string, unknown> = {}) {
  logger.error("unhandled_exception", {
    ...context,
    errorName: error instanceof Error ? error.name : "UnknownError",
    errorMessage: error instanceof Error ? error.message : "Unknown error",
  });
  if (env.SENTRY_DSN) Sentry.captureException(error, { extra: context });
}
