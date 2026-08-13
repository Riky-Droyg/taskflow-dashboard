import type {
  CalendarTone,
  ProjectPermission,
  TaskPriority,
  TaskStatus,
} from "@/generated/prisma/client";
import type { ServerTask } from "@/types/server-task";
import { taskTimingState } from "./task-domain";

const statusMap: Record<TaskStatus, ServerTask["status"]> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
};
const priorityMap: Record<TaskPriority, ServerTask["priority"]> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};
const toneMap: Record<CalendarTone, ServerTask["calendarTone"]> = {
  PRIMARY: "primary",
  WARNING: "warning",
  SUCCESS: "success",
  ROSE: "rose",
};
const datePart = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : "");
const timePart = (value: Date | null) => (value ? value.toISOString().slice(11, 16) : "");
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

export function toServerTask(
  task: {
    id: string;
    projectId: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    timingMode: "DEADLINE" | "DURATION";
    dueAt: Date | null;
    startsAt: Date | null;
    endsAt: Date | null;
    calendarTone: CalendarTone;
    createdAt: Date;
    updatedAt: Date;
    project: { name: string };
    createdBy: { id: string; name: string; email: string };
    assignees: Array<{ user: { id: string; name: string; email: string; image: string | null } }>;
  },
  now = new Date(),
): ServerTask {
  const timing = taskTimingState(task, now);
  const effectiveStatus = statusMap[timing.effectiveStatus];
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    project: task.project.name,
    status: statusMap[task.status],
    effectiveStatus,
    displayStatus: timing.isOverdue ? "Overdue" : timing.isDueToday ? "Due Today" : effectiveStatus,
    priority: priorityMap[task.priority],
    timeMode: task.timingMode.toLowerCase() as ServerTask["timeMode"],
    dueDate: datePart(task.dueAt),
    dueTime: timePart(task.dueAt),
    startDate: datePart(task.startsAt),
    startTime: timePart(task.startsAt),
    endDate: datePart(task.endsAt),
    endTime: timePart(task.endsAt),
    calendarTone: toneMap[task.calendarTone],
    isOverdue: timing.isOverdue,
    isDueToday: timing.isDueToday,
    isCurrentlyActive: timing.isCurrentlyActive,
    assigneeIds: task.assignees.map(({ user }) => user.id),
    assignees: task.assignees.map(({ user }) => ({ ...user, initials: initials(user.name) })),
    createdBy: task.createdBy,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function canMutateServerTask(
  permission: ProjectPermission,
  assigneeIds: string[],
  userId: string,
) {
  return permission !== "EXECUTOR" || assigneeIds.includes(userId);
}
