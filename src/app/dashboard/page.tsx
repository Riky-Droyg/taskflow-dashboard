import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import { testDataAccount } from "../main.config";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";


export default function Dashboard() {
  return (
    <main>
      <DashboardHeader name={
        testDataAccount.name} />
      <StatsGrid />
    </main>
  );
}