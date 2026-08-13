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
import { taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
import {
  getEffectiveTaskStatus,
  getTaskDeadlineState,
  getTaskDisplayStatus,
} from "@/lib/tasks/task-utils";
import type {
  ScheduleEvent,
  TaskDraft,
  TaskOverviewPoint,
  TaskRecord,
  UserAccount,
} from "@/types/taskflow";
import s from "./style.module.css";

interface DashboardWorkspaceProps {
  account: UserAccount;
}

export default function DashboardWorkspace({ account }: DashboardWorkspaceProps) {
  const {
    activeProject,
    projects,
    tasks,
    activePermission,
    createTask: addTask,
    updateTask: saveTask,
  } = useTeam();
  const canCreateTask = taskflowPermissions.canCreateTask(activePermission);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [viewingTask, setViewingTask] = useState<TaskRecord | null>(null);
  const [operationError, setOperationError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const router = useRouter();
  const teamProjects = projects.filter((project) => project.id === activeProject.id);
  const teamTasks = tasks.filter((task) => task.projectId === activeProject.id);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = useMemo(
    () => [
      {
        id: 1,
        title: "Total Tasks",
        value: teamTasks.length,
        change: 0,
        period: activeProject.name,
        trend: "up" as const,
        color: "#EEF2FF",
      },
      {
        id: 2,
        title: "In Progress",
        value: teamTasks.filter(
          (task) => getEffectiveTaskStatus(task, new Date(now)) === "In Progress",
        ).length,
        change: 0,
        period: activeProject.name,
        trend: "up" as const,
        color: "#FEF3C7",
      },
      {
        id: 3,
        title: "Completed",
        value: teamTasks.filter(
          (task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed",
        ).length,
        change: 0,
        period: activeProject.name,
        trend: "up" as const,
        color: "#DCFCE7",
      },
      {
        id: 4,
        title: "Due Today",
        value: teamTasks.filter((task) => getTaskDeadlineState(task, new Date(now)) === "Due Today")
          .length,
        change: 0,
        period: activeProject.name,
        trend: "down" as const,
        color: "#FEE2E2",
      },
    ],
    [activeProject.name, now, teamTasks],
  );

  const statuses = useMemo(
    () => [
      {
        name: "To Do" as const,
        value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "To Do")
          .length,
        fill: "#E2E8F0",
      },
      {
        name: "In Progress" as const,
        value: teamTasks.filter(
          (task) => getEffectiveTaskStatus(task, new Date(now)) === "In Progress",
        ).length,
        fill: "#F59E0B",
      },
      {
        name: "Completed" as const,
        value: teamTasks.filter(
          (task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed",
        ).length,
        fill: "#22C55E",
      },
      {
        name: "Blocked" as const,
        value: teamTasks.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "Blocked")
          .length,
        fill: "#6366F1",
      },
    ],
    [now, teamTasks],
  );

  const recentTasks = useMemo(
    () =>
      [...teamTasks]
        .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))
        .slice(0, 4)
        .map((task) => ({
          id: task.id,
          title: task.title,
          project: task.project,
          status: getTaskDisplayStatus(task, new Date(now)),
        })),
    [now, teamTasks],
  );

  const overview = useMemo<TaskOverviewPoint[]>(() => {
    return Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - offset));
      const key = date.toISOString().slice(0, 10);
      return {
        date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date),
        tasks: teamTasks.filter((task) => task.updatedAt.slice(0, 10) === key).length,
      };
    });
  }, [now, teamTasks]);

  const schedule = useMemo<ScheduleEvent[]>(
    () =>
      teamTasks
        .flatMap((task) =>
          task.timeMode === "deadline"
            ? [
                {
                  id: task.id * 10,
                  time: task.dueTime,
                  title: task.title,
                  duration: "Deadline",
                  date: task.dueDate,
                },
              ]
            : [
                {
                  id: task.id * 10 + 1,
                  time: task.startTime,
                  title: `${task.title} · Start`,
                  duration: "Start",
                  date: task.startDate,
                },
                {
                  id: task.id * 10 + 2,
                  time: task.endTime,
                  title: `${task.title} · End`,
                  duration: "End",
                  date: task.endDate,
                },
              ],
        )
        .filter(
          (event) => `${event.date}T${event.time}` >= new Date(now).toISOString().slice(0, 16),
        )
        .sort((first, second) =>
          `${first.date}T${first.time}`.localeCompare(`${second.date}T${second.time}`),
        )
        .slice(0, 4)
        .map((event) => ({
          id: event.id,
          time: event.time,
          title: event.title,
          duration: event.duration,
        })),
    [now, teamTasks],
  );

  function createTask(draft: TaskDraft) {
    const result = addTask(draft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    setIsCreateOpen(false);
  }

  function updateTask(draft: TaskDraft) {
    if (!editingTask) return;
    const result = saveTask(editingTask.id, draft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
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
      <DashboardHeader
        name={account.name}
        onCreateTask={canCreateTask ? () => setIsCreateOpen(true) : undefined}
      />
      {teamTasks.length === 0 ? (
        <EmptyState
          title="No tasks in this project"
          description="Create the first task to populate dashboard analytics."
          actionLabel={canCreateTask ? "Create task" : undefined}
          onAction={canCreateTask ? () => setIsCreateOpen(true) : undefined}
        />
      ) : null}
      <StatsGrid stats={stats} onStatClick={openTasksByStat} />
      <div className={s.topGrid}>
        <TaskOverview data={overview} />
        <TasksByStatus data={statuses} />
      </div>
      <div className={s.bottomGrid}>
        <RecentTasks
          tasks={recentTasks}
          onTaskClick={(id) => setViewingTask(tasks.find((task) => task.id === id) ?? null)}
        />
        <UpcomingSchedule events={schedule} />
      </div>
      {isCreateOpen ? (
        <TaskFormModal
          isOpen
          projects={teamProjects}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={createTask}
          operationError={operationError}
        />
      ) : null}
      {editingTask ? (
        <TaskFormModal
          isOpen
          projects={teamProjects}
          mode="edit"
          initialValue={(() => {
            const { id, createdAt, updatedAt, ...draft } = editingTask;
            void id;
            void createdAt;
            void updatedAt;
            return { ...draft, status: getEffectiveTaskStatus(editingTask) };
          })()}
          onClose={() => setEditingTask(null)}
          onSubmit={updateTask}
          operationError={operationError}
        />
      ) : null}
      {viewingTask ? (
        <TaskDetailsModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onEdit={editViewedTask}
        />
      ) : null}
    </main>
  );
}
