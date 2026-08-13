import { describe, expect, it } from "vitest";
import { CalendarTone, TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { toServerTask } from "./task-dto";

describe("server task DTO", () => {
  it("returns safe profile fields and timing projections", () => {
    const value = toServerTask(
      {
        id: "t1",
        projectId: "p1",
        title: "Task",
        description: "",
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        timingMode: "DEADLINE",
        dueAt: new Date("2026-08-13T17:00:00Z"),
        startsAt: null,
        endsAt: null,
        calendarTone: CalendarTone.PRIMARY,
        createdAt: new Date("2026-08-12T00:00:00Z"),
        updatedAt: new Date("2026-08-12T00:00:00Z"),
        project: { name: "Project" },
        createdBy: { id: "u1", name: "Owner", email: "owner@example.com" },
        assignees: [
          { user: { id: "u2", name: "Member", email: "member@example.com", image: null } },
        ],
      },
      new Date("2026-08-13T12:00:00Z"),
    );
    expect(value).toMatchObject({
      id: "t1",
      priority: "High",
      isDueToday: true,
      displayStatus: "Due Today",
    });
    expect(JSON.stringify(value)).not.toMatch(/password|session|account/i);
  });
});
