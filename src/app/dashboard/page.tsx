import { getDashboardPageData } from "@/lib/data/taskflow";
import DashboardWorkspace from "./DashboardWorkspace";

export default async function Dashboard() {
  const { account, overview, schedule, tasks, projects } =
    await getDashboardPageData();
  return <DashboardWorkspace account={account} initialTasks={tasks} projects={projects} overview={overview} schedule={schedule} />;
}
