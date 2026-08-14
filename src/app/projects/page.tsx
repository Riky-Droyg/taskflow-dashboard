import ProjectsWorkspace from "./ProjectsWorkspace";
import { requireUser } from "@/server/auth/session";
import {
  listActiveProjectIdsForUser,
  listProjectsPageForUser,
} from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

export default async function ProjectsPage() {
  const user = await requireUser();
  const [projectPage, activeProjectIds] = await Promise.all([
    listProjectsPageForUser(user.id, true),
    listActiveProjectIdsForUser(user.id),
  ]);
  const projects = projectPage.items;
  const activeProjectId = await resolveServerActiveProjectId(activeProjectIds);
  return (
    <ProjectsWorkspace
      key={projects.map(({ id, updatedAt }) => `${id}:${updatedAt.toISOString()}`).join("|")}
      initialProjects={projects.map((project) => toServerProject(project, user.id))}
      initialActiveProjectId={activeProjectId}
      initialNextCursor={projectPage.nextCursor}
    />
  );
}
