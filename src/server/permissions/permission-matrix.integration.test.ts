import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ProjectPermission, ProjectStatus, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import {
  addExistingUserToProject,
  removeProjectMember,
  transferProjectOwnership,
  updateProjectMembership,
} from "@/server/repositories/member-repository";
import {
  createProjectForUser,
  getProjectForUser,
  listProjectsForUser,
} from "@/server/repositories/project-repository";
import {
  deleteProjectForActor,
  setProjectStatusForActor,
  updateProjectForActor,
} from "@/server/projects/project-service";
import {
  createTaskForActor,
  deleteTaskForActor,
  updateTaskForActor,
  updateTaskStatusForActor,
} from "@/server/tasks/task-service";
import type { TaskWrite } from "@/server/repositories/task-repository";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl)) throw new Error("Integration tests require a test database.");

const suffix = Date.now().toString();
const ids = {
  owner: `matrix_owner_${suffix}`,
  admin: `matrix_admin_${suffix}`,
  executor: `matrix_executor_${suffix}`,
  outsider: `matrix_outsider_${suffix}`,
  candidate: `matrix_candidate_${suffix}`,
};
let projectId = "";
let outsideProjectId = "";
let assignedTaskId = "";
let unassignedTaskId = "";

async function taskVersion(id: string) {
  return (await prisma.task.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } }))
    .updatedAt;
}

async function projectVersion(id: string) {
  return (await prisma.project.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } }))
    .updatedAt;
}

const taskInput = (targetProjectId: string, assigneeIds: string[], title: string): TaskWrite => ({
  projectId: targetProjectId,
  title,
  description: "Permission integration test",
  status: TaskStatus.TODO,
  priority: "MEDIUM",
  timingMode: "DEADLINE",
  dueAt: new Date(Date.now() + 86_400_000),
  startsAt: null,
  endsAt: null,
  calendarTone: "PRIMARY",
  assigneeIds,
});

beforeAll(async () => {
  await prisma.user.createMany({
    data: Object.entries(ids).map(([name, id]) => ({
      id,
      name,
      email: `${name}-${suffix}@example.test`,
    })),
  });
  projectId = (
    await createProjectForUser(ids.owner, {
      name: "Permission Matrix",
      color: "purple",
      creatorRole: "Owner",
    })
  ).id;
  outsideProjectId = (
    await createProjectForUser(ids.outsider, {
      name: "Outside Project",
      color: "blue",
      creatorRole: "Owner",
    })
  ).id;
  await prisma.projectMembership.createMany({
    data: [
      { projectId, userId: ids.admin, role: "Admin", permission: ProjectPermission.ADMIN },
      {
        projectId,
        userId: ids.executor,
        role: "Executor",
        permission: ProjectPermission.EXECUTOR,
      },
    ],
  });
  assignedTaskId = (
    await createTaskForActor(ids.owner, taskInput(projectId, [ids.executor], "Assigned task"))
  ).id;
  unassignedTaskId = (
    await createTaskForActor(ids.admin, taskInput(projectId, [ids.owner], "Unassigned task"))
  ).id;
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { id: { in: [projectId, outsideProjectId] } } });
  await prisma.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
  await prisma.$disconnect();
});

