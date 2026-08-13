import TasksWorkspace from "./TasksWorkspace";

interface TasksPageProps {
  searchParams: Promise<{ q?: string; status?: string; project?: string }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const { q = "", status = "All", project = "All" } = await searchParams;
  return <TasksWorkspace initialQuery={q} initialStatus={status} initialProject={project} />;
}
