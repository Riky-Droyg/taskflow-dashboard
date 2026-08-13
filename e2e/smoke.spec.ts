import { expect, test } from "@playwright/test";

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("oleksandr@mail.com");
  await page.getByLabel("Password").fill("TaskflowDemo123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/projects/);
}

test("demo user can open all server-backed workspaces", async ({ page }) => {
  await signIn(page);
  for (const route of ["projects", "team", "tasks", "calendar", "dashboard", "settings"]) {
    await page.goto(`/${route}`);
    await expect(page.locator("main").last()).toBeVisible();
  }
});

test("task can be created, edited and deleted", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "CRUD is covered once; navigation covers mobile rendering.",
  );
  await signIn(page);
  await page.goto("/tasks");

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

  const editedRow = page
    .getByRole("heading", { name: editedTitle })
    .locator("xpath=ancestor::article");
  await editedRow.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete task" }).click();
  await expect(page.getByRole("heading", { name: editedTitle })).toHaveCount(0);
});
