import ProjectsWorkspace from "./ProjectsWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await listProjectsForUser(user.id, true);
  const activeProjects = projects.filter(({ status }) => status === "ACTIVE");
  const activeProjectId = await resolveServerActiveProjectId(activeProjects.map(({ id }) => id));
  return (
    <ProjectsWorkspace
      initialProjects={projects.map((project) => toServerProject(project, user.id))}
      initialActiveProjectId={activeProjectId}
    />
  );
}
