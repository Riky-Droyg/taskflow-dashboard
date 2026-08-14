import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ProjectPermission } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { createProjectForUser } from "@/server/repositories/project-repository";
import { hashInvitationToken } from "./invitation-token";
import {
  acceptProjectInvitation,
  cancelProjectInvitation,
  createProjectInvitation,
  listProjectInvitations,
  resendProjectInvitation,
} from "./invitation-service";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl)) throw new Error("Integration tests require a test database.");

const suffix = Date.now().toString();
const users = {
  owner: { id: `invite_owner_${suffix}`, email: `owner-${suffix}@example.test` },
  admin: { id: `invite_admin_${suffix}`, email: `admin-${suffix}@example.test` },
  executor: { id: `invite_executor_${suffix}`, email: `executor-${suffix}@example.test` },
  invitee: { id: `invite_target_${suffix}`, email: `target-${suffix}@example.test` },
};
let projectId = "";

beforeAll(async () => {
  await prisma.user.createMany({
    data: Object.entries(users).map(([name, user]) => ({ id: user.id, email: user.email, name })),
  });
  const project = await createProjectForUser(users.owner.id, {
    name: "Invitation Integration Project",
    color: "purple",
    creatorRole: "Owner",
  });
  projectId = project.id;
  await prisma.projectMembership.createMany({
    data: [
      { projectId, userId: users.admin.id, role: "Admin", permission: ProjectPermission.ADMIN },
      {
        projectId,
        userId: users.executor.id,
        role: "Executor",
        permission: ProjectPermission.EXECUTOR,
      },
    ],
  });
});

afterAll(async () => {
  if (projectId) await prisma.project.delete({ where: { id: projectId } });
  await prisma.user.deleteMany({ where: { id: { in: Object.values(users).map(({ id }) => id) } } });
  await prisma.$disconnect();
});

describe("project invitation lifecycle", () => {
  it("enforces Owner/Admin/Executor invitation permissions", async () => {
    await expect(
      createProjectInvitation(users.executor.id, projectId, {
        email: users.invitee.email,
        role: "Contributor",
        permission: ProjectPermission.EXECUTOR,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      createProjectInvitation(users.admin.id, projectId, {
        email: users.invitee.email,
        role: "Administrator",
        permission: ProjectPermission.ADMIN,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("creates, lists, resends and cancels an invitation without exposing its hash", async () => {
    const created = await createProjectInvitation(users.owner.id, projectId, {
      email: "cancel-target@example.test",
      role: "Contributor",
      permission: ProjectPermission.EXECUTOR,
    });
    const invitation = (await listProjectInvitations(users.owner.id, [projectId])).find(
      ({ email }) => email === "cancel-target@example.test",
    );
    expect(invitation).toBeDefined();
    expect(JSON.stringify(invitation)).not.toContain(created.token);

    const resent = await resendProjectInvitation(users.owner.id, invitation!.id);
    expect(resent.token).not.toBe(created.token);
    expect(
      await prisma.projectInvitation.findUnique({
        where: { tokenHash: hashInvitationToken(created.token) },
      }),
    ).toBeNull();
    await cancelProjectInvitation(users.owner.id, invitation!.id);
    expect(await prisma.projectInvitation.findUnique({ where: { id: invitation!.id } })).toBeNull();
  });

  it("accepts only a valid matching invitation and creates membership once", async () => {
    const created = await createProjectInvitation(users.admin.id, projectId, {
      email: users.invitee.email,
      role: "Contributor",
      permission: ProjectPermission.EXECUTOR,
    });
    await expect(
      acceptProjectInvitation({ id: users.invitee.id, email: "wrong@example.test" }, created.token),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(acceptProjectInvitation(users.invitee, created.token)).resolves.toEqual({
      projectId,
    });
    await expect(acceptProjectInvitation(users.invitee, created.token)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    await expect(
      prisma.projectMembership.findUnique({
        where: { projectId_userId: { projectId, userId: users.invitee.id } },
      }),
    ).resolves.toMatchObject({ permission: ProjectPermission.EXECUTOR });
  });
});
