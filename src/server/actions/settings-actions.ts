"use server";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "./action-result";
import { AuthenticationRequiredError, requireActionUser } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { updateSettings } from "@/server/repositories/settings-repository";
import { settingsInputSchema } from "@/server/validation/settings";
import { z } from "zod";
import { internalActionError } from "./internal-action-error";

const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    jobTitle: z.string().trim().max(80),
    image: z.union([z.literal(""), z.string().url().max(500)]).optional(),
  })
  .strict();
function failure(error: unknown): ActionResult<never> {
  return error instanceof AuthenticationRequiredError
    ? { success: false, error: { code: "UNAUTHENTICATED", message: error.message } }
    : internalActionError("settings_action_failed", error, "Settings could not be saved.");
}
export async function updateProfileAction(input: {
  name: string;
  jobTitle: string;
  image?: string;
}): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the profile fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    };
  try {
    const user = await requireActionUser();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        jobTitle: parsed.data.jobTitle || null,
        image: parsed.data.image || null,
      },
    });
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
export async function updateSettingsAction(input: {
  timezone?: string;
  taskAssignmentEmails?: boolean;
  dueDateReminderEmails?: boolean;
  projectUpdateEmails?: boolean;
  weeklySummaryEmails?: boolean;
}): Promise<ActionResult> {
  const parsed = settingsInputSchema.safeParse(input);
  if (!parsed.success)
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the preference fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    };
  try {
    const user = await requireActionUser();
    await updateSettings(user.id, parsed.data);
    revalidatePath("/settings");
    return { success: true, data: undefined };
  } catch (error) {
    return failure(error);
  }
}
