import { describe, expect, it } from "vitest";
import { getEffectiveTaskStatus, getTaskDeadlineState } from "./task-utils";

const deadlineTask = {
  status: "To Do" as const,
  timeMode: "deadline" as const,
  dueDate: "2026-08-05",
  dueTime: "18:00",
  startDate: "",
  startTime: "",
  endDate: "",
  endTime: "",
};

const durationTask = {
  status: "To Do" as const,
  timeMode: "duration" as const,
  dueDate: "",
  dueTime: "",
  startDate: "2026-08-14",
  startTime: "15:00",
  endDate: "2026-08-14",
  endTime: "17:00",
};

describe("task timing rules", () => {
  it("marks an unfinished deadline task overdue after its deadline", () => {
    expect(getTaskDeadlineState(deadlineTask, new Date("2026-08-05T19:00:00"))).toBe("Overdue");
  });

  it("moves duration tasks from in progress to completed", () => {
    expect(getEffectiveTaskStatus(durationTask, new Date("2026-08-14T16:00:00"))).toBe(
      "In Progress",
    );
    expect(getEffectiveTaskStatus(durationTask, new Date("2026-08-14T18:00:00"))).toBe("Completed");
  });
});
