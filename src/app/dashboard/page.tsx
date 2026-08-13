import DashboardWorkspace from "./DashboardWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { listTasksForUser } from "@/server/repositories/task-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { toServerTask } from "@/server/tasks/task-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project } = await searchParams;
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
    <DashboardWorkspace
      key={activeProjectId}
      account={{ id: user.id, name: user.name, mail: user.email, url: user.image ?? undefined }}
      tasks={tasks.map((task) => toServerTask(task))}
      projects={projects.map((project) => toServerProject(project, user.id))}
      currentUserId={user.id}
      initialProjectId={activeProjectId}
    />
  );
}
