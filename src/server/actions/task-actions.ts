"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "./action-result";
import { AuthenticationRequiredError, requireActionUser } from "@/server/auth/session";
import { ProjectAuthorizationError } from "@/server/permissions/project-permissions";
import { requireProjectMembership } from "@/server/auth/project-authorization";
import {
  assertCanCreateTask,
  assertCanDeleteTask,
  assertCanEditTask,
  TaskDomainError,
} from "@/server/tasks/task-domain";
import {
  createTask,
  deleteTask,
  getTaskForUser,
  updateTask,
  updateTaskStatus,
} from "@/server/repositories/task-repository";
import { taskInputSchema } from "@/server/validation/task";
import type { ServerTaskDraft } from "@/types/server-task";
import { internalActionError } from "./internal-action-error";

const status = {
  "To Do": "TODO",
  "In Progress": "IN_PROGRESS",
  Completed: "COMPLETED",
  Blocked: "BLOCKED",
} as const;
const priority = { Low: "LOW", Medium: "MEDIUM", High: "HIGH" } as const;
const dateTime = (date: string, time: string) =>
  date && time ? new Date(`${date}T${time}:00`) : null;

function input(draft: ServerTaskDraft) {
  const deadline = draft.timeMode === "deadline";
  return {
    projectId: draft.projectId,
    title: draft.title,
    description: draft.description,
    status: status[draft.status],
    priority: priority[draft.priority],
    timingMode: deadline ? ("DEADLINE" as const) : ("DURATION" as const),
    dueAt: deadline ? dateTime(draft.dueDate, draft.dueTime) : null,
    startsAt: deadline ? null : dateTime(draft.startDate, draft.startTime),
    endsAt: deadline ? null : dateTime(draft.endDate, draft.endTime),
    calendarTone: draft.calendarTone.toUpperCase() as "PRIMARY" | "WARNING" | "SUCCESS" | "ROSE",
    assigneeIds: draft.assigneeIds,
  };
}

function failure(error: unknown): ActionResult<never> {
  if (error instanceof AuthenticationRequiredError)
    return { success: false, error: { code: "UNAUTHENTICATED", message: error.message } };
  if (error instanceof ProjectAuthorizationError || error instanceof TaskDomainError)
    return {
      success: false,
      error: {
        code: error instanceof TaskDomainError ? error.code : "FORBIDDEN",
        message: error.message,
      },
    };
  return internalActionError(
    "task_action_failed",
    error,
    "The task operation could not be completed.",
  );
}

function validate(draft: ServerTaskDraft) {
  const parsed = taskInputSchema.safeParse(input(draft));
  return parsed.success
    ? parsed
    : {
        success: false as const,
        error: {
          code: "VALIDATION_ERROR" as const,
          message: "Check the highlighted task fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
      };
}
function refresh() {
  ["/tasks", "/calendar", "/dashboard", "/projects"].forEach((path) => revalidatePath(path));
}

export async function createTaskAction(
  draft: ServerTaskDraft,
): Promise<ActionResult<{ id: string }>> {
  const parsed = validate(draft);
  if (!parsed.success) return { success: false, error: parsed.error };
  try {
    const actor = await requireActionUser();
    const { membership } = await requireProjectMembership(parsed.data.projectId);
    assertCanCreateTask(membership.permission);
    const task = await createTask(actor.id, {
      ...parsed.data,
      dueAt: parsed.data.dueAt ?? null,
      startsAt: parsed.data.startsAt ?? null,
      endsAt: parsed.data.endsAt ?? null,
    });
    refresh();
    return { success: true, data: { id: task.id } };
  } catch (error) {
    return failure(error);
  }
}

export async function updateTaskAction(
  taskId: string,
  draft: ServerTaskDraft,
): Promise<ActionResult> {
  const parsed = validate(draft);
  if (!parsed.success) return { success: false, error: parsed.error };
  try {
    const actor = await requireActionUser();
    const current = await getTaskForUser(taskId, actor.id);
    if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
    const { membership } = await requireProjectMembership(current.projectId);
    const assigned = current.assignees.some(({ userId }) => userId === actor.id);
    assertCanEditTask(membership.permission, assigned);
    if (
      membership.permission === "EXECUTOR" &&
      (parsed.data.projectId !== current.projectId ||
        parsed.data.assigneeIds.some(
          (id) => !current.assignees.some(({ userId }) => userId === id),
        ) ||
        current.assignees.some(({ userId }) => !parsed.data.assigneeIds.includes(userId)))
    )
      throw new TaskDomainError("FORBIDDEN", "Executors cannot change the project or assignees.");
    await updateTask(
      taskId,
      {
        ...parsed.data,
        dueAt: parsed.data.dueAt ?? null,
        startsAt: parsed.data.startsAt ?? null,
        endsAt: parsed.data.endsAt ?? null,
      },
      membership.permission !== "EXECUTOR",
    );
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function updateTaskStatusAction(
  taskId: string,
  nextStatus: ServerTaskDraft["status"],
): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    const current = await getTaskForUser(taskId, actor.id);
    if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
    const { membership } = await requireProjectMembership(current.projectId);
    assertCanEditTask(
      membership.permission,
      current.assignees.some(({ userId }) => userId === actor.id),
    );
    await updateTaskStatus(taskId, status[nextStatus]);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteTaskAction(taskId: string): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    const current = await getTaskForUser(taskId, actor.id);
    if (!current) throw new TaskDomainError("NOT_FOUND", "Task was not found.");
    const { membership } = await requireProjectMembership(current.projectId);
    assertCanDeleteTask(membership.permission);
    await deleteTask(taskId);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
