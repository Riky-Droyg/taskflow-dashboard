export const seedUsers = [
  {
    id: "user_oleksandr",
    name: "Oleksandr Blokha",
    email: "oleksandr@mail.com",
    jobTitle: "Product Designer",
  },
  {
    id: "user_anna",
    name: "Anna Kovalenko",
    email: "anna@mail.com",
    jobTitle: "Frontend Developer",
  },
  {
    id: "user_maksym",
    name: "Maksym Shevchenko",
    email: "maksym@mail.com",
    jobTitle: "Backend Developer",
  },
  {
    id: "user_iryna",
    name: "Iryna Levchenko",
    email: "iryna@mail.com",
    jobTitle: "UI/UX Designer",
  },
  {
    id: "user_nazar",
    name: "Nazar Danyliuk",
    email: "nazar@mail.com",
    jobTitle: "Project Manager",
  },
] as const;

export const seedProjects = [
  {
    id: "project_taskflow",
    name: "TaskFlow Dashboard",
    description: "Productivity dashboard and task management experience.",
    color: "purple",
    startsAt: "2026-05-01T00:00:00.000Z",
    endsAt: "2026-05-24T23:59:59.000Z",
    createdByUserId: "user_oleksandr",
  },
  {
    id: "project_marketing",
    name: "Marketing Website",
    description: "New landing pages and campaign content for product launch.",
    color: "orange",
    startsAt: "2026-05-04T00:00:00.000Z",
    endsAt: "2026-06-02T23:59:59.000Z",
    createdByUserId: "user_iryna",
  },
  {
    id: "project_mobile",
    name: "Mobile Application",
    description: "Native mobile experience for managing tasks on the go.",
    color: "green",
    startsAt: "2026-04-15T00:00:00.000Z",
    endsAt: "2026-05-18T23:59:59.000Z",
    createdByUserId: "user_maksym",
  },
  {
    id: "project_design",
    name: "Design System",
    description: "Shared components, tokens and interaction guidelines.",
    color: "blue",
    startsAt: "2026-05-12T00:00:00.000Z",
    endsAt: "2026-06-12T23:59:59.000Z",
    createdByUserId: "user_iryna",
  },
  {
    id: "project_analytics",
    name: "Analytics Platform",
    description: "Reporting tools and team performance insights.",
    color: "rose",
    startsAt: "2026-06-01T00:00:00.000Z",
    endsAt: "2026-07-01T23:59:59.000Z",
    createdByUserId: "user_nazar",
  },
  {
    id: "project_portal",
    name: "Customer Portal",
    description: "Self-service workspace for customers and partners.",
    color: "cyan",
    startsAt: null,
    endsAt: null,
    createdByUserId: "user_anna",
  },
] as const;

export const seedMemberships = [
  ["project_taskflow", "user_oleksandr", "Product Designer", "OWNER"],
  ["project_taskflow", "user_anna", "Frontend Developer", "ADMIN"],
  ["project_taskflow", "user_maksym", "Backend Developer", "EXECUTOR"],
  ["project_taskflow", "user_iryna", "UI/UX Designer", "EXECUTOR"],
  ["project_taskflow", "user_nazar", "Project Manager", "ADMIN"],
  ["project_marketing", "user_iryna", "UI/UX Designer", "OWNER"],
  ["project_marketing", "user_nazar", "Project Manager", "ADMIN"],
  ["project_mobile", "user_maksym", "Backend Developer", "OWNER"],
  ["project_mobile", "user_anna", "Frontend Developer", "ADMIN"],
  ["project_mobile", "user_oleksandr", "Product Designer", "EXECUTOR"],
  ["project_design", "user_iryna", "UI/UX Designer", "OWNER"],
  ["project_design", "user_oleksandr", "Product Designer", "EXECUTOR"],
  ["project_analytics", "user_nazar", "Project Manager", "OWNER"],
  ["project_analytics", "user_maksym", "Backend Developer", "EXECUTOR"],
  ["project_portal", "user_anna", "Frontend Developer", "OWNER"],
  ["project_portal", "user_iryna", "UI/UX Designer", "EXECUTOR"],
] as const;

