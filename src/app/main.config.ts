import type {
	CalendarAgendaEvent,
	CalendarDay,
	CalendarViewConfig,
	DashboardStat,
	NavigationItem,
	ProjectRecord,
	RecentTask,
	ReportInsight,
	ScheduleEvent,
	SettingsPreference,
	SettingsProfile,
	SettingsSection,
	TaskOverviewPoint,
	TaskRecord,
	TaskStatusDatum,
	TeamMember,
	UserAccount,
	WeeklyReportDatum,
	WorkspaceMetric,
} from "@/types/taskflow";

export const sidebarItems: NavigationItem[] = [
	{ title: "Dashboard", href: "/dashboard" },
	{ title: "Tasks", href: "/tasks" },
	{ title: "Projects", href: "/projects" },
	{ title: "Calendar", href: "/calendar" },
	{ title: "Team", href: "/team" },
	{ title: "Reports", href: "/reports" },
	{ title: "Settings", href: "/settings" },
];

export const testDataAccount: UserAccount = {
	name: "Oleksandr Blokha",
	mail: "oleksandr@mail.com",
};

export const dashboardStats: DashboardStat[] = [
	{ id: 1, title: "Total Tasks", value: 24, change: 18, period: "vs last week", trend: "up", color: "#EEF2FF" },
	{ id: 2, title: "In Progress", value: 8, change: 12, period: "vs last week", trend: "up", color: "#FEF3C7" },
	{ id: 3, title: "Completed", value: 12, change: 24, period: "vs last week", trend: "up", color: "#DCFCE7" },
	{ id: 4, title: "Due Today", value: 4, change: 8, period: "vs last week", trend: "down", color: "#FEE2E2" },
];

export const taskOverviewData: TaskOverviewPoint[] = [
	{ date: "May 6", tasks: 4 },
	{ date: "May 7", tasks: 7 },
	{ date: "May 8", tasks: 11 },
	{ date: "May 9", tasks: 7 },
	{ date: "May 10", tasks: 9 },
	{ date: "May 11", tasks: 6 },
	{ date: "May 12", tasks: 14 },
];

export const statusData: TaskStatusDatum[] = [
	{ name: "To Do", value: 8, fill: "#E2E8F0" },
	{ name: "In Progress", value: 8, fill: "#F59E0B" },
	{ name: "Completed", value: 6, fill: "#22C55E" },
	{ name: "Blocked", value: 2, fill: "#6366F1" },
];

export const recentTasks: RecentTask[] = [
	{ id: 1, title: "Design landing page for marketing site", project: "Marketing Website", status: "Due Today" },
	{ id: 2, title: "Implement authentication flow", project: "TaskFlow Dashboard", status: "In Progress" },
	{ id: 3, title: "Fix mobile responsive issues", project: "TaskFlow App", status: "Completed" },
	{ id: 4, title: "Create UI kit for the project", project: "Design System", status: "To Do" },
];

export const upcomingSchedule: ScheduleEvent[] = [
	{ id: 1, time: "10:00", title: "Team Standup", duration: "30 min" },
	{ id: 2, time: "11:00", title: "UI/UX Review", duration: "1 hr" },
	{ id: 3, time: "14:00", title: "Project Meeting", duration: "1 hr" },
	{ id: 4, time: "16:00", title: "Client Call", duration: "30 min" },
];

export const taskMetrics: WorkspaceMetric[] = [
	{ value: "24", label: "All Tasks", icon: "24", tone: "primary" },
	{ value: "8", label: "In Progress", icon: "8", tone: "warning" },
	{ value: "12", label: "Completed", icon: "12", tone: "success" },
	{ value: "4", label: "Overdue", icon: "4", tone: "danger" },
];

export const tasks: TaskRecord[] = [
	{ id: 1, title: "Design landing page for marketing site", project: "Marketing Website", status: "Due Today", assignee: "AK", due: "Today" },
	{ id: 2, title: "Implement authentication flow", project: "TaskFlow Dashboard", status: "In Progress", assignee: "OB", due: "May 14" },
	{ id: 3, title: "Fix mobile responsive issues", project: "TaskFlow App", status: "Completed", assignee: "MS", due: "May 12" },
	{ id: 4, title: "Create UI kit for the project", project: "Design System", status: "To Do", assignee: "IL", due: "May 18" },
	{ id: 5, title: "Prepare analytics dashboard", project: "Admin Panel", status: "Blocked", assignee: "ND", due: "May 20" },
];

export const projects: ProjectRecord[] = [
	{ id: 1, name: "TaskFlow Dashboard", description: "Productivity dashboard and task management experience.", progress: 72, tasks: "18 / 24", due: "May 24", initials: ["OB", "AK", "MS"], tone: "purple" },
	{ id: 2, name: "Marketing Website", description: "New landing pages and campaign content for product launch.", progress: 48, tasks: "9 / 18", due: "Jun 02", initials: ["IL", "ND"], tone: "orange" },
	{ id: 3, name: "Mobile Application", description: "Native mobile experience for managing tasks on the go.", progress: 86, tasks: "31 / 36", due: "May 18", initials: ["MS", "AK", "OB"], tone: "green" },
	{ id: 4, name: "Design System", description: "Shared components, tokens and interaction guidelines.", progress: 64, tasks: "14 / 22", due: "Jun 12", initials: ["IL", "OB"], tone: "blue" },
	{ id: 5, name: "Analytics Platform", description: "Reporting tools and team performance insights.", progress: 28, tasks: "6 / 21", due: "Jul 01", initials: ["ND", "MS"], tone: "rose" },
	{ id: 6, name: "Customer Portal", description: "Self-service workspace for customers and partners.", progress: 12, tasks: "3 / 25", due: "Jul 16", initials: ["AK", "IL"], tone: "cyan" },
];

