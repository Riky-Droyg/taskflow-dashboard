import { ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";
import { ProjectAuthorizationError } from "@/server/permissions/project-permissions";
import {
  deleteEmptyProject,
  setProjectStatus,
  updateProjectForUser,
} from "@/server/repositories/project-repository";

async function assertOwner(actorUserId: string, projectId: string) {
  const membership = await prisma.projectMembership.findUnique({
    where: { projectId_userId: { projectId, userId: actorUserId } },
  });
  if (membership?.permission !== "OWNER")
    throw new ProjectAuthorizationError("Only the project Owner can perform this operation.");
}

export async function updateProjectForActor(
  actorUserId: string,
  projectId: string,
  input: Parameters<typeof updateProjectForUser>[1],
  expectedUpdatedAt: Date,
) {
  await assertOwner(actorUserId, projectId);
  return updateProjectForUser(projectId, input, expectedUpdatedAt);
}

export async function setProjectStatusForActor(
  actorUserId: string,
  projectId: string,
  status: ProjectStatus,
) {
  await assertOwner(actorUserId, projectId);
  return setProjectStatus(projectId, status);
}

export async function deleteProjectForActor(actorUserId: string, projectId: string) {
  await assertOwner(actorUserId, projectId);
  return deleteEmptyProject(projectId);
}