export const seedTasks = [
  {
    id: "task_landing_page",
    projectId: "project_marketing",
    createdByUserId: "user_iryna",
    title: "Design landing page for marketing site",
    description: "Prepare the final responsive landing page layouts.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    timingMode: "DEADLINE",
    dueAt: "2026-08-05T18:00:00.000Z",
    startsAt: null,
    endsAt: null,
    calendarTone: "PRIMARY",
    assigneeIds: ["user_iryna", "user_nazar"],
  },
  {
    id: "task_auth_flow",
    projectId: "project_taskflow",
    createdByUserId: "user_oleksandr",
    title: "Implement authentication flow",
    description: "Add sign-in, sign-out and protected routes.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    timingMode: "DURATION",
    dueAt: null,
    startsAt: "2026-08-14T15:00:00.000Z",
    endsAt: "2026-08-14T17:00:00.000Z",
    calendarTone: "WARNING",
    assigneeIds: ["user_oleksandr", "user_anna"],
  },
  {
    id: "task_mobile_fixes",
    projectId: "project_mobile",
    createdByUserId: "user_maksym",
    title: "Fix mobile responsive issues",
    description: "Resolve layout issues on screens below 480px.",
    status: "COMPLETED",
    priority: "MEDIUM",
    timingMode: "DEADLINE",
    dueAt: "2026-08-02T16:00:00.000Z",
    startsAt: null,
    endsAt: null,
    calendarTone: "SUCCESS",
    assigneeIds: ["user_maksym"],
  },
  {
    id: "task_ui_kit",
    projectId: "project_design",
    createdByUserId: "user_iryna",
    title: "Create UI kit for the project",
    description: "Document colors, typography and shared components.",
    status: "TODO",
    priority: "MEDIUM",
    timingMode: "DEADLINE",
    dueAt: "2026-08-18T12:00:00.000Z",
    startsAt: null,
    endsAt: null,
    calendarTone: "ROSE",
    assigneeIds: ["user_iryna", "user_oleksandr"],
  },
  {
    id: "task_analytics",
    projectId: "project_analytics",
    createdByUserId: "user_nazar",
    title: "Prepare analytics dashboard",
    description: "Create charts for the weekly performance report.",
    status: "BLOCKED",
    priority: "LOW",
    timingMode: "DEADLINE",
    dueAt: "2026-08-03T15:30:00.000Z",
    startsAt: null,
    endsAt: null,
    calendarTone: "WARNING",
    assigneeIds: ["user_nazar", "user_maksym"],
  },
] as const;

export function getSeedInvariantErrors() {
  const errors: string[] = [];
  const userIds = new Set(seedUsers.map((user) => user.id));
  const projectIds = new Set(seedProjects.map((project) => project.id));
  const membershipKeys = new Set(
    seedMemberships.map(([projectId, userId]) => `${projectId}:${userId}`),
  );

  for (const project of seedProjects) {
    const owners = seedMemberships.filter(
      ([projectId, , , permission]) => projectId === project.id && permission === "OWNER",
    );
    if (owners.length !== 1) errors.push(`${project.id} must have exactly one owner`);
    if (owners[0]?.[1] !== project.createdByUserId) {
      errors.push(`${project.id} creator must be its owner`);
    }
  }

  for (const [projectId, userId] of seedMemberships) {
    if (!projectIds.has(projectId)) errors.push(`Unknown project ${projectId}`);
    if (!userIds.has(userId)) errors.push(`Unknown user ${userId}`);
  }

  for (const task of seedTasks) {
    if (!projectIds.has(task.projectId)) errors.push(`Unknown task project ${task.projectId}`);
    if (!membershipKeys.has(`${task.projectId}:${task.createdByUserId}`)) {
      errors.push(`${task.id} creator is not a project member`);
    }
    for (const userId of task.assigneeIds) {
      if (!membershipKeys.has(`${task.projectId}:${userId}`)) {
        errors.push(`${task.id} assignee ${userId} is not a project member`);
      }
    }
  }

  return errors;
}
