import { describe, expect, it } from "vitest";
import { OptimisticConflictError, parseExpectedUpdatedAt } from "./optimistic-lock";

describe("optimistic version parsing", () => {
  it("accepts an ISO timestamp", () => {
    expect(parseExpectedUpdatedAt("2026-08-14T10:00:00.000Z", "task").toISOString()).toBe(
      "2026-08-14T10:00:00.000Z",
    );
  });

  it("rejects missing or invalid versions as a conflict", () => {
    expect(() => parseExpectedUpdatedAt("invalid", "project")).toThrow(OptimisticConflictError);
  });
});
