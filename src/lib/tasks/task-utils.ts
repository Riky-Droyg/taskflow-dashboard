import type {
  TaskDeadlineState,
  TaskDisplayStatus,
  TaskStatus,
  WorkspaceMetric,
} from "@/types/taskflow";

export interface TaskScheduleShape {
  status: TaskStatus;
  timeMode: "deadline" | "duration";
  dueDate: string;
  dueTime: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toTimestamp(date: string, time: string) {
  return new Date(`${date}T${time}:00`).getTime();
}

export function getEffectiveTaskStatus(task: TaskScheduleShape, now = new Date()): TaskStatus {
  if (task.status === "Completed" || task.timeMode !== "duration") return task.status;
  const current = now.getTime();
  const start = toTimestamp(task.startDate, task.startTime);
  const end = toTimestamp(task.endDate, task.endTime);
  if (!Number.isNaN(end) && current >= end) return "Completed";
  if (!Number.isNaN(start) && !Number.isNaN(end) && current >= start && current < end)
    return "In Progress";
  return task.status;
}

export function getTaskDeadlineState(task: TaskScheduleShape, now = new Date()): TaskDeadlineState {
  const status = getEffectiveTaskStatus(task, now);
  if (status === "Completed") return "Completed";
  if (task.timeMode === "duration") return "Upcoming";

  const today = toLocalDateKey(now);
  if (task.dueDate < today) return "Overdue";
  if (task.dueDate > today) return "Upcoming";
  const deadline = toTimestamp(task.dueDate, task.dueTime || "23:59");
  return Number.isNaN(deadline) || now.getTime() <= deadline ? "Due Today" : "Overdue";
}

export function getTaskDisplayStatus(task: TaskScheduleShape, now = new Date()): TaskDisplayStatus {
  const deadline = getTaskDeadlineState(task, now);
  return deadline === "Due Today" || deadline === "Overdue"
    ? deadline
    : getEffectiveTaskStatus(task, now);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
    new Date(`${date}T12:00:00`),
  );
}

export function formatTaskSchedule(task: TaskScheduleShape) {
  if (task.timeMode === "duration") {
    const sameDay = task.startDate === task.endDate;
    return sameDay
      ? `${formatDate(task.startDate)}, ${task.startTime}–${task.endTime}`
      : `${formatDate(task.startDate)}, ${task.startTime} – ${formatDate(task.endDate)}, ${task.endTime}`;
  }
  const deadline = getTaskDeadlineState(task);
  if (deadline === "Due Today" || deadline === "Overdue") return `${deadline}, ${task.dueTime}`;
  return `${formatDate(task.dueDate)}, ${task.dueTime}`;
}

export function getTaskSortDateTime(task: TaskScheduleShape) {
  return task.timeMode === "duration"
    ? `${task.startDate}T${task.startTime}`
    : `${task.dueDate}T${task.dueTime}`;
}

export function createTaskMetrics(tasks: TaskScheduleShape[], now = new Date()): WorkspaceMetric[] {
  const overdue = tasks.filter((task) => getTaskDeadlineState(task, now) === "Overdue").length;
  return [
    { value: String(tasks.length), label: "All Tasks", icon: "Σ", tone: "primary" },
    {
      value: String(
        tasks.filter((task) => getEffectiveTaskStatus(task, now) === "In Progress").length,
      ),
      label: "In Progress",
      icon: "▶",
      tone: "warning",
    },
    {
      value: String(
        tasks.filter((task) => getEffectiveTaskStatus(task, now) === "Completed").length,
      ),
      label: "Completed",
      icon: "✓",
      tone: "success",
    },
    { value: String(overdue), label: "Overdue", icon: "!", tone: "danger" },
  ];
}
