import TeamWorkspace from "./TeamWorkspace";
import { requireUser } from "@/server/auth/session";
import { listTeamProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";
import { listProjectInvitations } from "@/server/invitations/invitation-service";
import {
  listProjectMembersPage,
  listSharedMembersPage,
} from "@/server/repositories/member-repository";
import { toServerProjectMember, toSharedMember } from "@/server/memberships/member-dto";

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project } = await searchParams;
  const user = await requireUser();
  const projects = await listTeamProjectsForUser(user.id);
  const invitations = await listProjectInvitations(
    user.id,
    projects.map(({ id }) => id),
  );
  const activeProjects = projects.filter(({ status }) => status === "ACTIVE");
  const activeProjectId = await resolveServerActiveProjectId(
    activeProjects.map(({ id }) => id),
    project,
  );
  const [projectMembersPage, sharedMembersPage] = await Promise.all([
    activeProjectId === "All"
      ? Promise.resolve({ items: [], nextCursor: null, total: 0 })
      : listProjectMembersPage(activeProjectId, user.id),
    listSharedMembersPage(user.id),
  ]);
  return (
    <TeamWorkspace
      key={`${activeProjectId}:${projectMembersPage.items.map(({ id, updatedAt }) => `${id}:${updatedAt.toISOString()}`).join("|")}:${sharedMembersPage.items.map(({ id, updatedAt }) => `${id}:${updatedAt.toISOString()}`).join("|")}`}
      initialTeams={projects.map((project) => toServerProject(project, user.id))}
      initialProjectId={activeProjectId === "All" ? undefined : activeProjectId}
      initialProjectMembers={projectMembersPage.items.map(toServerProjectMember)}
      initialProjectMembersCursor={projectMembersPage.nextCursor}
      initialProjectMembersTotal={projectMembersPage.total}
      initialSharedMembers={sharedMembersPage.items.map(toSharedMember)}
      initialSharedMembersCursor={sharedMembersPage.nextCursor}
      initialSharedMembersTotal={sharedMembersPage.total}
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
