import { describe, expect, it } from "vitest";
import { tasks } from "@/app/main.config";
import { getEffectiveTaskStatus, getTaskDeadlineState } from "./task-utils";

describe("task timing rules", () => {
  it("marks an unfinished deadline task overdue after its deadline", () => {
    expect(getTaskDeadlineState(tasks[0], new Date("2026-08-05T19:00:00"))).toBe("Overdue");
  });

  it("moves duration tasks from in progress to completed", () => {
    expect(getEffectiveTaskStatus(tasks[1], new Date("2026-08-14T16:00:00"))).toBe("In Progress");
    expect(getEffectiveTaskStatus(tasks[1], new Date("2026-08-14T18:00:00"))).toBe("Completed");
  });
});
