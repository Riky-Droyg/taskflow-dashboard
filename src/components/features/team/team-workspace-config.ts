import type { MemberPermission, ProjectMembership, TeamMember } from "@/types/taskflow";

export const roleOptions = [
  { value: "all", label: "All roles" },
  { value: "design", label: "Design" },
  { value: "development", label: "Development" },
  { value: "management", label: "Management" },
];

export const permissionOptions = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "executor", label: "Executor" },
];

export const permissionLabels: Record<MemberPermission, string> = {
  owner: "Owner",
  admin: "Admin",
  executor: "Executor",
};

export const permissionDescriptions: Record<MemberPermission, string> = {
  owner: "Full access: manages everything, assigns roles and can transfer ownership.",
  admin: "Can add members and tasks, edit tasks and assign executors.",
  executor: "Can view assigned work and update the tasks assigned to them.",
};

export function getMembership(
  memberships: ProjectMembership[],
  projectId: number,
  memberId: number,
) {
  return memberships.find(
    (membership) => membership.projectId === projectId && membership.memberId === memberId,
  );
}

export function avatarsForNewMember(index: number): TeamMember["avatarTone"] {
  const tones: TeamMember["avatarTone"][] = ["primary", "green", "orange", "rose"];
  return tones[index % tones.length];
}
