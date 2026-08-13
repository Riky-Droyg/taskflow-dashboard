import { describe, expect, it, vi } from "vitest";
import { ProjectPermission } from "@/generated/prisma/client";

import { createProjectWithOwner } from "./create-project";

describe("createProjectWithOwner", () => {
  it("creates the project and owner membership through one transaction-scoped store", async () => {
    const createProject = vi.fn(async () => ({ id: "project_new", name: "New project" }));
    const createMembership = vi.fn(async () => ({}));
    const result = await createProjectWithOwner({ createProject, createMembership }, "user_1", {
      name: "New project",
      color: "purple",
      creatorRole: "Designer",
    });

    expect(result.id).toBe("project_new");
    expect(createMembership).toHaveBeenCalledWith({
      projectId: "project_new",
      userId: "user_1",
      role: "Designer",
      permission: ProjectPermission.OWNER,
    });
  });

  it("does not report success when owner membership creation fails", async () => {
    await expect(
      createProjectWithOwner(
        {
          createProject: async () => ({ id: "project_new" }),
          createMembership: async () => {
            throw new Error("membership failed");
          },
        },
        "user_1",
        { name: "New project", color: "purple", creatorRole: "Owner" },
      ),
    ).rejects.toThrow("membership failed");
  });
});
