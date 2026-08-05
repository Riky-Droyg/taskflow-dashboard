import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import { testDataAccount } from "../main.config";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";
import TaskOverview from "@/components/layout/Dashboard/TaskOverview/TaskOverview";
import TasksByStatus from "@/components/layout/Dashboard/TasksByStatus/TasksByStatus";
import s from "./style.module.css";
import RecentTasks from "@/components/layout/Dashboard/RecentTasks/RecentTasks";
import UpcomingSchedule from "@/components/layout/Dashboard/UpcomingSchedule/UpcomingSchedule";

export default function Dashboard() {
  return (
    <main className={s.dashboard}>
      <DashboardHeader name={testDataAccount.name} />
      <StatsGrid />
      <div className={s.topGrid}>
        <TaskOverview />
        <TasksByStatus />
      </div>
      <div className={s.bottomGrid}>
        <RecentTasks />
        <UpcomingSchedule />
      </div>
    </main>
  );
}
