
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
	name: "Rubik_Vinyl",
	mail: "Rubik_Vinyl@gmail.com",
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

export const dashboardStats: DashboardStat[]= [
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
