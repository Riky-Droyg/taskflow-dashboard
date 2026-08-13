import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export interface TaskQuery {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  assigneeUserId?: string;
}

export function listTasksForProject(projectId: string, userId: string, query: TaskQuery = {}) {
  return prisma.task.findMany({
    where: {
      projectId,
      project: { memberships: { some: { userId } } },
      status: query.status,
      priority: query.priority,
      assignees: query.assigneeUserId ? { some: { userId: query.assigneeUserId } } : undefined,
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" as const } },
              { description: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    include: {
      assignees: { include: { user: true } },
      project: { select: { id: true, name: true, color: true } },
    },
    orderBy: [{ dueAt: "asc" }, { updatedAt: "desc" }],
  });
}

export function getTaskForUser(taskId: string, userId: string) {
  return prisma.task.findFirst({
    where: { id: taskId, project: { memberships: { some: { userId } } } },
    include: {
      project: true,
      createdBy: true,
      assignees: { include: { user: true } },
    },
  });
}
