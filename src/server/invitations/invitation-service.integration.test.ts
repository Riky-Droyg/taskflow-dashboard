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
  MAX_VISIBLE_PENDING_INVITATIONS,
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

  it("rejects expired invitations without creating membership", async () => {
    const expiredUser = await prisma.user.create({
      data: {
        id: `expired_target_${suffix}`,
        name: "Expired Target",
        email: `expired-${suffix}@example.test`,
      },
    });
    const created = await createProjectInvitation(users.owner.id, projectId, {
      email: expiredUser.email,
      role: "Contributor",
      permission: ProjectPermission.EXECUTOR,
    });
    await prisma.projectInvitation.update({
      where: { tokenHash: hashInvitationToken(created.token) },
      data: { expiresAt: new Date(Date.now() - 1_000) },
    });
    await expect(acceptProjectInvitation(expiredUser, created.token)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    await expect(
      prisma.projectMembership.findUnique({
        where: { projectId_userId: { projectId, userId: expiredUser.id } },
      }),
    ).resolves.toBeNull();
    await prisma.user.delete({ where: { id: expiredUser.id } });
  });

  it("allows only one concurrent acceptance of the same token", async () => {
    const concurrentUser = await prisma.user.create({
      data: {
        id: `concurrent_target_${suffix}`,
        name: "Concurrent Target",
        email: `concurrent-${suffix}@example.test`,
      },
    });
    const created = await createProjectInvitation(users.owner.id, projectId, {
      email: concurrentUser.email,
      role: "Contributor",
      permission: ProjectPermission.EXECUTOR,
    });
    const results = await Promise.allSettled([
      acceptProjectInvitation(concurrentUser, created.token),
      acceptProjectInvitation(concurrentUser, created.token),
    ]);
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(results.filter(({ status }) => status === "rejected")).toHaveLength(1);
    expect(
      await prisma.projectMembership.count({
        where: { projectId, userId: concurrentUser.id },
      }),
    ).toBe(1);
    await prisma.user.delete({ where: { id: concurrentUser.id } });
  });

  it("bounds the pending invitation projection", async () => {
    const batch = `bounded-${suffix}`;
    await prisma.projectInvitation.createMany({
      data: Array.from({ length: MAX_VISIBLE_PENDING_INVITATIONS + 5 }, (_, index) => ({
        projectId,
        email: `${batch}-${index}@example.test`,
        role: "Contributor",
        permission: ProjectPermission.EXECUTOR,
        tokenHash: `${batch}-${index}`,
        invitedByUserId: users.owner.id,
        expiresAt: new Date(Date.now() + 86_400_000),
      })),
    });

    const invitations = await listProjectInvitations(users.owner.id, [projectId]);
    expect(invitations).toHaveLength(MAX_VISIBLE_PENDING_INVITATIONS);
  });
});
