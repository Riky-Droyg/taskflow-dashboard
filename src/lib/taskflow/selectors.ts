import type { ProjectMembership, ProjectRecord, TaskRecord, TeamMember } from "@/types/taskflow";

export function selectTasksForProject(tasks: TaskRecord[], projectId: number) {
  return tasks.filter((task) => task.projectId === projectId);
}

export function selectMembersForProject(
  memberships: ProjectMembership[],
  members: TeamMember[],
  projectId: number,
) {
  const memberIds = memberships
    .filter((membership) => membership.projectId === projectId)
    .map((membership) => membership.memberId);
  return memberIds
    .map((id) => members.find((member) => member.id === id))
    .filter((member): member is TeamMember => Boolean(member));
}

export function selectActiveProjects(projects: ProjectRecord[]) {
  return projects.filter((project) => project.status === "active");
}

export function selectAccessibleProjects(
  projects: ProjectRecord[],
  memberships: ProjectMembership[],
  memberId?: number,
) {
  if (!memberId) return [];
  const projectIds = new Set(
    memberships
      .filter((membership) => membership.memberId === memberId)
      .map((membership) => membership.projectId),
  );
  return projects.filter((project) => projectIds.has(project.id));
}
