import { prisma } from "@/server/db/prisma";
import {
  createTask,
  deleteTask,
  getTaskForUser,
  updateTask,
  updateTaskStatus,
  type TaskWrite,
} from "@/server/repositories/task-repository";
import {
  assertCanCreateTask,
  assertCanDeleteTask,
  assertCanEditTask,
  TaskDomainError,
} from "./task-domain";
import type { TaskStatus } from "@/generated/prisma/client";

async function membership(actorUserId: string, projectId: string) {
  const value = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId, userId: actorUserId } },
  });
  if (!value) throw new TaskDomainError("FORBIDDEN", "You do not have access to this project.");
  return value;
}

export async function createTaskForActor(actorUserId: string, input: TaskWrite) {
  const actor = await membership(actorUserId, input.projectId);
  assertCanCreateTask(actor.permission);
  return createTask(actorUserId, input);
}

export async function updateTaskForActor(
  actorUserId: string,
  taskId: string,
  input: TaskWrite,
  expectedUpdatedAt: Date,
) {
  const current = await getTaskForUser(taskId, actorUserId);
  if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
  const currentMembership = await membership(actorUserId, current.projectId);
  const assigned = current.assignees.some(({ userId }) => userId === actorUserId);
  assertCanEditTask(currentMembership.permission, assigned);

  if (input.projectId !== current.projectId) {
    const targetMembership = await membership(actorUserId, input.projectId);
    assertCanCreateTask(targetMembership.permission);
  }
  if (
    currentMembership.permission === "EXECUTOR" &&
    (input.projectId !== current.projectId ||
      input.assigneeIds.some((id) => !current.assignees.some(({ userId }) => userId === id)) ||
      current.assignees.some(({ userId }) => !input.assigneeIds.includes(userId)))
  )
    throw new TaskDomainError("FORBIDDEN", "Executors cannot change the project or assignees.");

  return updateTask(taskId, input, currentMembership.permission !== "EXECUTOR", expectedUpdatedAt);
}

export async function updateTaskStatusForActor(
  actorUserId: string,
  taskId: string,
  status: TaskStatus,
  expectedUpdatedAt: Date,
) {
  const current = await getTaskForUser(taskId, actorUserId);
  if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
  const actor = await membership(actorUserId, current.projectId);
  assertCanEditTask(
    actor.permission,
    current.assignees.some(({ userId }) => userId === actorUserId),
  );
  return updateTaskStatus(taskId, status, expectedUpdatedAt);
}

export async function deleteTaskForActor(actorUserId: string, taskId: string) {
  const current = await getTaskForUser(taskId, actorUserId);
  if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
  const actor = await membership(actorUserId, current.projectId);
  assertCanDeleteTask(actor.permission);
  return deleteTask(taskId);
}