describe("permission integration matrix", () => {
  it("scopes project reads to memberships", async () => {
    expect((await listProjectsForUser(ids.executor)).map(({ id }) => id)).toContain(projectId);
    expect(await getProjectForUser(projectId, ids.outsider)).toBeNull();
  });

  it("allows only Owner to edit and archive a project", async () => {
    await expect(
      updateProjectForActor(
        ids.admin,
        projectId,
        {
          name: "Forbidden rename",
          description: "",
          color: "purple",
        },
        await projectVersion(projectId),
      ),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect((await prisma.project.findUnique({ where: { id: projectId } }))?.name).toBe(
      "Permission Matrix",
    );
    await updateProjectForActor(
      ids.owner,
      projectId,
      {
        name: "Permission Matrix Updated",
        description: "Updated",
        color: "green",
      },
      await projectVersion(projectId),
    );
    await setProjectStatusForActor(ids.owner, projectId, ProjectStatus.ARCHIVED);
    expect(await prisma.project.findUnique({ where: { id: projectId } })).toMatchObject({
      name: "Permission Matrix Updated",
      status: ProjectStatus.ARCHIVED,
    });
    await setProjectStatusForActor(ids.owner, projectId, ProjectStatus.ACTIVE);
  });

  it("enforces member management rules and persists allowed changes", async () => {
    await expect(
      addExistingUserToProject(ids.executor, projectId, {
        userId: ids.candidate,
        role: "Contributor",
        permission: ProjectPermission.EXECUTOR,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      addExistingUserToProject(ids.admin, projectId, {
        userId: ids.candidate,
        role: "Admin",
        permission: ProjectPermission.ADMIN,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const membership = await addExistingUserToProject(ids.admin, projectId, {
      userId: ids.candidate,
      role: "Contributor",
      permission: ProjectPermission.EXECUTOR,
    });
    await updateProjectMembership(ids.owner, projectId, membership.id, {
      role: "Administrator",
      permission: ProjectPermission.ADMIN,
    });
    expect(
      await prisma.projectMembership.findUnique({ where: { id: membership.id } }),
    ).toMatchObject({ role: "Administrator", permission: ProjectPermission.ADMIN });
    await removeProjectMember(ids.owner, projectId, membership.id);
    expect(await prisma.projectMembership.findUnique({ where: { id: membership.id } })).toBeNull();
  });

  it("allows assigned Executor edits/status but blocks create, delete and unassigned edits", async () => {
    await expect(
      createTaskForActor(ids.executor, taskInput(projectId, [ids.executor], "Forbidden create")),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await updateTaskForActor(
      ids.executor,
      assignedTaskId,
      taskInput(projectId, [ids.executor], "Executor edited assigned task"),
      await taskVersion(assignedTaskId),
    );
    await updateTaskStatusForActor(
      ids.executor,
      assignedTaskId,
      TaskStatus.IN_PROGRESS,
      await taskVersion(assignedTaskId),
    );
    expect(await prisma.task.findUnique({ where: { id: assignedTaskId } })).toMatchObject({
      title: "Executor edited assigned task",
      status: TaskStatus.IN_PROGRESS,
    });
    await expect(
      updateTaskForActor(
        ids.executor,
        unassignedTaskId,
        taskInput(projectId, [ids.owner], "Forbidden edit"),
        await taskVersion(unassignedTaskId),
      ),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(deleteTaskForActor(ids.executor, assignedTaskId)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("blocks cross-project assignees and projectId substitution without changing the task", async () => {
    const before = await prisma.task.findUnique({ where: { id: assignedTaskId } });
    await expect(
      updateTaskForActor(
        ids.owner,
        assignedTaskId,
        taskInput(outsideProjectId, [ids.outsider], "Cross-project injection"),
        await taskVersion(assignedTaskId),
      ),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      updateTaskForActor(
        ids.owner,
        assignedTaskId,
        taskInput(projectId, [ids.outsider], "Invalid assignee"),
        await taskVersion(assignedTaskId),
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    expect(await prisma.task.findUnique({ where: { id: assignedTaskId } })).toMatchObject({
      projectId: before?.projectId,
      title: before?.title,
    });
  });

  it("rejects a stale task edit without overwriting the newer version", async () => {
    const staleVersion = await taskVersion(assignedTaskId);
    await updateTaskForActor(
      ids.owner,
      assignedTaskId,
      taskInput(projectId, [ids.executor], "Fresh task version"),
      staleVersion,
    );
    await expect(
      updateTaskForActor(
        ids.owner,
        assignedTaskId,
        taskInput(projectId, [ids.executor], "Stale overwrite"),
        staleVersion,
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    expect(await prisma.task.findUnique({ where: { id: assignedTaskId } })).toMatchObject({
      title: "Fresh task version",
    });
  });

  it("allows Admin task create/delete and Owner-only ownership transfer", async () => {
    const task = await createTaskForActor(
      ids.admin,
      taskInput(projectId, [ids.executor], "Admin task"),
    );
    await deleteTaskForActor(ids.admin, task.id);
    expect(await prisma.task.findUnique({ where: { id: task.id } })).toBeNull();

    const transferProject = await createProjectForUser(ids.owner, {
      name: "Ownership Transfer",
      color: "rose",
      creatorRole: "Owner",
    });
    await prisma.projectMembership.create({
      data: {
        projectId: transferProject.id,
        userId: ids.admin,
        role: "Admin",
        permission: ProjectPermission.ADMIN,
      },
    });
    await expect(
      transferProjectOwnership(ids.admin, transferProject.id, ids.owner),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await transferProjectOwnership(ids.owner, transferProject.id, ids.admin);
    expect(
      await prisma.projectMembership.findMany({
        where: { projectId: transferProject.id },
        select: { userId: true, permission: true },
        orderBy: { userId: "asc" },
      }),
    ).toEqual(
      expect.arrayContaining([
        { userId: ids.owner, permission: ProjectPermission.ADMIN },
        { userId: ids.admin, permission: ProjectPermission.OWNER },
      ]),
    );
    await deleteProjectForActor(ids.admin, transferProject.id);
    expect(await prisma.project.findUnique({ where: { id: transferProject.id } })).toBeNull();
  });

  it("serializes concurrent ownership transfers and preserves exactly one Owner", async () => {
    const concurrentProject = await createProjectForUser(ids.owner, {
      name: "Concurrent Ownership",
      color: "blue",
      creatorRole: "Owner",
    });
    await prisma.projectMembership.createMany({
      data: [
        {
          projectId: concurrentProject.id,
          userId: ids.admin,
          role: "Admin",
          permission: ProjectPermission.ADMIN,
        },
        {
          projectId: concurrentProject.id,
          userId: ids.executor,
          role: "Executor",
          permission: ProjectPermission.EXECUTOR,
        },
      ],
    });

    const results = await Promise.allSettled([
      transferProjectOwnership(ids.owner, concurrentProject.id, ids.admin),
      transferProjectOwnership(ids.owner, concurrentProject.id, ids.executor),
    ]);
    expect(results.some(({ status }) => status === "fulfilled")).toBe(true);
    expect(
      await prisma.projectMembership.count({
        where: { projectId: concurrentProject.id, permission: ProjectPermission.OWNER },
      }),
    ).toBe(1);
    await prisma.project.delete({ where: { id: concurrentProject.id } });
  });
});
