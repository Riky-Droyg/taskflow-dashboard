import { getTasksPageData } from "@/lib/data/taskflow";
import TasksWorkspace from "./TasksWorkspace";

interface TasksPageProps {
  searchParams: Promise<{ q?: string; status?: string; project?: string }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const { tasks, projects } = await getTasksPageData();
  const { q = "", status = "All", project = "All" } = await searchParams;
  return <TasksWorkspace initialTasks={tasks} projects={projects} initialQuery={q} initialStatus={status} initialProject={project} />;
}
