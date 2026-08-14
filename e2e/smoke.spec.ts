import { expect, test } from "@playwright/test";

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("oleksandr@mail.com");
  await page.getByLabel("Password").fill("TaskflowDemo123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/projects/);
}

async function settle(page: import("@playwright/test").Page) {
  await page.waitForLoadState("networkidle");
}

test("demo user can open all server-backed workspaces", async ({ page }) => {
  await signIn(page);
  for (const route of ["projects", "team", "tasks", "calendar", "dashboard", "settings"]) {
    await page.goto(`/${route}`, { waitUntil: "networkidle" });
    await expect(page.locator("main").last()).toBeVisible();
    expect(
      await page.locator("html").evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true);
  }
});

test("password recovery keeps account existence private", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("oleksandr@mail.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "If an account exists for this email, a reset link has been sent.",
  );
  await page.goto("/reset-password?error=INVALID_TOKEN");
  await expect(page.locator("p[role='alert']")).toHaveText(
    "This reset link is invalid or expired.",
  );
});

test("task can be created, edited, have its status changed and be deleted", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "firefox", "CRUD is covered in Chromium and mobile.");
  test.setTimeout(60_000);
  await signIn(page);
  await page.goto("/tasks?project=All");

  const originalTitle = `Playwright task ${Date.now()}`;
  const editedTitle = `${originalTitle} edited`;
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

  await page.getByRole("button", { name: "Create Task" }).click();
  const createDialog = page.getByRole("dialog", { name: "Create task" });
  await createDialog.getByLabel("Title *").fill(originalTitle);
  await createDialog.getByRole("button", { name: "Task project" }).click();
  await createDialog.getByRole("option", { name: "TaskFlow Dashboard" }).click();
  await createDialog.getByLabel("Due time *").fill("12:00");
  await createDialog.getByLabel("Due date *").fill(tomorrow);
  await createDialog.getByRole("combobox", { name: "Required task assignees" }).click();
  await createDialog.getByRole("option", { name: /Oleksandr Blokha/ }).click();
  await expect(
    createDialog.getByRole("combobox", { name: "Required task assignees" }),
  ).not.toHaveText("Select members");
  await createDialog.getByRole("button", { name: "Create task", exact: true }).click();
  await expect(page.getByRole("heading", { name: originalTitle })).toBeVisible();

  const createdRow = page
    .getByRole("heading", { name: originalTitle })
    .locator("xpath=ancestor::article");
  await createdRow.getByRole("button", { name: "Edit" }).click();
  const editDialog = page.getByRole("dialog", { name: "Edit task" });
  await editDialog.getByLabel("Title *").fill(editedTitle);
  await editDialog.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: editedTitle })).toBeVisible();

  let editedRow = page
    .getByRole("heading", { name: editedTitle })
    .locator("xpath=ancestor::article");
  await editedRow.getByRole("button", { name: `Change status for ${editedTitle}` }).click();
  await page.getByRole("option", { name: "In Progress" }).click();
  editedRow = page.getByRole("heading", { name: editedTitle }).locator("xpath=ancestor::article");
  await expect(
    editedRow.getByRole("button", { name: `Change status for ${editedTitle}` }),
  ).toHaveText("In Progress");
  await editedRow.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete task" }).click();
  await expect(page.getByRole("heading", { name: editedTitle })).toHaveCount(0);
  await settle(page);
});

test("project context links tasks, team and header menus", async ({ page }) => {
  await signIn(page);

  const projectCard = page
    .getByRole("heading", { name: "TaskFlow Dashboard" })
    .locator("xpath=ancestor::article");
  await projectCard.focus();
  await projectCard.click();
  const projectDialog = page.getByRole("dialog", { name: "TaskFlow Dashboard" });
  await expect(projectDialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(projectDialog).toHaveCount(0);
  await expect(projectCard).toBeFocused();
  await projectCard.click();
  await page.getByRole("button", { name: "View project tasks" }).click();
  await expect(page).toHaveURL(/\/tasks\?project=.+/);
  await expect(page.getByRole("button", { name: "Filter by project" })).toHaveText(
    "TaskFlow Dashboard",
  );

  await page.goto("/tasks");
  await expect(page.getByRole("button", { name: "Filter by project" })).toHaveText(
    "TaskFlow Dashboard",
  );

  await page.goto("/projects");
  await page
    .getByRole("heading", { name: "TaskFlow Dashboard" })
    .locator("xpath=ancestor::article")
    .click();
  await page.getByRole("button", { name: "View project team" }).click();
  await expect(page).toHaveURL(/\/team\?project=.+/);
  await expect(page.getByRole("heading", { name: "TaskFlow Dashboard", level: 2 })).toBeVisible();

  await page.getByRole("button", { name: "Open account menu" }).click();
  await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible();
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await expect(page.getByRole("menuitem", { name: "Sign out" })).toHaveCount(0);

  await page.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByText("No new notifications.")).toBeVisible();
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await expect(page.getByText("No new notifications.")).toHaveCount(0);
  await settle(page);
});

