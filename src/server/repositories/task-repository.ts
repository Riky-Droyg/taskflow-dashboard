import type { Prisma, TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { TaskDomainError } from "@/server/tasks/task-domain";

export interface TaskQuery {
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  assigneeUserId?: string;
}

const includeTask = {
  assignees: { include: { user: { select: { id: true, name: true, email: true, image: true } } } },
  project: { select: { id: true, name: true, color: true } },
  createdBy: { select: { id: true, name: true, email: true } },
} satisfies Prisma.TaskInclude;

export function listTasksForUser(userId: string, query: TaskQuery = {}) {
  return prisma.task.findMany({
    where: {
      projectId: query.projectId,
      project: { memberships: { some: { userId } } },
      status: query.status,
      priority: query.priority,
      assignees: query.assigneeUserId ? { some: { userId: query.assigneeUserId } } : undefined,
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { description: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: includeTask,
    orderBy: [{ dueAt: "asc" }, { updatedAt: "desc" }],
  });
}

export function listTasksForProject(
  projectId: string,
  userId: string,
  query: Omit<TaskQuery, "projectId"> = {},
) {
  return listTasksForUser(userId, { ...query, projectId });
}

export function getTaskForUser(taskId: string, userId: string) {
  return prisma.task.findFirst({
    where: { id: taskId, project: { memberships: { some: { userId } } } },
    include: includeTask,
  });
}

export function getTaskProjectMembership(taskId: string, userId: string) {
  return prisma.projectMembership.findFirst({
    where: { userId, project: { tasks: { some: { id: taskId } } } },
  });
}

export async function validateTaskAssignees(projectId: string, assigneeIds: string[]) {
  const unique = [...new Set(assigneeIds)];
  const count = await prisma.projectMembership.count({
    where: { projectId, userId: { in: unique } },
  });
  if (count !== unique.length)
    throw new TaskDomainError(
      "CONFLICT",
      "Every assignee must be a member of the selected project.",
    );
  return unique;
}

export type TaskWrite = {
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  timingMode: "DEADLINE" | "DURATION";
  dueAt: Date | null;
  startsAt: Date | null;
  endsAt: Date | null;
  calendarTone: "PRIMARY" | "WARNING" | "SUCCESS" | "ROSE";
  assigneeIds: string[];
};

export async function createTask(createdByUserId: string, input: TaskWrite) {
  const assigneeIds = await validateTaskAssignees(input.projectId, input.assigneeIds);
  const { assigneeIds: _assigneeIds, ...taskInput } = input;
  void _assigneeIds;
  return prisma.task.create({
    data: {
      ...taskInput,
      createdByUserId,
      assignees: { createMany: { data: assigneeIds.map((userId) => ({ userId })) } },
    },
    include: includeTask,
  });
}

export async function updateTask(taskId: string, input: TaskWrite, canChangeAssignees: boolean) {
  const assigneeIds = await validateTaskAssignees(input.projectId, input.assigneeIds);
  return prisma.$transaction(async (transaction) => {
    const task = await transaction.task.update({
      where: { id: taskId },
      data: {
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        timingMode: input.timingMode,
        dueAt: input.dueAt,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        calendarTone: input.calendarTone,
      },
    });
    if (canChangeAssignees) {
      await transaction.taskAssignee.deleteMany({ where: { taskId } });
      await transaction.taskAssignee.createMany({
        data: assigneeIds.map((userId) => ({ taskId, userId })),
        skipDuplicates: true,
      });
    }
    return task;
  });
}

export function updateTaskStatus(taskId: string, status: TaskStatus) {
  return prisma.task.update({ where: { id: taskId }, data: { status } });
}
export function deleteTask(taskId: string) {
  return prisma.task.delete({ where: { id: taskId } });
}
