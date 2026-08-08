"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";
import TaskOverview from "@/components/layout/Dashboard/TaskOverview/TaskOverview";
import TasksByStatus from "@/components/layout/Dashboard/TasksByStatus/TasksByStatus";
import RecentTasks from "@/components/layout/Dashboard/RecentTasks/RecentTasks";
import UpcomingSchedule from "@/components/layout/Dashboard/UpcomingSchedule/UpcomingSchedule";
import TaskFormModal from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import { useTeam } from "@/components/providers/TeamProvider";
import { localTaskRepository } from "@/lib/tasks/task-repository";
import { getEffectiveTaskStatus, getTaskDeadlineState, getTaskDisplayStatus } from "@/lib/tasks/task-utils";
import type { ProjectRecord, ScheduleEvent, TaskDraft, TaskOverviewPoint, TaskRecord, UserAccount } from "@/types/taskflow";
import s from "./style.module.css";

interface DashboardWorkspaceProps {
  account: UserAccount;
  initialTasks: TaskRecord[];
  projects: ProjectRecord[];
  overview: TaskOverviewPoint[];
  schedule: ScheduleEvent[];
}

export default function DashboardWorkspace({ account, initialTasks, projects, overview, schedule }: DashboardWorkspaceProps) {
  const { activeTeam } = useTeam();
  const [tasks, setTasks] = useState(initialTasks);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [viewingTask, setViewingTask] = useState<TaskRecord | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const router = useRouter();
  const teamProjects = projects.filter((project) => project.teamId === activeTeam.id);
  const teamProjectNames = new Set(teamProjects.map((project) => project.name));
  const teamTasks = tasks.filter((task) => teamProjectNames.has(task.project));

  useEffect(() => {
    localTaskRepository.list(initialTasks).then(setTasks);
  }, [initialTasks]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = useMemo(() => [
    { id: 1, title: "Total Tasks", value: teamTasks.length, change: 0, period: activeTeam.name, trend: "up" as const, color: "#EEF2FF" },
    { id: 2, title: "In Progress", value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "In Progress").length, change: 0, period: activeTeam.name, trend: "up" as const, color: "#FEF3C7" },
    { id: 3, title: "Completed", value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed").length, change: 0, period: activeTeam.name, trend: "up" as const, color: "#DCFCE7" },
    { id: 4, title: "Due Today", value: teamTasks.filter((task) => getTaskDeadlineState(task, new Date(now)) === "Due Today").length, change: 0, period: activeTeam.name, trend: "down" as const, color: "#FEE2E2" },
  ], [activeTeam.name, now, teamTasks]);

  const statuses = useMemo(() => [
    { name: "To Do" as const, value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "To Do").length, fill: "#E2E8F0" },
    { name: "In Progress" as const, value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "In Progress").length, fill: "#F59E0B" },
    { name: "Completed" as const, value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed").length, fill: "#22C55E" },
    { name: "Blocked" as const, value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "Blocked").length, fill: "#6366F1" },
  ], [now, teamTasks]);

  const recentTasks = useMemo(() => [...teamTasks]
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))
    .slice(0, 4)
    .map((task) => ({ id: task.id, title: task.title, project: task.project, status: getTaskDisplayStatus(task, new Date(now)) })), [now, teamTasks]);

  async function createTask(draft: TaskDraft) {
    setTasks(await localTaskRepository.create(draft, tasks));
    setIsCreateOpen(false);
  }

  async function updateTask(draft: TaskDraft) {
    if (!editingTask) return;
    setTasks(await localTaskRepository.update(editingTask.id, draft, tasks));
    setEditingTask(null);
  }

  function editViewedTask() {
    if (!viewingTask) return;
    setEditingTask(viewingTask);
    setViewingTask(null);
  }

  function openTasksByStat(title: string) {
    const status = title === "Total Tasks" ? "All" : title;
    router.push(`/tasks?status=${encodeURIComponent(status)}`);
  }

  return (
    <main className={s.dashboard}>
      <DashboardHeader name={account.name} onCreateTask={() => setIsCreateOpen(true)} />
      <StatsGrid stats={stats} onStatClick={openTasksByStat} />
      <div className={s.topGrid}><TaskOverview data={overview} /><TasksByStatus data={statuses} /></div>
      <div className={s.bottomGrid}><RecentTasks tasks={recentTasks} onTaskClick={(id) => setViewingTask(tasks.find((task) => task.id === id) ?? null)} /><UpcomingSchedule events={schedule} /></div>
      {isCreateOpen ? <TaskFormModal isOpen projects={teamProjects} onClose={() => setIsCreateOpen(false)} onSubmit={createTask} /> : null}
      {editingTask ? <TaskFormModal isOpen projects={teamProjects} mode="edit" initialValue={(() => { const { id, createdAt, updatedAt, ...draft } = editingTask; void id; void createdAt; void updatedAt; return { ...draft, status: getEffectiveTaskStatus(editingTask) }; })()} onClose={() => setEditingTask(null)} onSubmit={updateTask} /> : null}
      {viewingTask ? <TaskDetailsModal task={viewingTask} onClose={() => setViewingTask(null)} onEdit={editViewedTask} /> : null}
    </main>
  );
}
