import { getProjectsPageData } from "@/lib/data/taskflow";
import ProjectsWorkspace from "./ProjectsWorkspace";

export default async function ProjectsPage() {
  const { projects, members, tasks } = await getProjectsPageData();

  return <ProjectsWorkspace initialProjects={projects} initialTasks={tasks} memberOptions={members.map((member) => member.initials)} />;
}
