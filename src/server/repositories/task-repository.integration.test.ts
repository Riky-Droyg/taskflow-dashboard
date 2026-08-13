import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db/prisma";
import { createProjectForUser } from "./project-repository";
import { createTask, listTasksForUser } from "./task-repository";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl))
  throw new Error("Integration tests require a DATABASE_URL_TEST containing 'test'.");
const suffix = `${Date.now()}`;
const userId = `integration_user_${suffix}`;
let projectId = "";
beforeAll(async () => {
  await prisma.plan.upsert({
    where: { code: "FREE" },
    create: { id: "plan_free", code: "FREE", name: "Free", priceMonthly: 0 },
    update: {},
  });
  await prisma.user.create({
    data: { id: userId, name: "Integration User", email: `integration-${suffix}@example.test` },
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
  await prisma.user.deleteMany({ where: { id: userId } });
  await prisma.$disconnect();
});
describe("task repository", () => {
  it("creates and returns only membership-scoped tasks", async () => {
    await createTask(userId, {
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
    expect((await listTasksForUser(userId)).some(({ title }) => title === "Integration Task")).toBe(
      true,
    );
    expect(await listTasksForUser("missing-user")).toHaveLength(0);
  });
});
