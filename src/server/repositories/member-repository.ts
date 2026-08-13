import { prisma } from "@/server/db/prisma";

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

export function findUsers(search: string, limit = 20) {
  return prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true, image: true, jobTitle: true },
    orderBy: { name: "asc" },
    take: Math.min(limit, 50),
  });
}
