import { Prisma, ProjectPermission } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import {
  assertCanAddMember,
  assertCanEditMember,
  assertCanRemoveMember,
  MembershipDomainError,
  transferOwnershipWithStore,
} from "@/server/memberships/membership-service";

export function listProjectMembers(projectId: string, requestingUserId: string) {
  return prisma.projectMembership.findMany({
    where: {
      projectId,
      project: { memberships: { some: { userId: requestingUserId } } },
    },
    include: { user: true },
    orderBy: [{ permission: "asc" }, { createdAt: "asc" }],
  });
}

export function searchUsersForProject(projectId: string, search: string, limit = 12) {
  return prisma.user.findMany({
    where: {
      memberships: { none: { projectId } },
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true, image: true, jobTitle: true },
    orderBy: { name: "asc" },
    take: Math.min(limit, 20),
  });
}

async function actorMembership(projectId: string, actorUserId: string) {
  const membership = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId, userId: actorUserId } },
  });
  if (!membership)
    throw new MembershipDomainError("FORBIDDEN", "You do not have access to this project.");
  return membership;
}

export async function addExistingUserToProject(
  actorUserId: string,
  projectId: string,
  input: { userId: string; role: string; permission: ProjectPermission },
) {
  const actor = await actorMembership(projectId, actorUserId);
  assertCanAddMember(actor, input.permission);
  const user = await prisma.user.findUnique({ where: { id: input.userId }, select: { id: true } });
  if (!user) throw new MembershipDomainError("NOT_FOUND", "User was not found.");
  try {
    return await prisma.projectMembership.create({ data: { projectId, ...input } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new MembershipDomainError("CONFLICT", "This user is already a project member.");
    }
    throw error;
  }
}

export async function updateProjectMembership(
  actorUserId: string,
  projectId: string,
  membershipId: string,
  input: { role: string; permission: ProjectPermission },
) {
  const [actor, target] = await Promise.all([
    actorMembership(projectId, actorUserId),
    prisma.projectMembership.findFirst({ where: { id: membershipId, projectId } }),
  ]);
  if (!target) throw new MembershipDomainError("NOT_FOUND", "Membership was not found.");
  assertCanEditMember(actor, target, input.permission);
  return prisma.projectMembership.update({ where: { id: target.id }, data: input });
}

export async function removeProjectMember(
  actorUserId: string,
  projectId: string,
  membershipId: string,
) {
  const [actor, target] = await Promise.all([
    actorMembership(projectId, actorUserId),
    prisma.projectMembership.findFirst({ where: { id: membershipId, projectId } }),
  ]);
  if (!target) throw new MembershipDomainError("NOT_FOUND", "Membership was not found.");
  assertCanRemoveMember(actor, target);
  return prisma.projectMembership.delete({ where: { id: target.id } });
}

export function transferProjectOwnership(
  actorUserId: string,
  projectId: string,
  targetUserId: string,
) {
  return prisma.$transaction(
    (transaction) =>
      transferOwnershipWithStore(
        {
          findOwner: (id) =>
            transaction.projectMembership.findFirst({
              where: { projectId: id, permission: ProjectPermission.OWNER },
            }),
          findMember: (id, userId) =>
            transaction.projectMembership.findUnique({
              where: { projectId_userId: { projectId: id, userId } },
            }),
          updatePermission: (id, permission) =>
            transaction.projectMembership.update({ where: { id }, data: { permission } }),
        },
        actorUserId,
        projectId,
        targetUserId,
      ),
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
