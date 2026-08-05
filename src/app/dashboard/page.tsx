import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";
import TaskOverview from "@/components/layout/Dashboard/TaskOverview/TaskOverview";
import TasksByStatus from "@/components/layout/Dashboard/TasksByStatus/TasksByStatus";
import s from "./style.module.css";
import RecentTasks from "@/components/layout/Dashboard/RecentTasks/RecentTasks";
import UpcomingSchedule from "@/components/layout/Dashboard/UpcomingSchedule/UpcomingSchedule";
import { getDashboardPageData } from "@/lib/data/taskflow";

export default async function Dashboard() {
  const { account, stats, overview, statuses, recentTasks, schedule } =
    await getDashboardPageData();

  return (
    <main className={s.dashboard}>
      <DashboardHeader name={account.name} />
      <StatsGrid stats={stats} />
      <div className={s.topGrid}>
        <TaskOverview data={overview} />
        <TasksByStatus data={statuses} />
      </div>
      <div className={s.bottomGrid}>
        <RecentTasks tasks={recentTasks} />
        <UpcomingSchedule events={schedule} />
      </div>
    </main>
  );
}
