import type { ProjectPermission } from "@/generated/prisma/client";

export const serverProjectPermissions = {
  canViewProject: (permission?: ProjectPermission) => Boolean(permission),
  canManageProject: (permission?: ProjectPermission) => permission === "OWNER",
  canArchiveProject: (permission?: ProjectPermission) => permission === "OWNER",
  canDeleteProject: (permission?: ProjectPermission) => permission === "OWNER",
  canManageMembers: (permission?: ProjectPermission) =>
    permission === "OWNER" || permission === "ADMIN",
  canCreateTask: (permission?: ProjectPermission) =>
    permission === "OWNER" || permission === "ADMIN",
  canEditTask: (permission?: ProjectPermission, isAssignee = false) =>
    permission === "OWNER" || permission === "ADMIN" || (permission === "EXECUTOR" && isAssignee),
  canDeleteTask: (permission?: ProjectPermission) =>
    permission === "OWNER" || permission === "ADMIN",
  canAssignMembers: (permission?: ProjectPermission) =>
    permission === "OWNER" || permission === "ADMIN",
  canTransferOwnership: (permission?: ProjectPermission) => permission === "OWNER",
} as const;

export function assertProjectPermission(allowed: boolean, message = "Forbidden") {
  if (!allowed) throw new ProjectAuthorizationError(message);
}

export class ProjectAuthorizationError extends Error {
  readonly code = "FORBIDDEN";

  constructor(message: string) {
    super(message);
    this.name = "ProjectAuthorizationError";
  }
}
