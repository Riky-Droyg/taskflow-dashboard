"use server";

import { cookies } from "next/headers";
import type { ActionResult } from "@/server/actions/action-result";
import { requireActionUser } from "@/server/auth/session";
import { getProjectForUser } from "@/server/repositories/project-repository";
import { ACTIVE_PROJECT_COOKIE, ALL_PROJECTS } from "@/server/projects/active-project";

export async function setActiveProjectAction(projectId: string): Promise<ActionResult> {
  try {
    const user = await requireActionUser();
    if (projectId !== ALL_PROJECTS) {
      const project = await getProjectForUser(projectId, user.id);
      if (!project) {
        return {
          success: false,
          error: { code: "FORBIDDEN", message: "This project is not available to your account." },
        };
      }
    }
    (await cookies()).set(ACTIVE_PROJECT_COOKIE, projectId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Sign in to select a project." },
    };
  }
}
