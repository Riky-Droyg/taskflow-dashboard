import ProjectsWorkspace from "./ProjectsWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await listProjectsForUser(user.id, true);
  return (
    <ProjectsWorkspace
      initialProjects={projects.map((project) => toServerProject(project, user.id))}
    />
  );
}