test("owner can manage a project, invitation and project member", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "The complete lifecycle runs once in Chromium.");
  test.setTimeout(90_000);
  await signIn(page);

  const suffix = Date.now();
  const projectName = `E2E project ${suffix}`;
  const invitationEmail = `e2e-invite-${suffix}@example.test`;

  await page.getByRole("button", { name: "New Project" }).click();
  const createProject = page.getByRole("dialog", { name: "Create project" });
  await createProject.getByLabel("Project name *").fill(projectName);
  await createProject
    .getByLabel("Description *")
    .fill("Temporary project for the complete owner lifecycle test.");
  await createProject.getByRole("button", { name: "Create project", exact: true }).click();
  await expect(page.getByRole("heading", { name: projectName })).toBeVisible();

  await page.getByRole("heading", { name: projectName }).click();
  await page.getByRole("button", { name: "View project team" }).click();
  await expect(page).toHaveURL(/\/team\?project=.+/);
  await expect(page.getByRole("button", { name: "Add Member" })).toBeVisible();

  await page.getByRole("button", { name: "Add Member" }).click();
  let memberDialog = page.getByRole("dialog", { name: "Add project member" });
  await memberDialog.getByLabel("Search by name or email *").fill(invitationEmail);
  await memberDialog.getByLabel("Project role *").fill("Reviewer");
  await memberDialog.getByRole("button", { name: "Invite email" }).click();
  await expect(memberDialog.getByText("Development invitation:")).toBeVisible();
  await memberDialog.getByRole("button", { name: "Close" }).click();
  await page.reload({ waitUntil: "networkidle" });
  const invitationRow = page.getByText(invitationEmail).locator("xpath=ancestor::article");
  await expect(invitationRow).toBeVisible();
  await invitationRow.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText(invitationEmail)).toHaveCount(0);

  await page.getByRole("button", { name: "Add Member" }).click();
  memberDialog = page.getByRole("dialog", { name: "Add project member" });
  await memberDialog.getByLabel("Search by name or email *").fill("anna@mail.com");
  await memberDialog.getByRole("button", { name: "Search" }).click();
  await memberDialog.getByRole("button", { name: /Anna Kovalenko/ }).click();
  await memberDialog.getByRole("button", { name: "Save" }).click();
  const annaRow = page
    .getByRole("heading", { name: "Anna Kovalenko" })
    .locator("xpath=ancestor::article");
  await expect(annaRow).toBeVisible();
  await annaRow.getByRole("button", { name: "Edit" }).click();
  const editMember = page.getByRole("dialog", { name: "Edit project member" });
  await editMember.getByLabel("Project role *").fill("Lead developer");
  await editMember.getByRole("button", { name: "Save" }).click();
  await expect(annaRow.getByText("Lead developer")).toBeVisible();
  await annaRow.getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: "Remove member" }).click();
  await expect(page.getByRole("heading", { name: "Anna Kovalenko" })).toHaveCount(0);

  await page.goto("/projects", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: `Edit ${projectName}`, exact: true }).click();
  await page
    .getByRole("dialog", { name: "Edit project" })
    .getByRole("button", { name: "Archive" })
    .click();
  await page.getByRole("button", { name: "Archive project" }).click();
  await page.getByRole("tab", { name: "Archived" }).click();
  const archivedCard = page
    .getByRole("heading", { name: projectName })
    .locator("xpath=ancestor::article");
  await archivedCard.getByRole("button", { name: "Restore" }).click();
  await page.getByRole("button", { name: "Restore project" }).click();
  await page.getByRole("tab", { name: "All Projects" }).click();
  await page.getByRole("button", { name: `Edit ${projectName}`, exact: true }).click();
  await page
    .getByRole("dialog", { name: "Edit project" })
    .getByRole("button", { name: "Delete" })
    .click();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByRole("heading", { name: projectName })).toHaveCount(0);
  await settle(page);
});
