import TasksWorkspace from "./TasksWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { listTasksForUser } from "@/server/repositories/task-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { toServerTask } from "@/server/tasks/task-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

interface TasksPageProps {
  searchParams: Promise<{ q?: string; status?: string; project?: string }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const { q = "", status = "All", project } = await searchParams;
  const user = await requireUser();
  const [tasks, projects] = await Promise.all([
    listTasksForUser(user.id),
    listProjectsForUser(user.id),
  ]);
  const activeProjectId = await resolveServerActiveProjectId(
    projects.map(({ id }) => id),
    project,
  );
  return (
    <TasksWorkspace
      key={`${q}:${status}:${activeProjectId}`}
      initialTasks={tasks.map((task) => toServerTask(task))}
      projects={projects.map((item) => toServerProject(item, user.id))}
      currentUserId={user.id}
      initialQuery={q}
      initialStatus={status}
      initialProject={activeProjectId}
    />
  );
}
