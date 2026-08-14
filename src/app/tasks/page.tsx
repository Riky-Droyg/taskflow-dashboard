import TasksWorkspace from "./TasksWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { listTasksPageForUser } from "@/server/repositories/task-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { toServerTask } from "@/server/tasks/task-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

interface TasksPageProps {
  searchParams: Promise<{ q?: string; status?: string; project?: string }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const { q = "", status = "All", project } = await searchParams;
  const user = await requireUser();
  const [taskPage, projects] = await Promise.all([
    listTasksPageForUser(user.id),
    listProjectsForUser(user.id),
  ]);
  const activeProjectId = await resolveServerActiveProjectId(
    projects.map(({ id }) => id),
    project,
  );
  return (
    <TasksWorkspace
      key={`${q}:${status}:${activeProjectId}:${taskPage.items.map(({ id, updatedAt }) => `${id}:${updatedAt.toISOString()}`).join("|")}`}
      initialTasks={taskPage.items.map((task) => toServerTask(task))}
      initialNextCursor={taskPage.nextCursor}
      projects={projects.map((item) => toServerProject(item, user.id))}
      currentUserId={user.id}
      initialQuery={q}
      initialStatus={status}
      initialProject={activeProjectId}
    />
  );
}
