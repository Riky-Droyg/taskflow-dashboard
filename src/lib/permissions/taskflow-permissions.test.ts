import { describe, expect, it } from "vitest";
import {
  resolveProjectPermission,
  taskflowPermissions as permissions,
} from "./taskflow-permissions";

describe("project permissions", () => {
  it("grants full management only to owners", () => {
    expect(permissions.canManageProject("owner")).toBe(true);
    expect(permissions.canManageProject("admin")).toBe(false);
    expect(permissions.canTransferOwnership("executor")).toBe(false);
  });

  it("allows admins to manage tasks and members", () => {
    expect(permissions.canCreateTask("admin")).toBe(true);
    expect(permissions.canAssignMembers("admin")).toBe(true);
    expect(permissions.canManageMembers("admin")).toBe(true);
  });

  it("allows executors to edit only assigned tasks", () => {
    expect(permissions.canCreateProject(true)).toBe(true);
    expect(permissions.canEditTask("executor", true)).toBe(true);
    expect(permissions.canEditTask("executor", false)).toBe(false);
    expect(permissions.canDeleteTask("executor")).toBe(false);
  });

  it("uses only project membership and creator ownership for project access", () => {
    expect(resolveProjectPermission("admin")).toBe("admin");
    expect(resolveProjectPermission(undefined)).toBe("executor");
    expect(resolveProjectPermission("executor")).toBe("executor");
  });
});
