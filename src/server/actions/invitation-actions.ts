"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "./action-result";
import { AuthenticationRequiredError, requireActionUser } from "@/server/auth/session";
import { MembershipDomainError } from "@/server/memberships/membership-service";
import {
  acceptProjectInvitation,
  cancelProjectInvitation,
  createProjectInvitation,
  resendProjectInvitation,
} from "@/server/invitations/invitation-service";
import { sendProjectInvitationEmail } from "@/server/email/email-service";
import { env } from "@/server/env";
import { internalActionError } from "./internal-action-error";

const invitationSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    role: z.string().trim().min(2).max(60),
    permission: z.enum(["ADMIN", "EXECUTOR"]),
  })
  .strict();
function failure(error: unknown): ActionResult<never> {
  if (error instanceof AuthenticationRequiredError)
    return { success: false, error: { code: "UNAUTHENTICATED", message: error.message } };
  if (error instanceof MembershipDomainError)
    return { success: false, error: { code: error.code, message: error.message } };
  return internalActionError("invitation_action_failed", error, "Invitation operation failed.");
}
export async function createInvitationAction(
  projectId: string,
  input: { email: string; role: string; permission: string },
): Promise<ActionResult<{ invitationUrl?: string }>> {
  const parsed = invitationSchema.safeParse({
    ...input,
    permission: input.permission.toUpperCase(),
  });
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the invitation fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    };
  try {
    const actor = await requireActionUser();
    const result = await createProjectInvitation(actor.id, projectId, parsed.data);
    const invitationPath = `/invitations/${result.token}`;
    await sendProjectInvitationEmail(
      result.email,
      result.projectName,
      new URL(invitationPath, env.BETTER_AUTH_URL).toString(),
    );
    revalidatePath("/team");
    return {
      success: true,
      data: process.env.NODE_ENV === "development" ? { invitationUrl: invitationPath } : {},
    };
  } catch (error) {
    return failure(error);
  }
}

export async function resendInvitationAction(
  invitationId: string,
): Promise<ActionResult<{ invitationUrl?: string }>> {
  try {
    const actor = await requireActionUser();
    const result = await resendProjectInvitation(actor.id, invitationId);
    const invitationPath = `/invitations/${result.token}`;
    await sendProjectInvitationEmail(
      result.email,
      result.projectName,
      new URL(invitationPath, env.BETTER_AUTH_URL).toString(),
    );
    revalidatePath("/team");
    return {
      success: true,
      data: process.env.NODE_ENV === "development" ? { invitationUrl: invitationPath } : {},
    };
  } catch (error) {
    return failure(error);
  }
}

export async function cancelInvitationAction(invitationId: string): Promise<ActionResult<void>> {
  try {
    const actor = await requireActionUser();
    await cancelProjectInvitation(actor.id, invitationId);
    revalidatePath("/team");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
export async function acceptInvitationAction(
  token: string,
): Promise<ActionResult<{ projectId: string }>> {
  try {
    const user = await requireActionUser();
    const result = await acceptProjectInvitation(user, token);
    revalidatePath("/team");
    revalidatePath("/projects");
    return { success: true, data: result };
  } catch (error) {
    return failure(error);
  }
}
