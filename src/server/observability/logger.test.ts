import { describe, expect, it } from "vitest";
import { sanitizeLogContext } from "./logger";

describe("structured log privacy", () => {
  it("keeps only allowlisted fields and removes secrets, PII and URL queries", () => {
    expect(
      sanitizeLogContext({
        requestId: "request-1",
        route: "https://taskflow.test/reset?token=secret-token&email=user@example.test",
        operation: "Bearer abc.def",
        errorName: "password=hunter2",
        email: "user@example.test",
        rawError: { password: "secret" },
      }),
    ).toEqual({
      requestId: "request-1",
      route: "https://taskflow.test/reset?[REDACTED]",
      operation: "Bearer [REDACTED]",
      errorName: "password=[REDACTED]",
    });
  });
});
