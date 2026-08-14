import { randomBytes } from "node:crypto";
import { ProjectPermission } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { MembershipDomainError, assertCanAddMember } from "@/server/memberships/membership-service";
import { hashInvitationToken, normalizeInvitationEmail } from "./invitation-token";

export const MAX_VISIBLE_PENDING_INVITATIONS = 100;

export async function createProjectInvitation(
  actorUserId: string,
  projectId: string,
  input: { email: string; role: string; permission: ProjectPermission },
) {
  const actor = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId, userId: actorUserId } },
    include: { project: { select: { name: true } } },
  });
  if (!actor)
    throw new MembershipDomainError("FORBIDDEN", "You do not have access to this project.");
  assertCanAddMember(actor, input.permission);
  const email = normalizeInvitationEmail(input.email);
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { memberships: { where: { projectId }, select: { id: true } } },
  });
  if (existingUser?.memberships.length)
    throw new MembershipDomainError("CONFLICT", "This user is already a project member.");
  const pending = await prisma.projectInvitation.findFirst({
    where: { projectId, email, acceptedAt: null, expiresAt: { gt: new Date() } },
  });
  if (pending)
    throw new MembershipDomainError(
      "CONFLICT",
      "A valid invitation is already pending for this email.",
    );
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.projectInvitation.create({
    data: {
      projectId,
      email,
      role: input.role,
      permission: input.permission,
      tokenHash: hashInvitationToken(token),
      invitedByUserId: actorUserId,
      expiresAt,
    },
  });
  return { token, expiresAt, projectName: actor.project.name, email };
}

export async function listProjectInvitations(actorUserId: string, projectIds: string[]) {
  return prisma.projectInvitation.findMany({
    where: {
      projectId: { in: projectIds },
      project: { memberships: { some: { userId: actorUserId } } },
      acceptedAt: null,
    },
    select: {
      id: true,
      projectId: true,
      email: true,
      role: true,
      permission: true,
      expiresAt: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_VISIBLE_PENDING_INVITATIONS,
  });
}

export async function resendProjectInvitation(actorUserId: string, invitationId: string) {
  const invitation = await prisma.projectInvitation.findFirst({
    where: { id: invitationId, acceptedAt: null },
    include: {
      project: { select: { name: true } },
      invitedBy: { select: { id: true } },
    },
  });
  if (!invitation) throw new MembershipDomainError("NOT_FOUND", "Invitation was not found.");
  const actor = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId: invitation.projectId, userId: actorUserId } },
  });
  if (!actor)
    throw new MembershipDomainError("FORBIDDEN", "You do not have access to this project.");
  assertCanAddMember(actor, invitation.permission);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.projectInvitation.update({
    where: { id: invitation.id },
    data: { tokenHash: hashInvitationToken(token), expiresAt, invitedByUserId: actorUserId },
  });
  return { token, expiresAt, email: invitation.email, projectName: invitation.project.name };
}

export async function cancelProjectInvitation(actorUserId: string, invitationId: string) {
  const invitation = await prisma.projectInvitation.findFirst({
    where: { id: invitationId, acceptedAt: null },
  });
  if (!invitation) throw new MembershipDomainError("NOT_FOUND", "Invitation was not found.");
  const actor = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId: invitation.projectId, userId: actorUserId } },
  });
  if (!actor)
    throw new MembershipDomainError("FORBIDDEN", "You do not have access to this project.");
  assertCanAddMember(actor, invitation.permission);
  await prisma.projectInvitation.delete({ where: { id: invitation.id } });
}

export async function acceptProjectInvitation(user: { id: string; email: string }, token: string) {
  return prisma.$transaction(async (transaction) => {
    const invitation = await transaction.projectInvitation.findUnique({
      where: { tokenHash: hashInvitationToken(token) },
    });
    if (!invitation) throw new MembershipDomainError("NOT_FOUND", "Invitation was not found.");
    if (invitation.acceptedAt)
      throw new MembershipDomainError("CONFLICT", "Invitation was already accepted.");
    if (invitation.expiresAt <= new Date())
      throw new MembershipDomainError("CONFLICT", "Invitation has expired.");
    if (normalizeInvitationEmail(user.email) !== invitation.email)
      throw new MembershipDomainError("FORBIDDEN", "Sign in with the invited email address.");
    const claimed = await transaction.projectInvitation.updateMany({
      where: { id: invitation.id, acceptedAt: null, expiresAt: { gt: new Date() } },
      data: { acceptedAt: new Date() },
    });
    if (claimed.count !== 1)
      throw new MembershipDomainError("CONFLICT", "Invitation is no longer available.");
    await transaction.projectMembership.upsert({
      where: { projectId_userId: { projectId: invitation.projectId, userId: user.id } },
      create: {
        projectId: invitation.projectId,
        userId: user.id,
        role: invitation.role,
        permission: invitation.permission,
      },
      update: {},
    });
    return { projectId: invitation.projectId };
  });
}
