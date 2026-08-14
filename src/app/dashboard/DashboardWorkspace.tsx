"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/layout/Dashboard/DashboardHeader/DashboardHeader";
import StatsGrid from "@/components/layout/Dashboard/StatsGrid/StatsGrid";
import TaskOverview from "@/components/layout/Dashboard/TaskOverview/TaskOverview";
import TasksByStatus from "@/components/layout/Dashboard/TasksByStatus/TasksByStatus";
import RecentTasks from "@/components/layout/Dashboard/RecentTasks/RecentTasks";
import UpcomingSchedule from "@/components/layout/Dashboard/UpcomingSchedule/UpcomingSchedule";
import TaskFormModal from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import { EmptyState, InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import { createTaskAction, updateTaskAction } from "@/server/actions/task-actions";
import { setActiveProjectAction } from "@/server/actions/active-project-actions";
import type { ScheduleEvent, TaskOverviewPoint, UserAccount } from "@/types/taskflow";
import type { ServerTask, ServerTaskDraft, ServerTaskProject } from "@/types/server-task";
import s from "./style.module.css";

export default function DashboardWorkspace({
  account,
  tasks,
  projects,
  currentUserId,
  initialProjectId,
}: {
  account: UserAccount;
  tasks: ServerTask[];
  projects: ServerTaskProject[];
  currentUserId: string;
  initialProjectId: string;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = useState<string>(initialProjectId);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ServerTask | null>(null);
  const [viewing, setViewing] = useState<ServerTask | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    void setActiveProjectAction(initialProjectId);
  }, [initialProjectId]);
  function changeProject(value: string) {
    setProjectId(value);
    startTransition(async () => {
      const result = await setActiveProjectAction(value);
      if (!result.success) return setError(result.error.message);
      router.push(`/dashboard?project=${encodeURIComponent(value)}`);
    });
  }
  const scoped = projectId === "All" ? tasks : tasks.filter((task) => task.projectId === projectId);
  const projectName =
    projectId === "All"
      ? "All projects"
      : (projects.find(({ id }) => id === projectId)?.name ?? "Project");
  const canCreate = projects.some(({ permission }) => permission !== "executor");
  const canEdit = (task: ServerTask) =>
    projects.find(({ id }) => id === task.projectId)?.permission !== "executor" ||
    task.assigneeIds.includes(currentUserId);
  const stats = [
    {
      id: 1,
      title: "Total Tasks",
      value: scoped.length,
      change: 0,
      period: projectName,
      trend: "up" as const,
      color: "#EEF2FF",
    },
    {
      id: 2,
      title: "In Progress",
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "In Progress").length,
      change: 0,
      period: projectName,
      trend: "up" as const,
      color: "#FEF3C7",
    },
    {
      id: 3,
      title: "Completed",
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "Completed").length,
      change: 0,
      period: projectName,
      trend: "up" as const,
      color: "#DCFCE7",
    },
    {
      id: 4,
      title: "Due Today",
      value: scoped.filter(({ isDueToday }) => isDueToday).length,
      change: 0,
      period: projectName,
      trend: "down" as const,
      color: "#FEE2E2",
    },
  ];
  const statuses = [
    {
      name: "To Do" as const,
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "To Do").length,
      fill: "#E2E8F0",
    },
    {
      name: "In Progress" as const,
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "In Progress").length,
      fill: "#F59E0B",
    },
    {
      name: "Completed" as const,
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "Completed").length,
      fill: "#22C55E",
    },
    {
      name: "Blocked" as const,
      value: scoped.filter(({ effectiveStatus }) => effectiveStatus === "Blocked").length,
      fill: "#6366F1",
    },
  ];
  const recent = [...scoped]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4)
    .map((task) => ({
      id: task.id,
      title: task.title,
      project: task.project,
      status: task.displayStatus,
    }));
  const overview = useMemo<TaskOverviewPoint[]>(
    () =>
      Array.from({ length: 7 }, (_, offset) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - offset));
        const key = date.toISOString().slice(0, 10);
        return {
          date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date),
          tasks: scoped.filter((task) => task.updatedAt.slice(0, 10) === key).length,
        };
      }),
    [scoped],
  );
  const schedule: ScheduleEvent[] = scoped
    .flatMap((task) =>
      task.timeMode === "deadline"
        ? [
            {
              id: `${task.id}-due`,
              time: task.dueTime,
              title: task.title,
              duration: "Deadline",
              date: task.dueDate,
            },
          ]
        : [
            {
              id: `${task.id}-start`,
              time: task.startTime,
              title: `${task.title} · Start`,
              duration: "Start",
              date: task.startDate,
            },
            {
              id: `${task.id}-end`,
              time: task.endTime,
              title: `${task.title} · End`,
              duration: "End",
              date: task.endDate,
            },
          ],
    )
    .filter((event) => `${event.date}T${event.time}` >= new Date().toISOString().slice(0, 16))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 4)
    .map((event) => ({
      id: event.id,
      time: event.time,
      title: event.title,
      duration: event.duration,
    }));
  const draft = (task: ServerTask): ServerTaskDraft => ({
    projectId: task.projectId,
    assigneeIds: task.assigneeIds,
    title: task.title,
    description: task.description,
    status: task.effectiveStatus,
    priority: task.priority,
    timeMode: task.timeMode,
    dueDate: task.dueDate,
    dueTime: task.dueTime,
    startDate: task.startDate,
    startTime: task.startTime,
    endDate: task.endDate,
    endTime: task.endTime,
    calendarTone: task.calendarTone,
  });
  function run(
    operation: () => Promise<{ success: boolean; error?: { message: string } }>,
    done: () => void,
  ) {
    setError("");
    startTransition(async () => {
      const result = await operation();
      if (!result.success) return setError(result.error?.message ?? "Task operation failed.");
      done();
      router.refresh();
    });
  }
  return (
    <main className={s.dashboard} aria-busy={pending}>
      <DashboardHeader
        name={account.name}
        onCreateTask={canCreate ? () => setCreating(true) : undefined}
      />
      <div className={s.projectFilter}>
        <div className={s.projectFilterControl}>
          <span id="dashboard-project-label">Project</span>
          <CustomSelect
            value={projectId}
            options={[
              { value: "All", label: "All projects" },
              ...projects.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            onChange={changeProject}
            ariaLabel="Filter dashboard by project"
          />
        </div>
      </div>
      <InlineError message={error} />
      {!scoped.length ? (
        <EmptyState
          title="No tasks"
          description="Create the first task to populate dashboard analytics."
          actionLabel={canCreate ? "Create task" : undefined}
          onAction={canCreate ? () => setCreating(true) : undefined}
        />
      ) : null}
      <StatsGrid
        stats={stats}
        onStatClick={(title) =>
          router.push(
            `/tasks?status=${encodeURIComponent(title === "Total Tasks" ? "All" : title)}${projectId === "All" ? "" : `&project=${encodeURIComponent(projectId)}`}`,
          )
        }
      />
      <div className={s.topGrid}>
        <TaskOverview data={overview} />
        <TasksByStatus data={statuses} />
      </div>
      <div className={s.bottomGrid}>
        <RecentTasks
          tasks={recent}
          onTaskClick={(id) => setViewing(tasks.find((task) => task.id === id) ?? null)}
        />
        <UpcomingSchedule events={schedule} />
      </div>
      {creating ? (
        <TaskFormModal
          isOpen
          projects={projects.filter(({ permission }) => permission !== "executor")}
          onClose={() => setCreating(false)}
          onSubmit={(value) =>
            run(
              () => createTaskAction(value),
              () => setCreating(false),
            )
          }
          operationError={error}
        />
      ) : null}
      {editing ? (
        <TaskFormModal
          isOpen
          projects={projects}
          mode="edit"
          initialValue={draft(editing)}
          onClose={() => setEditing(null)}
          onSubmit={(value) =>
            run(
              () => updateTaskAction(editing.id, value, editing.updatedAt),
              () => setEditing(null),
            )
          }
          operationError={error}
        />
      ) : null}
      {viewing ? (
        <TaskDetailsModal
          task={viewing}
          canEdit={canEdit(viewing)}
          onClose={() => setViewing(null)}
          onEdit={() => {
            setEditing(viewing);
            setViewing(null);
          }}
        />
      ) : null}
    </main>
  );
}
