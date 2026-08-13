export type Trend = "up" | "down";

export type TaskStatus = "To Do" | "In Progress" | "Completed" | "Blocked";
export type TaskDeadlineState = "Upcoming" | "Due Today" | "Overdue" | "Completed";
export type TaskDisplayStatus = TaskStatus | "Due Today" | "Overdue";
export type TaskPriority = "Low" | "Medium" | "High";
export type TaskTimeMode = "deadline" | "duration";
export type CalendarTone = "primary" | "warning" | "success" | "rose";

export type MemberPresence = "Online" | "Away" | "Offline";
export type MemberPermission = "owner" | "admin" | "executor";

export type MetricTone = "primary" | "warning" | "success" | "danger";

export interface NavigationItem {
  title: string;
  href: string;
}

export interface UserAccount {
  id?: number | string;
  name: string;
  mail: string;
  url?: string;
}

export interface DashboardStat {
  id: number;
  title: string;
  value: number;
  change: number;
  period: string;
  trend: Trend;
  color: string;
}

export interface TaskOverviewPoint {
  date: string;
  tasks: number;
}

export interface TaskStatusDatum {
  name: TaskStatus;
  value: number;
  fill: string;
}

export interface RecentTask {
  id: string | number;
  title: string;
  project: string;
  status: TaskDisplayStatus;
}

export interface ScheduleEvent {
  id: string | number;
  time: string;
  title: string;
  duration: string;
}

export interface WorkspaceMetric {
  value: string;
  label: string;
  icon: string;
  tone: MetricTone;
}

export interface TaskRecord {
  id: number;
  projectId: number;
  assigneeIds: number[];
  title: string;
  description: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignees: string[];
  timeMode: TaskTimeMode;
  dueDate: string;
  dueTime: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  calendarTone: CalendarTone;
  createdAt: string;
  updatedAt: string;
}

export type TaskDraft = Omit<TaskRecord, "id" | "createdAt" | "updatedAt">;

export interface ProjectRecord {
  id: number;
  teamId: number;
  createdByMemberId: number;
  name: string;
  description: string;
  progress: number;
  tasks: string;
  startDate: string;
  endDate: string;
  initials: string[];
  tone: "purple" | "orange" | "green" | "blue" | "rose" | "cyan";
  status: "active" | "archived";
}

export type ProjectDraft = Omit<ProjectRecord, "id" | "teamId" | "createdByMemberId">;

export interface TeamRecord {
  id: number;
  projectId: number;
  name: string;
  description: string;
  tone: "purple" | "orange" | "green" | "blue";
}

export type TeamDraft = Omit<TeamRecord, "id" | "projectId"> &
  Partial<Pick<TeamRecord, "projectId">>;

export interface ProjectMembership {
  id: number;
  projectId: number;
  memberId: number;
  role: string;
  permission: MemberPermission;
}

export interface TeamMember {
  id: number;
  initials: string;
  name: string;
  email: string;
  jobTitle: string;
  tasks: number;
  workload: number;
  status: MemberPresence;
  avatarTone: "primary" | "green" | "orange" | "rose";
}

export interface SettingsPreference {
  title: string;
  description: string;
  checked: boolean;
}

export interface SettingsSection {
  label: string;
  icon: string;
  active?: boolean;
}

export interface SettingsProfile {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  timezone: string;
}
