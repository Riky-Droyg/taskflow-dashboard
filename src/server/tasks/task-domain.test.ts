import { describe, expect, it } from "vitest";
import { ProjectPermission, TaskStatus } from "@/generated/prisma/client";
import {
  assertCanCreateTask,
  assertCanDeleteTask,
  assertCanEditTask,
  effectiveTaskStatus,
  taskTimingState,
} from "./task-domain";

describe("task domain", () => {
  const now = new Date("2026-08-13T12:00:00Z");
  it("derives duration status without database writes", () => {
    expect(
      effectiveTaskStatus(
        {
          status: TaskStatus.TODO,
          timingMode: "DURATION",
          startsAt: new Date("2026-08-13T11:00:00Z"),
          endsAt: new Date("2026-08-13T13:00:00Z"),
        },
        now,
      ),
    ).toBe(TaskStatus.IN_PROGRESS);
    expect(
      effectiveTaskStatus(
        {
          status: TaskStatus.TODO,
          timingMode: "DURATION",
          startsAt: new Date("2026-08-13T10:00:00Z"),
          endsAt: new Date("2026-08-13T11:00:00Z"),
        },
        now,
      ),
    ).toBe(TaskStatus.COMPLETED);
  });
  it("marks only unfinished deadline tasks overdue", () => {
    expect(
      taskTimingState(
        {
          status: TaskStatus.TODO,
          timingMode: "DEADLINE",
          dueAt: new Date("2026-08-13T11:00:00Z"),
          startsAt: null,
          endsAt: null,
        },
        now,
      ).isOverdue,
    ).toBe(true);
    expect(
      taskTimingState(
        {
          status: TaskStatus.COMPLETED,
          timingMode: "DEADLINE",
          dueAt: new Date("2026-08-13T11:00:00Z"),
          startsAt: null,
          endsAt: null,
        },
        now,
      ).isOverdue,
    ).toBe(false);
  });
  it("enforces executor permissions", () => {
    expect(() => assertCanCreateTask(ProjectPermission.EXECUTOR)).toThrow();
    expect(() => assertCanEditTask(ProjectPermission.EXECUTOR, false)).toThrow();
    expect(() => assertCanEditTask(ProjectPermission.EXECUTOR, true)).not.toThrow();
    expect(() => assertCanDeleteTask(ProjectPermission.EXECUTOR)).toThrow();
  });
});
