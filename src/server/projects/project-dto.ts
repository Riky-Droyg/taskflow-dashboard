import type { ProjectPermission, TaskStatus } from "@/generated/prisma/client";
import type { ServerProject, ServerProjectTone } from "@/types/server-project";
import { toServerProjectMember } from "@/server/memberships/member-dto";

const tones = new Set<ServerProjectTone>(["purple", "orange", "green", "blue", "rose", "cyan"]);

function permission(value: ProjectPermission) {
  return value.toLowerCase() as ServerProject["permission"];
}

export function toServerProject(
  project: {
    id: string;
    name: string;
    description: string;
    color: string;
    startsAt: Date | null;
    endsAt: Date | null;
    status: "ACTIVE" | "ARCHIVED";
    updatedAt: Date;
    memberships: Array<{
      id: string;
      userId: string;
      role: string;
      permission: ProjectPermission;
      user: {
        id: string;
        name: string;
        email: string;
        image: string | null;
        jobTitle: string | null;
      };
    }>;
    tasks: Array<{ status: TaskStatus }>;
    _count?: { memberships: number };
  },
  currentUserId: string,
): ServerProject {
  const completedTasks = project.tasks.filter(({ status }) => status === "COMPLETED").length;
  const ownMembership = project.memberships.find(({ userId }) => userId === currentUserId);
  const totalTasks = project.tasks.length;

  return {
    id: project.id,
    name: project.name,
    description: project.description,
    tone: tones.has(project.color as ServerProjectTone)
      ? (project.color as ServerProjectTone)
      : "purple",
    startDate: project.startsAt?.toISOString().slice(0, 10) ?? "",
    endDate: project.endsAt?.toISOString().slice(0, 10) ?? "",
    status: project.status.toLowerCase() as ServerProject["status"],
    permission: ownMembership ? permission(ownMembership.permission) : "executor",
    role: ownMembership?.role ?? "Member",
    progress: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
    completedTasks,
    totalTasks,
    members: project.memberships.map(toServerProjectMember),
    memberCount: project._count?.memberships ?? project.memberships.length,
    updatedAt: project.updatedAt.toISOString(),
  };
}
