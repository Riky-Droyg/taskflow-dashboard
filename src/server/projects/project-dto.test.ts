import { describe, expect, it } from "vitest";
import { ProjectPermission, TaskStatus } from "@/generated/prisma/client";

import { toServerProject } from "./project-dto";

describe("project DTO", () => {
  it("returns current-user permission and derived task progress without sensitive data", () => {
    const result = toServerProject(
      {
        id: "p1",
        name: "Project",
        description: "Description",
        color: "purple",
        startsAt: null,
        endsAt: null,
        status: "ACTIVE",
        updatedAt: new Date("2026-08-13T10:00:00Z"),
        memberships: [
          {
            id: "m1",
            userId: "u1",
            role: "Designer",
            permission: ProjectPermission.ADMIN,
            user: {
              id: "u1",
              name: "Test User",
              email: "test@example.com",
              image: null,
              jobTitle: "Designer",
            },
          },
        ],
        tasks: [{ status: TaskStatus.COMPLETED }, { status: TaskStatus.TODO }],
      },
      "u1",
    );
    expect(result).toMatchObject({ permission: "admin", progress: 50, totalTasks: 2 });
    expect(JSON.stringify(result)).not.toContain("password");
  });
});
