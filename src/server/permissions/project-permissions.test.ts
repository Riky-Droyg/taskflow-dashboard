import { describe, expect, it } from "vitest";

import { ProjectPermission } from "@/generated/prisma/client";

import {
  assertProjectPermission,
  ProjectAuthorizationError,
  serverProjectPermissions as permissions,
} from "./project-permissions";

describe("server project permissions", () => {
  it("allows only an owner to manage a project and transfer ownership", () => {
    expect(permissions.canManageProject(ProjectPermission.OWNER)).toBe(true);
    expect(permissions.canManageProject(ProjectPermission.ADMIN)).toBe(false);
    expect(permissions.canTransferOwnership(ProjectPermission.EXECUTOR)).toBe(false);
  });

  it("allows owners and admins to manage tasks and members", () => {
    expect(permissions.canCreateTask(ProjectPermission.ADMIN)).toBe(true);
    expect(permissions.canAssignMembers(ProjectPermission.ADMIN)).toBe(true);
    expect(permissions.canDeleteTask(ProjectPermission.OWNER)).toBe(true);
  });

  it("lets an executor edit only an assigned task", () => {
    expect(permissions.canEditTask(ProjectPermission.EXECUTOR, true)).toBe(true);
    expect(permissions.canEditTask(ProjectPermission.EXECUTOR, false)).toBe(false);
    expect(permissions.canDeleteTask(ProjectPermission.EXECUTOR)).toBe(false);
  });

  it("raises a structured authorization error", () => {
    expect(() => assertProjectPermission(false)).toThrow(ProjectAuthorizationError);
  });
});