export const calendarDays: CalendarDay[] = [
	{ day: 27, muted: true },
	{ day: 28, muted: true },
	{ day: 29, muted: true },
	{ day: 30, muted: true },
	{ day: 1 },
	{ day: 2 },
	{ day: 3 },
	{ day: 4 },
	{ day: 5 },
	{ day: 6, event: "Planning" },
	{ day: 7 },
	{ day: 8, event: "Review" },
	{ day: 9 },
	{ day: 10 },
	{ day: 11 },
	{ day: 12, today: true, event: "Standup" },
	{ day: 13 },
	{ day: 14, event: "Workshop" },
	{ day: 15 },
	{ day: 16 },
	{ day: 17 },
	{ day: 18 },
	{ day: 19, event: "Launch" },
	{ day: 20 },
	{ day: 21 },
	{ day: 22 },
	{ day: 23 },
	{ day: 24 },
	{ day: 25 },
	{ day: 26 },
	{ day: 27 },
	{ day: 28, event: "Retro" },
	{ day: 29 },
	{ day: 30 },
	{ day: 31 },
];

export const calendarAgenda: CalendarAgendaEvent[] = [
	{ time: "10:00", title: "Team Standup", type: "Team", duration: "30 min", tone: "primary" },
	{ time: "11:00", title: "UI/UX Review", type: "Design", duration: "1 hr", tone: "warning" },
	{ time: "14:00", title: "Project Meeting", type: "Planning", duration: "1 hr", tone: "success" },
	{ time: "16:00", title: "Client Call", type: "Client", duration: "30 min", tone: "rose" },
];

export const calendarView: CalendarViewConfig = {
	monthLabel: "May 2026",
	eventCount: 12,
	selectedDateLabel: "Tuesday, May 12",
};

export const teamMetrics: WorkspaceMetric[] = [
	{ value: "12", label: "Team Members", icon: "TM", tone: "primary" },
	{ value: "8", label: "Online Now", icon: "ON", tone: "success" },
	{ value: "34", label: "Assigned Tasks", icon: "AT", tone: "warning" },
	{ value: "68%", label: "Avg. Workload", icon: "WL", tone: "danger" },
];

export const teamMembers: TeamMember[] = [
	{ initials: "OB", name: "Oleksandr Blokha", email: "oleksandr@mail.com", role: "Product Designer", tasks: 8, workload: 72, status: "Online", avatarTone: "primary" },
	{ initials: "AK", name: "Anna Kovalenko", email: "anna@mail.com", role: "Frontend Developer", tasks: 6, workload: 58, status: "Online", avatarTone: "green" },
	{ initials: "MS", name: "Maksym Shevchenko", email: "maksym@mail.com", role: "Backend Developer", tasks: 5, workload: 46, status: "Away", avatarTone: "orange" },
	{ initials: "IL", name: "Iryna Levchenko", email: "iryna@mail.com", role: "UI/UX Designer", tasks: 4, workload: 38, status: "Offline", avatarTone: "rose" },
	{ initials: "ND", name: "Nazar Danyliuk", email: "nazar@mail.com", role: "Project Manager", tasks: 7, workload: 64, status: "Online", avatarTone: "green" },
];

export const reportMetrics: WorkspaceMetric[] = [
	{ value: "86%", label: "Completion Rate", icon: "↗", tone: "success" },
	{ value: "42", label: "Tasks Completed", icon: "✓", tone: "primary" },
	{ value: "6.4h", label: "Average Cycle Time", icon: "◷", tone: "warning" },
	{ value: "4", label: "Overdue Tasks", icon: "!", tone: "danger" },
];

export const weeklyReportData: WeeklyReportDatum[] = [
	{ day: "Mon", completed: 58, created: 74 },
	{ day: "Tue", completed: 72, created: 64 },
	{ day: "Wed", completed: 46, created: 82 },
	{ day: "Thu", completed: 84, created: 68 },
	{ day: "Fri", completed: 68, created: 92 },
	{ day: "Sat", completed: 42, created: 48 },
	{ day: "Sun", completed: 76, created: 56 },
];

export const reportInsights: ReportInsight[] = [
	{ title: "Task completion increased", detail: "+18% compared with last week", tone: "success" },
	{ title: "Marketing Website is at risk", detail: "3 overdue tasks need attention", tone: "danger" },
	{ title: "Team workload is balanced", detail: "Average utilization is 68%", tone: "primary" },
	{ title: "Design System moved forward", detail: "6 tasks completed this week", tone: "warning" },
];

export const reportDateRange = "May 6 – May 12";

export const settingsSections: SettingsSection[] = [
	{ label: "Profile", icon: "◉", active: true },
	{ label: "Workspace", icon: "◇" },
	{ label: "Notifications", icon: "♢" },
	{ label: "Integrations", icon: "⌘" },
	{ label: "Security", icon: "⌁" },
	{ label: "Billing", icon: "◌" },
];

export const settingsPreferences: SettingsPreference[] = [
	{ title: "Task assignments", description: "Notify me when a task is assigned to me", checked: true },
	{ title: "Due date reminders", description: "Send a reminder one day before a task is due", checked: true },
	{ title: "Project updates", description: "Notify me when project progress changes", checked: false },
	{ title: "Weekly summary", description: "Receive a productivity summary every Monday", checked: true },
];

export const settingsProfile: SettingsProfile = {
	firstName: "Oleksandr",
	lastName: "Blokha",
	email: "oleksandr@mail.com",
	role: "Product Designer",
	timezone: "kyiv",
	bio: "Product designer focused on useful, accessible digital experiences.",
};
