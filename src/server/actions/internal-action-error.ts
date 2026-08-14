import type { ActionResult } from "./action-result";
import { captureException } from "@/server/observability/error-monitor";

export function internalActionError(
  event: string,
  error: unknown,
  message: string,
): ActionResult<never> {
  captureException(error, { event });
  return { success: false, error: { code: "INTERNAL_ERROR", message } };
}
