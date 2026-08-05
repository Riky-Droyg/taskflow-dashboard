import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import { testDataAccount } from "../main.config";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";
import TaskOverview from "@/components/layout/Dashboard/TaskOverview/TaskOverview";
import TasksByStatus from "@/components/layout/Dashboard/TasksByStatus/TasksByStatus";
import s from './style.module.css'
import RecentTasks from "@/components/layout/Dashboard/RecentTasks/RecentTasks";

export default function Dashboard() {
  return (
    <main>
      <DashboardHeader name={
        testDataAccount.name} />
      <StatsGrid />
      <div className={s.wrapper}>
        <TaskOverview />
        <TasksByStatus />
        <RecentTasks />

      </div>

    </main>
  );
}