export const sidebarItems = [
	{
		title: "Dashboard",
		href: "/dashboard",
	},
	{
		title: "Tasks",
		href: "/tasks",
	},
	{
		title: "Projects",
		href: "/projects",
	},
	{
		title: "Calendar",
		href: "/calendar",
	},
	{
		title: "Team",
		href: "/team",
	},
	{
		title: "Reports",
		href: "/reports",
	},
	{
		title: "Settings",
		href: "/settings",
	},
];

export const testDataAccount = {
	name: "Oleksandr Blokha",
	mail: "oleksandr@mail.com",
	url: "тут посилання на картинку",
};

export interface DashboardStat {
	id: number;
	title: string;
	value: number;
	change: number;
	period: string;
	trend: "up" | "down";
	color: string;
}

export const dashboardStats: DashboardStat[] = [
	{
		id: 1,
		title: "Total Tasks",
		value: 24,
		change: 18,
		period: "vs last week",
		trend: "up",
		color: "#EEF2FF",
	},
	{
		id: 2,
		title: "In Progress",
		value: 8,
		change: 12,
		period: "vs last week",
		trend: "up",
		color: "#FEF3C7",
	},
	{
		id: 3,
		title: "Completed",
		value: 12,
		change: 24,
		period: "vs last week",
		trend: "up",
		color: "#DCFCE7",
	},
	{
		id: 4,
		title: "Due Today",
		value: 4,
		change: 8,
		period: "vs last week",
		trend: "down",
		color: "#FEE2E2",
	},
];

export const taskOverviewData = [
	{ date: "May 6", tasks: 4 },
	{ date: "May 7", tasks: 7 },
	{ date: "May 8", tasks: 11 },
	{ date: "May 9", tasks: 7 },
	{ date: "May 10", tasks: 9 },
	{ date: "May 11", tasks: 6 },
	{ date: "May 12", tasks: 14 },
];


export const statusData = [
  {
    name: "To Do",
    value: 8,
    fill: "#E2E8F0",
  },
  {
    name: "In Progress",
    value: 8,
    fill: "#F59E0B",
  },
  {
    name: "Completed",
    value: 6,
    fill: "#22C55E",
  },
  {
    name: "Blocked",
    value: 2,
    fill: "#6366F1",
  },
];



export const recentTasks = [
  {
    id: 1,
    title: "Design landing page for marketing site",
    project: "Marketing Website",
    status: "Due Today",
  },
  {
    id: 2,
    title: "Implement authentication flow",
    project: "TaskFlow Dashboard",
    status: "In Progress",
  },
  {
    id: 3,
    title: "Fix mobile responsive issues",
    project: "TaskFlow App",
    status: "Completed",
  },
  {
    id: 4,
    title: "Create UI kit for the project",
    project: "Design System",
    status: "To Do",
  },
];

export const upcomingSchedule = [
  { id: 1, time: "10:00", title: "Team Standup", duration: "30 min" },
  { id: 2, time: "11:00", title: "UI/UX Review", duration: "1 hr" },
  { id: 3, time: "14:00", title: "Project Meeting", duration: "1 hr" },
  { id: 4, time: "16:00", title: "Client Call", duration: "30 min" },
];
