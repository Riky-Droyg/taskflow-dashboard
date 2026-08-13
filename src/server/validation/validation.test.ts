import { describe, expect, it } from "vitest";

import { membershipInputSchema } from "./membership";
import { projectInputSchema } from "./project";
import { settingsInputSchema } from "./settings";
import { taskInputSchema } from "./task";

describe("server input validation", () => {
  it("accepts a valid project and rejects an inverted date range", () => {
    expect(
      projectInputSchema.safeParse({ name: "API", color: "purple", description: "" }).success,
    ).toBe(true);
    expect(
      projectInputSchema.safeParse({
        name: "API",
        color: "purple",
        startsAt: "2026-09-10",
        endsAt: "2026-09-01",
      }).success,
    ).toBe(false);
  });

  it("requires deadline fields only in deadline mode", () => {
    const base = {
      projectId: "project_1",
      title: "Prepare release",
      assigneeIds: ["user_1"],
      timingMode: "DEADLINE" as const,
    };
    expect(taskInputSchema.safeParse(base).success).toBe(false);
    expect(taskInputSchema.safeParse({ ...base, dueAt: "2026-09-01T10:00:00Z" }).success).toBe(
      true,
    );
  });

  it("requires a valid duration and at least one assignee", () => {
    expect(
      taskInputSchema.safeParse({
        projectId: "project_1",
        title: "Workshop",
        assigneeIds: [],
        timingMode: "DURATION",
        startsAt: "2026-09-01T12:00:00Z",
        endsAt: "2026-09-01T11:00:00Z",
      }).success,
    ).toBe(false);
  });

  it("validates membership and partial settings payloads", () => {
    expect(
      membershipInputSchema.safeParse({
        userId: "user_1",
        role: "Developer",
        permission: "ADMIN",
      }).success,
    ).toBe(true);
    expect(settingsInputSchema.safeParse({ weeklySummaryEmails: false }).success).toBe(true);
  });
});
