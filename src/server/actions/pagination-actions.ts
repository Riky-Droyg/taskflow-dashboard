"use server";

import type { ActionResult } from "./action-result";
import { requireActionUser } from "@/server/auth/session";
import { listProjectsPageForUser } from "@/server/repositories/project-repository";
import { listTasksPageForUser } from "@/server/repositories/task-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { toServerTask } from "@/server/tasks/task-dto";
import type { ServerProject } from "@/types/server-project";
import type { ServerTask } from "@/types/server-task";
import { internalActionError } from "./internal-action-error";

export async function loadMoreTasksAction(
  cursor: string,
): Promise<ActionResult<{ items: ServerTask[]; nextCursor: string | null }>> {
  try {
    const user = await requireActionUser();
    const page = await listTasksPageForUser(user.id, {}, { cursor });
    return {
      success: true,
      data: { items: page.items.map((task) => toServerTask(task)), nextCursor: page.nextCursor },
    };
  } catch (error) {
    return internalActionError("task_page_failed", error, "More tasks could not be loaded.");
  }
}

export async function loadMoreProjectsAction(
  cursor: string,
): Promise<ActionResult<{ items: ServerProject[]; nextCursor: string | null }>> {
  try {
    const user = await requireActionUser();
    const page = await listProjectsPageForUser(user.id, true, { cursor });
    return {
      success: true,
      data: {
        items: page.items.map((project) => toServerProject(project, user.id)),
        nextCursor: page.nextCursor,
      },
    };
  } catch (error) {
    return internalActionError("project_page_failed", error, "More projects could not be loaded.");
  }
}
