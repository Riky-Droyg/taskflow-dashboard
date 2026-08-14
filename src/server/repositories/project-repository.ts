import { ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { createProjectWithOwner } from "@/server/projects/create-project";
import { OptimisticConflictError } from "@/server/concurrency/optimistic-lock";
import { pageSize, toCursorPage } from "@/server/pagination/cursor-page";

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

export function listTeamProjectsForUser(userId: string) {
  return prisma.project.findMany({
    where: { memberships: { some: { userId } } },
    include: {
      memberships: {
        where: { userId },
        include: { user: true },
      },
      tasks: { select: { status: true } },
      _count: { select: { memberships: true } },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });
}

export async function listProjectsPageForUser(
  userId: string,
  includeArchived = false,
  pagination: { cursor?: string | null; limit?: number } = {},
) {
  const limit = pageSize(pagination.limit);
  const rows = await prisma.project.findMany({
    where: {
      memberships: { some: { userId } },
      ...(includeArchived ? {} : { status: ProjectStatus.ACTIVE }),
    },
    include: {
      memberships: { include: { user: true }, orderBy: { createdAt: "asc" } },
      tasks: { select: { status: true } },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    cursor: pagination.cursor ? { id: pagination.cursor } : undefined,
    skip: pagination.cursor ? 1 : 0,
    take: limit + 1,
  });
  return toCursorPage(rows, limit);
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

export async function listActiveProjectIdsForUser(userId: string) {
  return (
    await prisma.project.findMany({
      where: { status: ProjectStatus.ACTIVE, memberships: { some: { userId } } },
      select: { id: true },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    })
  ).map(({ id }) => id);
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

export async function updateProjectForUser(
  projectId: string,
  input: {
    name: string;
    description: string;
    color: string;
    startsAt?: Date | null;
    endsAt?: Date | null;
  },
  expectedUpdatedAt: Date,
) {
  const result = await prisma.project.updateMany({
    where: { id: projectId, updatedAt: expectedUpdatedAt },
    data: input,
  });
  if (result.count !== 1) throw new OptimisticConflictError("project");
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
