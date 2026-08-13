import { ProjectPermission, ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export function listProjectsForUser(userId: string, includeArchived = false) {
  return prisma.project.findMany({
    where: {
      memberships: { some: { userId } },
      ...(includeArchived ? {} : { status: ProjectStatus.ACTIVE }),
    },
    include: {
      memberships: { where: { userId }, select: { permission: true, role: true } },
      _count: { select: { memberships: true, tasks: true } },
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
    const project = await transaction.project.create({
      data: {
        name: input.name,
        description: input.description,
        color: input.color,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        createdByUserId: userId,
      },
    });

    await transaction.projectMembership.create({
      data: {
        projectId: project.id,
        userId,
        role: input.creatorRole,
        permission: ProjectPermission.OWNER,
      },
    });

    return project;
  });
}
