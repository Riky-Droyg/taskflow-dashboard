import type { ProjectPermission, TaskStatus } from "@/generated/prisma/client";
import type { ServerProject, ServerProjectTone } from "@/types/server-project";

const tones = new Set<ServerProjectTone>(["purple", "orange", "green", "blue", "rose", "cyan"]);

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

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
    members: project.memberships.map((membership) => ({
      membershipId: membership.id,
      id: membership.user.id,
      name: membership.user.name,
      email: membership.user.email,
      image: membership.user.image,
      jobTitle: membership.user.jobTitle ?? "",
      role: membership.role,
      permission: permission(membership.permission),
      initials: initials(membership.user.name) || "?",
    })),
    updatedAt: project.updatedAt.toISOString(),
  };
}
