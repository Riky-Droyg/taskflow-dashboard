import { ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { createProjectWithOwner } from "@/server/projects/create-project";

export function listProjectsForUser(userId: string, includeArchived = false) {
  return prisma.project.findMany({
    where: {
      memberships: { some: { userId } },
      ...(includeArchived ? {} : { status: ProjectStatus.ACTIVE }),
    },
    include: {
      memberships: { include: { user: true }, orderBy: { createdAt: "asc" } },
      tasks: { select: { status: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export function getProjectForUser(projectId: string, userId: string) {
  return prisma.project.findFirst({
    where: { id: projectId, memberships: { some: { userId } } },
    include: {
      memberships: { include: { user: true }, orderBy: { createdAt: "asc" } },
      _count: { select: { tasks: true } },
    },
  });
}

export function createProjectForUser(
  userId: string,
  input: {
    name: string;
    description?: string;
    color: string;
    startsAt?: Date | null;
    endsAt?: Date | null;
    creatorRole: string;
  },
) {
  return prisma.$transaction(async (transaction) => {
    return createProjectWithOwner(
      {
        createProject: (data) => transaction.project.create({ data }),
        createMembership: (data) => transaction.projectMembership.create({ data }),
      },
      userId,
      input,
    );
  });
}

export function updateProjectForUser(
  projectId: string,
  input: {
    name: string;
    description: string;
    color: string;
    startsAt?: Date | null;
    endsAt?: Date | null;
  },
) {
  return prisma.project.update({ where: { id: projectId }, data: input });
}

export function setProjectStatus(projectId: string, status: ProjectStatus) {
  return prisma.project.update({ where: { id: projectId }, data: { status } });
}

export async function deleteEmptyProject(projectId: string) {
  const taskCount = await prisma.task.count({ where: { projectId } });
  if (taskCount > 0) throw new ProjectHasTasksError();
  return prisma.project.delete({ where: { id: projectId } });
}

export class ProjectHasTasksError extends Error {
  constructor() {
    super("Archive projects with tasks instead of deleting them.");
    this.name = "ProjectHasTasksError";
  }
}
