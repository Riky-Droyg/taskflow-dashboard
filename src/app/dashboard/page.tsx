import { getDashboardPageData } from "@/lib/data/taskflow";
import DashboardWorkspace from "./DashboardWorkspace";

export default async function Dashboard() {
  const { account } = await getDashboardPageData();
  return <DashboardWorkspace account={account} />;
}
