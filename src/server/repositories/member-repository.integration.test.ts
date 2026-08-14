import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ProjectPermission } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import {
  listProjectMembersPage,
  listSharedMembersPage,
} from "@/server/repositories/member-repository";
import { createProjectForUser } from "@/server/repositories/project-repository";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl)) throw new Error("Integration tests require a test database.");

const suffix = Date.now().toString();
const users = {
  owner: `member_page_owner_${suffix}`,
  admin: `member_page_admin_${suffix}`,
  executor: `member_page_executor_${suffix}`,
  secondExecutor: `member_page_second_executor_${suffix}`,
  outsider: `member_page_outsider_${suffix}`,
};
let projectId = "";
let outsiderProjectId = "";

beforeAll(async () => {
  await prisma.user.createMany({
    data: [
      { id: users.owner, name: "Zed Owner", email: `owner-${suffix}@example.test` },
      { id: users.admin, name: "Amy Admin", email: `admin-${suffix}@example.test` },
      {
        id: users.executor,
        name: "Ben Executor",
        email: `executor-${suffix}@example.test`,
      },
      {
        id: users.secondExecutor,
        name: "Cal Executor",
        email: `second-executor-${suffix}@example.test`,
      },
      { id: users.outsider, name: "Outsider", email: `outsider-${suffix}@example.test` },
    ],
  });
  projectId = (
    await createProjectForUser(users.owner, {
      name: `Member pagination ${suffix}`,
      color: "purple",
      creatorRole: "Owner",
    })
  ).id;
  outsiderProjectId = (
    await createProjectForUser(users.outsider, {
      name: `Outside member pagination ${suffix}`,
      color: "blue",
      creatorRole: "Owner",
    })
  ).id;
  await prisma.projectMembership.createMany({
    data: [
      {
        projectId,
        userId: users.admin,
        role: "Administrator",
        permission: ProjectPermission.ADMIN,
      },
      {
        projectId,
        userId: users.executor,
        role: "Developer",
        permission: ProjectPermission.EXECUTOR,
      },
      {
        projectId,
        userId: users.secondExecutor,
        role: "Designer",
        permission: ProjectPermission.EXECUTOR,
      },
    ],
  });
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { id: { in: [projectId, outsiderProjectId] } } });
  await prisma.user.deleteMany({ where: { id: { in: Object.values(users) } } });
  await prisma.$disconnect();
});

describe("member repository cursor pagination", () => {
  it("keeps Owner first and returns stable project pages without duplicates", async () => {
    const first = await listProjectMembersPage(projectId, users.executor, { limit: 2 });
    const second = await listProjectMembersPage(projectId, users.executor, {
      cursor: first.nextCursor,
      limit: 2,
    });

    expect(first.total).toBe(4);
    expect(first.items[0]).toMatchObject({
      userId: users.owner,
      permission: ProjectPermission.OWNER,
    });
    expect(first.nextCursor).toBeTruthy();
    expect(second.nextCursor).toBeNull();
    expect(new Set([...first.items, ...second.items].map(({ id }) => id)).size).toBe(4);
  });

  it("applies project scope and server-side search", async () => {
    await expect(listProjectMembersPage(projectId, users.outsider)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    const result = await listProjectMembersPage(projectId, users.owner, {
      search: "designer",
    });
    expect(result.total).toBe(1);
    expect(result.items[0]?.userId).toBe(users.secondExecutor);
  });

  it("paginates shared members and excludes users outside accessible projects", async () => {
    const first = await listSharedMembersPage(users.owner, { limit: 2 });
    const second = await listSharedMembersPage(users.owner, {
      cursor: first.nextCursor,
      limit: 2,
    });
    const members = [...first.items, ...second.items];

    expect(first.total).toBe(4);
    expect(new Set(members.map(({ id }) => id)).size).toBe(4);
    expect(members.map(({ id }) => id)).not.toContain(users.outsider);

    const search = await listSharedMembersPage(users.owner, { search: "Amy Admin" });
    expect(search.items.map(({ id }) => id)).toEqual([users.admin]);
  });
});
