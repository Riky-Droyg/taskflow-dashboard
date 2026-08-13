import type { ProjectPermission, TaskStatus } from "@/generated/prisma/client";

export class TaskDomainError extends Error {
  constructor(
    readonly code: "FORBIDDEN" | "NOT_FOUND" | "CONFLICT",
    message: string,
  ) {
    super(message);
    this.name = "TaskDomainError";
  }
}

export function effectiveTaskStatus(
  task: {
    status: TaskStatus;
    timingMode: "DEADLINE" | "DURATION";
    startsAt: Date | null;
    endsAt: Date | null;
  },
  now = new Date(),
): TaskStatus {
  if (task.status === "COMPLETED" || task.timingMode !== "DURATION") return task.status;
  if (task.endsAt && now >= task.endsAt) return "COMPLETED";
  if (task.startsAt && task.endsAt && now >= task.startsAt && now < task.endsAt)
    return "IN_PROGRESS";
  return task.status;
}

export function taskTimingState(
  task: {
    status: TaskStatus;
    timingMode: "DEADLINE" | "DURATION";
    dueAt: Date | null;
    startsAt: Date | null;
    endsAt: Date | null;
  },
  now = new Date(),
) {
  const effectiveStatus = effectiveTaskStatus(task, now);
  const due = task.timingMode === "DEADLINE" ? task.dueAt : null;
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  const isOverdue = Boolean(due && effectiveStatus !== "COMPLETED" && due < now);
  const isDueToday = Boolean(
    due && effectiveStatus !== "COMPLETED" && due >= startOfToday && due <= endOfToday,
  );
  return {
    effectiveStatus,
    isOverdue,
    isDueToday,
    isCurrentlyActive: task.timingMode === "DURATION" && effectiveStatus === "IN_PROGRESS",
  };
}

export function assertCanCreateTask(permission: ProjectPermission) {
  if (permission === "EXECUTOR")
    throw new TaskDomainError("FORBIDDEN", "Executors cannot create tasks.");
}

export function assertCanEditTask(permission: ProjectPermission, assigned: boolean) {
  if (permission === "EXECUTOR" && !assigned)
    throw new TaskDomainError("FORBIDDEN", "Executors can edit only tasks assigned to them.");
}

export function assertCanDeleteTask(permission: ProjectPermission) {
  if (permission === "EXECUTOR")
    throw new TaskDomainError("FORBIDDEN", "Executors cannot delete tasks.");
}

export function assertCanAssignTask(permission: ProjectPermission) {
  if (permission === "EXECUTOR")
    throw new TaskDomainError("FORBIDDEN", "Executors cannot change task assignees.");
}
