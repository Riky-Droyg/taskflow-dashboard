import type { TaskDisplayStatus } from "@/types/taskflow";
import s from "./TaskStatusBadge.module.css";

export const taskStatusClassNames: Record<TaskDisplayStatus, string> = {
  "To Do": s.todo,
  "In Progress": s.progress,
  Completed: s.completed,
  Blocked: s.blocked,
  "Due Today": s.dueToday,
  Overdue: s.overdue,
};

export const taskStatusTextColors: Record<TaskDisplayStatus, string> = {
  "To Do": "#4f46e5",
  "In Progress": "#b7791f",
  Completed: "#15803d",
  Blocked: "#dc2626",
  "Due Today": "#c2410c",
  Overdue: "#b91c1c",
};

export default function TaskStatusBadge({
  status,
  className = "",
}: {
  status: TaskDisplayStatus;
  className?: string;
}) {
  return (
    <span className={`${s.badge} ${taskStatusClassNames[status]} ${className}`}>{status}</span>
  );
}
