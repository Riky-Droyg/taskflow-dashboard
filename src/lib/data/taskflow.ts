import {
  calendarAgenda,
  calendarDays,
  calendarView,
  dashboardStats,
  projects,
  recentTasks,
  reportDateRange,
  reportInsights,
  reportMetrics,
  settingsPreferences,
  settingsProfile,
  settingsSections,
  statusData,
  taskMetrics,
  taskOverviewData,
  tasks,
  teamMembers,
  teamMetrics,
  testDataAccount,
  upcomingSchedule,
  weeklyReportData,
} from "@/app/main.config";

// These functions form the data boundary for route-level Server Components.
// Replace their internals with fetch/ORM calls when the API is available.
export async function getDashboardPageData() {
  return {
    account: testDataAccount,
    stats: dashboardStats,
    overview: taskOverviewData,
    statuses: statusData,
    recentTasks,
    schedule: upcomingSchedule,
  };
}

export async function getTasksPageData() {
  return { metrics: taskMetrics, tasks };
}

export async function getProjectsPageData() {
  return { projects };
}

export async function getCalendarPageData() {
  return { days: calendarDays, agenda: calendarAgenda, view: calendarView };
}

export async function getTeamPageData() {
  return { metrics: teamMetrics, members: teamMembers };
}

export async function getReportsPageData() {
  return {
    metrics: reportMetrics,
    weeklyData: weeklyReportData,
    insights: reportInsights,
    statuses: statusData,
    dateRange: reportDateRange,
  };
}

export async function getSettingsPageData() {
  return {
    sections: settingsSections,
    preferences: settingsPreferences,
    profile: settingsProfile,
  };
}
