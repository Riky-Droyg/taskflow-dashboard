import "server-only";

import type { ProjectPermission } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { requireActionUser } from "@/server/auth/session";
import {
  assertProjectPermission,
  serverProjectPermissions,
} from "@/server/permissions/project-permissions";

export async function requireProjectMembership(projectId: string) {
  const user = await requireActionUser();
  const membership = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } },
  });
  assertProjectPermission(Boolean(membership), "You do not have access to this project.");
  return { user, membership: membership! };
}

export async function requireProjectPermission(
  projectId: string,
  check: (permission?: ProjectPermission) => boolean,
) {
  const context = await requireProjectMembership(projectId);
  assertProjectPermission(check(context.membership.permission));
  return context;
}

export const requireProjectOwner = (projectId: string) =>
  requireProjectPermission(projectId, serverProjectPermissions.canManageProject);
