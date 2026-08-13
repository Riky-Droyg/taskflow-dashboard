import { ProjectPermission } from "@/generated/prisma/client";

export interface ProjectCreationStore<TProject> {
  createProject(data: {
    name: string;
    description?: string;
    color: string;
    startsAt?: Date | null;
    endsAt?: Date | null;
    createdByUserId: string;
  }): Promise<TProject & { id: string }>;
  createMembership(data: {
    projectId: string;
    userId: string;
    role: string;
    permission: ProjectPermission;
  }): Promise<unknown>;
}

export async function createProjectWithOwner<TProject>(
  store: ProjectCreationStore<TProject>,
  userId: string,
  input: {
    name: string;
    description?: string;
    color: string;
    startsAt?: Date | null;
    endsAt?: Date | null;
    creatorRole: string;
  },
) {
  const { creatorRole, ...projectInput } = input;
  const project = await store.createProject({ ...projectInput, createdByUserId: userId });
  await store.createMembership({
    projectId: project.id,
    userId,
    role: creatorRole,
    permission: ProjectPermission.OWNER,
  });
  return project;
}
