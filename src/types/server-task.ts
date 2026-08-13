import type { CalendarTone, TaskPriority, TaskStatus, TaskTimeMode } from "./taskflow";
import type { ServerProject, ServerProjectMember } from "./server-project";

export interface ServerTaskAssignee {
  id: string;
  name: string;
  email: string;
  image: string | null;
  initials: string;
}

export interface ServerTask {
  id: string;
  projectId: string;
  assigneeIds: string[];
  title: string;
  description: string;
  project: string;
  status: TaskStatus;
  effectiveStatus: TaskStatus;
  displayStatus: TaskStatus | "Due Today" | "Overdue";
  priority: TaskPriority;
  assignees: ServerTaskAssignee[];
  timeMode: TaskTimeMode;
  dueDate: string;
  dueTime: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  calendarTone: CalendarTone;
  isOverdue: boolean;
  isDueToday: boolean;
  isCurrentlyActive: boolean;
  createdBy: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export type ServerTaskDraft = Omit<
  ServerTask,
  | "id"
  | "project"
  | "assignees"
  | "effectiveStatus"
  | "displayStatus"
  | "isOverdue"
  | "isDueToday"
  | "isCurrentlyActive"
  | "createdBy"
  | "createdAt"
  | "updatedAt"
>;

export type ServerTaskProject = Pick<ServerProject, "id" | "name" | "permission" | "members">;
export type ServerTaskMember = ServerProjectMember;
