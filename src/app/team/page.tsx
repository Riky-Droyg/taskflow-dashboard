import TeamWorkspace from "./TeamWorkspace";
import { requireUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { toServerProject } from "@/server/projects/project-dto";

export default async function TeamPage() {
  const user = await requireUser();
  const projects = await listProjectsForUser(user.id, true);
  return (
    <TeamWorkspace initialTeams={projects.map((project) => toServerProject(project, user.id))} />
  );
}
