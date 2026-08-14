"use server";

import { revalidatePath } from "next/cache";
import { ProjectStatus } from "@/generated/prisma/client";

import type { ServerProjectDraft } from "@/types/server-project";
import type { ActionResult } from "@/server/actions/action-result";
import { AuthenticationRequiredError, requireActionUser } from "@/server/auth/session";
import { ProjectAuthorizationError } from "@/server/permissions/project-permissions";
import {
  createProjectForUser,
  ProjectHasTasksError,
} from "@/server/repositories/project-repository";
import {
  deleteProjectForActor,
  setProjectStatusForActor,
  updateProjectForActor,
} from "@/server/projects/project-service";
import { projectInputSchema } from "@/server/validation/project";
import { internalActionError } from "./internal-action-error";
import {
  OptimisticConflictError,
  parseExpectedUpdatedAt,
} from "@/server/concurrency/optimistic-lock";

function inputFromDraft(draft: ServerProjectDraft) {
  return {
    name: draft.name,
    description: draft.description,
    color: draft.tone,
    startsAt: draft.startDate ? new Date(`${draft.startDate}T00:00:00.000Z`) : null,
    endsAt: draft.endDate ? new Date(`${draft.endDate}T23:59:59.999Z`) : null,
  };
}

function failure(error: unknown): ActionResult<never> {
  if (error instanceof AuthenticationRequiredError) {
    return { success: false, error: { code: "UNAUTHENTICATED", message: error.message } };
  }
  if (error instanceof ProjectAuthorizationError) {
    return { success: false, error: { code: "FORBIDDEN", message: error.message } };
  }
  if (error instanceof ProjectHasTasksError) {
    return { success: false, error: { code: "CONFLICT", message: error.message } };
  }
  if (error instanceof OptimisticConflictError) {
    return { success: false, error: { code: "CONFLICT", message: error.message } };
  }
  return internalActionError(
    "project_action_failed",
    error,
    "The project operation could not be completed.",
  );
}

function validate(draft: ServerProjectDraft) {
  const parsed = projectInputSchema.safeParse(inputFromDraft(draft));
  if (parsed.success) return parsed;
  return {
    success: false as const,
    error: {
      code: "VALIDATION_ERROR" as const,
      message: "Check the highlighted project fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    },
  };
}

export async function createProjectAction(
  draft: ServerProjectDraft,
): Promise<ActionResult<{ id: string }>> {
  const parsed = validate(draft);
  if (!parsed.success) return { success: false, error: parsed.error };
  try {
    const user = await requireActionUser();
    const project = await createProjectForUser(user.id, {
      ...parsed.data,
      creatorRole: user.jobTitle || "Project Owner",
    });
    revalidatePath("/projects");
    return { success: true, data: { id: project.id } };
  } catch (error) {
    return failure(error);
  }
}

export async function updateProjectAction(
  id: string,
  draft: ServerProjectDraft,
  expectedUpdatedAt: string,
): Promise<ActionResult> {
  const parsed = validate(draft);
  if (!parsed.success) return { success: false, error: parsed.error };
  try {
    const actor = await requireActionUser();
    await updateProjectForActor(
      actor.id,
      id,
      parsed.data,
      parseExpectedUpdatedAt(expectedUpdatedAt, "project"),
    );
    revalidatePath("/projects");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

async function changeStatus(id: string, status: ProjectStatus): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    await setProjectStatusForActor(actor.id, id, status);
    revalidatePath("/projects");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function archiveProjectAction(id: string) {
  return changeStatus(id, ProjectStatus.ARCHIVED);
}

export async function restoreProjectAction(id: string) {
  return changeStatus(id, ProjectStatus.ACTIVE);
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    await deleteProjectForActor(actor.id, id);
    revalidatePath("/projects");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
