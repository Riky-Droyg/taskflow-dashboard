"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "./action-result";
import { AuthenticationRequiredError, requireActionUser } from "@/server/auth/session";
import { MembershipDomainError } from "@/server/memberships/membership-service";
import {
  addExistingUserToProject,
  removeProjectMember,
  searchUsersForProject,
  listProjectMembersPage,
  listSharedMembersPage,
  transferProjectOwnership,
  updateProjectMembership,
} from "@/server/repositories/member-repository";
import { requireProjectMembership } from "@/server/auth/project-authorization";
import {
  membershipInputSchema,
  membershipUpdateSchema,
  userSearchSchema,
} from "@/server/validation/membership";
import type { UserSearchResult } from "@/types/server-team";
import type { ServerProjectMember, SharedMember } from "@/types/server-team";
import { toServerProjectMember, toSharedMember } from "@/server/memberships/member-dto";
import { internalActionError } from "./internal-action-error";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
function failure(error: unknown): ActionResult<never> {
  if (error instanceof AuthenticationRequiredError)
    return { success: false, error: { code: "UNAUTHENTICATED", message: error.message } };
  if (error instanceof MembershipDomainError)
    return { success: false, error: { code: error.code, message: error.message } };
  return internalActionError(
    "member_action_failed",
    error,
    "The team operation could not be completed.",
  );
}

function refresh() {
  revalidatePath("/team");
  revalidatePath("/projects");
}

export async function loadProjectMembersPageAction(
  projectId: string,
  options: { cursor?: string | null; search?: string },
): Promise<
  ActionResult<{ items: ServerProjectMember[]; nextCursor: string | null; total: number }>
> {
  try {
    const actor = await requireActionUser();
    const page = await listProjectMembersPage(projectId, actor.id, options);
    return {
      success: true,
      data: {
        items: page.items.map(toServerProjectMember),
        nextCursor: page.nextCursor,
        total: page.total,
      },
    };
  } catch (error) {
    return failure(error);
  }
}

export async function loadSharedMembersPageAction(options: {
  cursor?: string | null;
  search?: string;
}): Promise<ActionResult<{ items: SharedMember[]; nextCursor: string | null; total: number }>> {
  try {
    const actor = await requireActionUser();
    const page = await listSharedMembersPage(actor.id, options);
    return {
      success: true,
      data: {
        items: page.items.map(toSharedMember),
        nextCursor: page.nextCursor,
        total: page.total,
      },
    };
  } catch (error) {
    return failure(error);
  }
}

export async function searchUsersAction(
  projectId: string,
  query: string,
): Promise<ActionResult<UserSearchResult[]>> {
  const parsed = userSearchSchema.safeParse(query);
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Enter at least 2 characters.",
        fieldErrors: { query: parsed.error.issues.map(({ message }) => message) },
      },
    };
  try {
    await requireProjectMembership(projectId);
    const users = await searchUsersForProject(projectId, parsed.data);
    return {
      success: true,
      data: users.map((user) => ({
        ...user,
        jobTitle: user.jobTitle ?? "",
        initials: initials(user.name),
      })),
    };
  } catch (error) {
    return failure(error);
  }
}

export async function addProjectMemberAction(
  projectId: string,
  input: { userId: string; role: string; permission: string },
): Promise<ActionResult> {
  const parsed = membershipInputSchema.safeParse({
    ...input,
    permission: input.permission.toUpperCase(),
  });
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the highlighted member fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    };
  try {
    const actor = await requireActionUser();
    await addExistingUserToProject(actor.id, projectId, parsed.data);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function updateProjectMemberAction(
  projectId: string,
  membershipId: string,
  input: { role: string; permission: string },
): Promise<ActionResult> {
  const parsed = membershipUpdateSchema.safeParse({
    ...input,
    permission: input.permission.toUpperCase(),
  });
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the highlighted member fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    };
  try {
    const actor = await requireActionUser();
    await updateProjectMembership(actor.id, projectId, membershipId, parsed.data);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function removeProjectMemberAction(
  projectId: string,
  membershipId: string,
): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    await removeProjectMember(actor.id, projectId, membershipId);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function transferOwnershipAction(
  projectId: string,
  targetUserId: string,
): Promise<ActionResult> {
  try {
    const actor = await requireActionUser();
    await transferProjectOwnership(actor.id, projectId, targetUserId);
    refresh();
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
