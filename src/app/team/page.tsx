import TeamWorkspace from "./TeamWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project } = await searchParams;
  const user = await requireUser();
  const projects = await listProjectsForUser(user.id, true);
  const activeProjects = projects.filter(({ status }) => status === "ACTIVE");
  const activeProjectId = await resolveServerActiveProjectId(
    activeProjects.map(({ id }) => id),
    project,
  );
  return (
    <TeamWorkspace
      key={activeProjectId}
      initialTeams={projects.map((project) => toServerProject(project, user.id))}
      initialProjectId={activeProjectId === "All" ? undefined : activeProjectId}
    />
  );
}
