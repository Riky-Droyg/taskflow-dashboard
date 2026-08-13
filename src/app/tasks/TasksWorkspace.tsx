"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import TaskFormModal from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
import {
  taskStatusClassNames,
  taskStatusTextColors,
} from "@/components/features/tasks/TaskStatusBadge/TaskStatusBadge";
import { useTeam } from "@/components/providers/TeamProvider";
import { taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import {
  createTaskMetrics,
  formatTaskSchedule,
  getEffectiveTaskStatus,
  getTaskDeadlineState,
  getTaskDisplayStatus,
  getTaskSortDateTime,
} from "@/lib/tasks/task-utils";
import type { TaskDraft, TaskPriority, TaskRecord, TaskStatus } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

type StatusFilter = "All" | TaskStatus | "Due Today" | "Overdue";
type SortOption = "recent" | "due" | "name";

const taskStatusOptions = ["To Do", "In Progress", "Completed", "Blocked"].map((value) => ({
  value,
  label: value,
}));
const filterOptions = [
  "All",
  "To Do",
  "In Progress",
  "Completed",
  "Blocked",
  "Due Today",
  "Overdue",
].map((value) => ({ value, label: value === "All" ? "All statuses" : value }));
const sortOptions = [
  { value: "recent", label: "Recently updated" },
  { value: "due", label: "Due date" },
  { value: "name", label: "Task name" },
];

const priorityClass: Record<TaskPriority, string> = {
  Low: s.priorityLow,
  Medium: s.priorityMedium,
  High: s.priorityHigh,
};

interface TasksWorkspaceProps {
  initialQuery?: string;
  initialStatus?: string;
  initialProject?: string;
}

export default function TasksWorkspace({
  initialQuery = "",
  initialStatus = "All",
  initialProject = "All",
}: TasksWorkspaceProps) {
  const {
    activeProject,
    projects,
    tasks,
    createTask,
    updateTask,
    removeTask,
    resetTasks: resetTaskData,
    activePermission,
    currentMember,
  } = useTeam();
  const canCreateTask = taskflowPermissions.canCreateTask(activePermission);
  const teamProjects = useMemo(
    () => projects.filter((project) => project.id === activeProject.id),
    [activeProject.id, projects],
  );
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const allowedStatuses: StatusFilter[] = [
    "All",
    "To Do",
    "In Progress",
    "Completed",
    "Blocked",
    "Due Today",
    "Overdue",
  ];
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    allowedStatuses.includes(initialStatus as StatusFilter)
      ? (initialStatus as StatusFilter)
      : "All",
  );
  const allowedProjects = ["All", ...teamProjects.map((project) => project.name)];
  const [projectFilter, setProjectFilter] = useState(
    allowedProjects.includes(initialProject) ? initialProject : "All",
  );
  const [sort, setSort] = useState<SortOption>("recent");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<TaskDraft | undefined>();
  const [viewingTask, setViewingTask] = useState<TaskRecord | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<TaskRecord | null>(null);
  const [operationError, setOperationError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks
      .filter((task) => task.projectId === activeProject.id)
      .filter((task) => {
        const matchesQuery =
          !normalizedQuery ||
          [task.title, task.description, task.project, task.assignees.join(" ")].some((value) =>
            value.toLowerCase().includes(normalizedQuery),
          );
        const displayStatus = getTaskDisplayStatus(task, new Date(now));
        const effectiveStatus = getEffectiveTaskStatus(task, new Date(now));
        const matchesStatus =
          statusFilter === "All" ||
          effectiveStatus === statusFilter ||
          displayStatus === statusFilter;
        const matchesProject =
          projectFilter === "All" ||
          projects.find((project) => project.id === task.projectId)?.name === projectFilter;
        return matchesQuery && matchesStatus && matchesProject;
      })
      .sort((first, second) => {
        if (sort === "name") return first.title.localeCompare(second.title);
        if (sort === "due")
          return getTaskSortDateTime(first).localeCompare(getTaskSortDateTime(second));
        return second.updatedAt.localeCompare(first.updatedAt);
      });
  }, [activeProject.id, now, projectFilter, projects, query, sort, statusFilter, tasks]);

  function openCreateForm() {
    setEditingId(null);
    setEditingDraft(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(task: TaskRecord) {
    const { id, createdAt, updatedAt, ...taskDraft } = task;
    void id;
    void createdAt;
    void updatedAt;
    setEditingId(task.id);
    setEditingDraft({ ...taskDraft, status: getEffectiveTaskStatus(task) });
    setIsFormOpen(true);
  }

  function editViewedTask() {
    if (!viewingTask) return;
    const task = viewingTask;
    setViewingTask(null);
    openEditForm(task);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setEditingDraft(undefined);
  }

  function submitTask(cleanDraft: TaskDraft) {
    const result = editingId === null ? createTask(cleanDraft) : updateTask(editingId, cleanDraft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    closeForm();
  }

  function changeTaskStatus(task: TaskRecord, status: TaskStatus) {
    const { id, createdAt, updatedAt, ...taskDraft } = task;
    void createdAt;
    void updatedAt;
    const result = updateTask(id, { ...taskDraft, status });
    if (!result.ok) setOperationError(result.message);
  }

  function deleteTask(task: TaskRecord) {
    const result = removeTask(task.id);
    if (!result.ok) return setOperationError(result.message);
    setTaskToDelete(null);
  }

  function resetTasks() {
    if (!window.confirm("Restore the original demo tasks?")) return;
    resetTaskData();
    setQuery("");
    setStatusFilter("All");
    setProjectFilter("All");
  }

  function filterByMetric(label: string) {
    const nextStatus: StatusFilter =
      label === "All Tasks" ? "All" : label === "Overdue" ? "Overdue" : (label as StatusFilter);
    setStatusFilter(nextStatus);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (projectFilter !== "All") params.set("project", projectFilter);
    params.set("status", nextStatus);
    router.replace(`/tasks?${params.toString()}`);
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Tasks"
        description="Plan, prioritize and track everything your team is working on."
        actionLabel={canCreateTask ? "Create Task" : undefined}
        onAction={canCreateTask ? openCreateForm : undefined}
      />

      <MetricsGrid
        metrics={createTaskMetrics(
          tasks.filter((task) => task.projectId === activeProject.id),
          new Date(now),
        )}
        label="Task statistics"
        onMetricClick={(metric) => filterByMetric(metric.label)}
      />

      <section className={`${ui.card} ${s.taskPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search tasks</span>
            <input
              className={ui.searchInput}
              placeholder="Search tasks..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <div className={ui.filterGroup}>
            <CustomSelect
              value={statusFilter}
              options={filterOptions}
              onChange={(value) => setStatusFilter(value as StatusFilter)}
              ariaLabel="Filter by status"
            />
            <CustomSelect
              value={projectFilter}
              options={[
                { value: "All", label: "All projects" },
                ...teamProjects.map((project) => ({ value: project.name, label: project.name })),
              ]}
              onChange={setProjectFilter}
              ariaLabel="Filter by project"
            />
            <CustomSelect
              value={sort}
              options={sortOptions}
              onChange={(value) => setSort(value as SortOption)}
              ariaLabel="Sort tasks"
            />
            <button className={ui.emptyButton} type="button" onClick={resetTasks}>
              Reset demo
            </button>
          </div>
        </div>

        <div className={s.resultSummary}>
          {visibleTasks.length} tasks in {activeProject.name}
        </div>
        <div className={s.tableHeader} aria-hidden="true">
          <span>Task</span>
          <span>Project</span>
          <span>Status</span>
          <span>Assignee</span>
          <span>Timing</span>
          <span>Actions</span>
        </div>

        <div className={s.taskList}>
          {visibleTasks.map((task) => {
            const isCurrentMemberAssigned = Boolean(
              currentMember && task.assigneeIds.includes(currentMember.id),
            );
            const canEditTask = taskflowPermissions.canEditTask(
              activePermission,
              isCurrentMemberAssigned,
            );
            const canDeleteTask = taskflowPermissions.canDeleteTask(activePermission);
            const displayStatus = getTaskDisplayStatus(task, new Date(now));
            const effectiveStatus = getEffectiveTaskStatus(task, new Date(now));
            const deadlineState = getTaskDeadlineState(task, new Date(now));
            return (
              <article
                className={s.taskRow}
                key={task.id}
                role="button"
                tabIndex={0}
                onClick={() => setViewingTask(task)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setViewingTask(task);
                  }
                }}
              >
                <div className={s.taskMain}>
                  <div>
                    <h2>{task.title}</h2>
                    <p>{task.description}</p>
                  </div>
                </div>
                <p className={s.project}>
                  {task.project}
                  <span className={`${s.priority} ${priorityClass[task.priority]}`}>
                    {task.priority}
                  </span>
                </p>
                <div className={s.statusControl}>
                  <CustomSelect
                    className={`${taskStatusClassNames[effectiveStatus]} ${s.statusSelect}`}
                    value={effectiveStatus}
                    options={taskStatusOptions}
                    onChange={(value) => changeTaskStatus(task, value as TaskStatus)}
                    ariaLabel={`Change status for ${task.title}`}
                    compact
                    color={taskStatusTextColors[effectiveStatus]}
                  />
                  {displayStatus === "Due Today" || displayStatus === "Overdue" ? (
                    <span
                      className={`${s.deadlineBadge} ${displayStatus === "Overdue" ? s.deadlineOverdue : ""}`}
                    >
                      {displayStatus}
                    </span>
                  ) : null}
                </div>
                <div className={s.assigneeStack} aria-label={task.assignees.join(", ")}>
                  {task.assignees.slice(0, 3).map((assignee, index) => (
                    <span
                      className={`${ui.avatar} ${s.assignee}`}
                      style={{ zIndex: 3 - index }}
                      key={assignee}
                    >
                      {assignee}
                    </span>
                  ))}
                  {task.assignees.length > 3 ? (
                    <span className={`${ui.avatar} ${s.assignee}`}>
                      +{task.assignees.length - 3}
                    </span>
                  ) : null}
                </div>
                <time
                  className={`${s.dueDate} ${deadlineState === "Overdue" ? s.overdueDate : ""}`}
                  dateTime={getTaskSortDateTime(task)}
                >
                  {formatTaskSchedule(task)}
                </time>
                <div className={s.rowActions} onClick={(event) => event.stopPropagation()}>
                  {canEditTask ? (
                    <button type="button" onClick={() => openEditForm(task)}>
                      Edit
                    </button>
                  ) : null}
                  {canDeleteTask ? (
                    <button
                      className={s.deleteButton}
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                    >
                      Delete
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
          {visibleTasks.length === 0 ? (
            <EmptyState
              title="No tasks found"
              description="Change your filters or create a new task."
              actionLabel={canCreateTask ? "Create task" : undefined}
              onAction={canCreateTask ? openCreateForm : undefined}
            />
          ) : null}
        </div>
      </section>

      {isFormOpen ? (
        <TaskFormModal
          isOpen
          projects={teamProjects}
          initialValue={editingDraft}
          mode={editingId === null ? "create" : "edit"}
          onClose={closeForm}
          onSubmit={submitTask}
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
      {taskToDelete ? (
        <ConfirmModal
          title="Delete task?"
          description={`“${taskToDelete.title}” will be permanently removed. This action cannot be undone.`}
          confirmLabel="Delete task"
          onCancel={() => setTaskToDelete(null)}
          onConfirm={() => deleteTask(taskToDelete)}
        />
      ) : null}
    </main>
  );
}
