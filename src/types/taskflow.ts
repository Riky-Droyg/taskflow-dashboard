export type Trend = "up" | "down";

export type TaskStatus =
  | "To Do"
  | "In Progress"
  | "Completed"
  | "Blocked"
  | "Due Today";

export type MemberPresence = "Online" | "Away" | "Offline";

export type MetricTone = "primary" | "warning" | "success" | "danger";

export interface NavigationItem {
  title: string;
  href: string;
}

export interface UserAccount {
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
  name: Exclude<TaskStatus, "Due Today">;
  value: number;
  fill: string;
}

export interface RecentTask {
  id: number;
  title: string;
  project: string;
  status: TaskStatus;
}

export interface ScheduleEvent {
  id: number;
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

export interface TaskRecord extends RecentTask {
  assignee: string;
  due: string;
}

export interface ProjectRecord {
  id: number;
  name: string;
  description: string;
  progress: number;
  tasks: string;
  due: string;
  initials: string[];
  tone: "purple" | "orange" | "green" | "blue" | "rose" | "cyan";
}

export interface CalendarDay {
  day: number;
  muted?: boolean;
  today?: boolean;
  event?: string;
}

export interface CalendarAgendaEvent {
  time: string;
  title: string;
  type: string;
  duration: string;
  tone: "primary" | "warning" | "success" | "rose";
}

export interface CalendarViewConfig {
  monthLabel: string;
  eventCount: number;
  selectedDateLabel: string;
}

export interface TeamMember {
  initials: string;
  name: string;
  email: string;
  role: string;
  tasks: number;
  workload: number;
  status: MemberPresence;
  avatarTone: "primary" | "green" | "orange" | "rose";
}

export interface WeeklyReportDatum {
  day: string;
  completed: number;
  created: number;
}

export interface ReportInsight {
  title: string;
  detail: string;
  tone: MetricTone;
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
  bio: string;
}
