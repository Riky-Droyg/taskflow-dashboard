import { getCalendarPageData } from "@/lib/data/taskflow";
import CalendarWorkspace from "./CalendarWorkspace";

export default async function CalendarPage() {
  const { tasks, projects } = await getCalendarPageData();

  return <CalendarWorkspace initialTasks={tasks} projects={projects} />;
}
