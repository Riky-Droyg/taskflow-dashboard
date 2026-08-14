import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db/prisma";
import { createProjectForUser, getProjectForUser } from "./project-repository";
import {
  createTask,
  getTaskForUser,
  listTasksPageForUser,
  listTasksForUser,
  validateTaskAssignees,
} from "./task-repository";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl))
  throw new Error("Integration tests require a DATABASE_URL_TEST containing 'test'.");
const suffix = `${Date.now()}`;
const userId = `integration_user_${suffix}`;
const outsiderId = `integration_outsider_${suffix}`;
let projectId = "";
let taskId = "";
beforeAll(async () => {
  await prisma.plan.upsert({
    where: { code: "FREE" },
    create: { id: "plan_free", code: "FREE", name: "Free", priceMonthly: 0 },
    update: {},
  });
  await prisma.user.create({
    data: { id: userId, name: "Integration User", email: `integration-${suffix}@example.test` },
  });
  await prisma.user.create({
    data: { id: outsiderId, name: "Outside User", email: `outside-${suffix}@example.test` },
  });
  const project = await createProjectForUser(userId, {
    name: "Integration Project",
    color: "purple",
    creatorRole: "Owner",
  });
  projectId = project.id;
});
afterAll(async () => {
  if (projectId) await prisma.project.delete({ where: { id: projectId } });
  await prisma.user.deleteMany({ where: { id: { in: [userId, outsiderId] } } });
  await prisma.$disconnect();
});
describe("task repository", () => {
  it("creates and returns only membership-scoped tasks", async () => {
    const task = await createTask(userId, {
      projectId,
      title: "Integration Task",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      timingMode: "DEADLINE",
      dueAt: new Date(Date.now() + 60_000),
      startsAt: null,
      endsAt: null,
      calendarTone: "PRIMARY",
      assigneeIds: [userId],
    });
    taskId = task.id;
    expect((await listTasksForUser(userId)).some(({ title }) => title === "Integration Task")).toBe(
      true,
    );
    expect(await listTasksForUser("missing-user")).toHaveLength(0);
  });

  it("does not expose another tenant project or task", async () => {
    expect(await getProjectForUser(projectId, outsiderId)).toBeNull();
    expect(await getTaskForUser(taskId, outsiderId)).toBeNull();
    expect(await listTasksForUser(outsiderId, { projectId })).toHaveLength(0);
  });

  it("rejects an assignee who is not a member of the project", async () => {
    await expect(validateTaskAssignees(projectId, [outsiderId])).rejects.toMatchObject({
      code: "CONFLICT",
    });
  });

  it("paginates with stable, non-overlapping cursors", async () => {
    for (const title of ["Pagination A", "Pagination B", "Pagination C"])
      await createTask(userId, {
        projectId,
        title,
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        timingMode: "DEADLINE",
        dueAt: new Date(Date.now() + 60_000),
        startsAt: null,
        endsAt: null,
        calendarTone: "PRIMARY",
        assigneeIds: [userId],
      });
    const first = await listTasksPageForUser(userId, {}, { limit: 2 });
    const second = await listTasksPageForUser(userId, {}, { limit: 2, cursor: first.nextCursor });
    expect(first.items).toHaveLength(2);
    expect(first.nextCursor).toBeTruthy();
    expect(second.items).toHaveLength(2);
    expect(second.items.map(({ id }) => id)).not.toEqual(
      expect.arrayContaining(first.items.map(({ id }) => id)),
    );
  });
});
