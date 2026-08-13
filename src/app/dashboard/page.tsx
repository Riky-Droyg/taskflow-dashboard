import DashboardWorkspace from "./DashboardWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { listTasksForUser } from "@/server/repositories/task-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { toServerTask } from "@/server/tasks/task-dto";

export default async function Dashboard() {
  const user = await requireUser();
  const [tasks, projects] = await Promise.all([
    listTasksForUser(user.id),
    listProjectsForUser(user.id),
  ]);
  return (
    <DashboardWorkspace
      account={{ id: user.id, name: user.name, mail: user.email, url: user.image ?? undefined }}
      tasks={tasks.map((task) => toServerTask(task))}
      projects={projects.map((project) => toServerProject(project, user.id))}
      currentUserId={user.id}
    />
  );
}
