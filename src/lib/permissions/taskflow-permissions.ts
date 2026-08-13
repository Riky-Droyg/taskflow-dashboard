import type { MemberPermission, ProjectMembership } from "@/types/taskflow";

export function getProjectMembership(
  memberships: ProjectMembership[],
  projectId: number,
  memberId?: number,
) {
  if (!memberId) return undefined;
  return memberships.find(
    (membership) => membership.projectId === projectId && membership.memberId === memberId,
  );
}

export function getProjectPermission(
  memberships: ProjectMembership[],
  projectId: number,
  memberId?: number,
) {
  return getProjectMembership(memberships, projectId, memberId)?.permission;
}

export const taskflowPermissions = {
  canCreateProject: (isAuthenticated: boolean) => isAuthenticated,
  canViewProject: (permission?: MemberPermission) => Boolean(permission),
  canManageProject: (permission?: MemberPermission) => permission === "owner",
  canArchiveProject: (permission?: MemberPermission) => permission === "owner",
  canDeleteProject: (permission?: MemberPermission) => permission === "owner",
  canManageMembers: (permission?: MemberPermission) =>
    permission === "owner" || permission === "admin",
  canCreateTask: (permission?: MemberPermission) =>
    permission === "owner" || permission === "admin",
  canEditTask: (permission?: MemberPermission, isAssignee = false) =>
    permission === "owner" || permission === "admin" || (permission === "executor" && isAssignee),
  canDeleteTask: (permission?: MemberPermission) =>
    permission === "owner" || permission === "admin",
  canAssignMembers: (permission?: MemberPermission) =>
    permission === "owner" || permission === "admin",
  canTransferOwnership: (permission?: MemberPermission) => permission === "owner",
};

export function resolveProjectPermission(permission?: MemberPermission): MemberPermission {
  return permission ?? "executor";
}
