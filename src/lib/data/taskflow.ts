import {
  projects,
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
} from "@/app/main.config";

// These functions form the data boundary for route-level Server Components.
// Replace their internals with fetch/ORM calls when the API is available.
export async function getDashboardPageData() {
  return {
    account: testDataAccount,
    overview: taskOverviewData,
    statuses: statusData,
    schedule: upcomingSchedule,
    tasks,
    projects,
  };
}

export async function getTasksPageData() {
  return { metrics: taskMetrics, tasks, projects };
}

export async function getProjectsPageData() {
  return { projects, members: teamMembers, tasks };
}

export async function getCalendarPageData() {
  return { tasks, projects };
}

export async function getTeamPageData() {
  return { metrics: teamMetrics, members: teamMembers };
}

export async function getSettingsPageData() {
  return {
    sections: settingsSections,
    preferences: settingsPreferences,
    profile: settingsProfile,
  };
}
