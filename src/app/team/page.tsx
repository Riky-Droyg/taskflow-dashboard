import TeamWorkspace from "./TeamWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";
import { listProjectInvitations } from "@/server/invitations/invitation-service";

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project } = await searchParams;
  const user = await requireUser();
  const projects = await listProjectsForUser(user.id, true);
  const invitations = await listProjectInvitations(
    user.id,
    projects.map(({ id }) => id),
  );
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
      initialInvitations={invitations.map((invitation) => ({
        ...invitation,
        permission: invitation.permission.toLowerCase() as "admin" | "executor",
        status: invitation.expiresAt > new Date() ? ("pending" as const) : ("expired" as const),
        expiresAt: invitation.expiresAt.toISOString(),
        createdAt: invitation.createdAt.toISOString(),
      }))}
    />
  );
}
