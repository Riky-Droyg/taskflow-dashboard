"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import TaskFormModal from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { EmptyState, InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import {
  default as TaskStatusBadge,
  taskStatusClassNames,
  taskStatusTextColors,
} from "@/components/features/tasks/TaskStatusBadge/TaskStatusBadge";
import { createTaskMetrics, formatTaskSchedule, getTaskSortDateTime } from "@/lib/tasks/task-utils";
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
  updateTaskStatusAction,
} from "@/server/actions/task-actions";
import type { TaskPriority, TaskStatus } from "@/types/taskflow";
import type { ServerTask, ServerTaskDraft, ServerTaskProject } from "@/types/server-task";
import { setActiveProjectAction } from "@/server/actions/active-project-actions";
import { loadMoreTasksAction } from "@/server/actions/pagination-actions";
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

export default function TasksWorkspace({
  initialTasks,
  initialNextCursor,
  projects,
  currentUserId,
  initialQuery = "",
  initialStatus = "All",
  initialProject = "All",
}: {
  initialTasks: ServerTask[];
  initialNextCursor: string | null;
  projects: ServerTaskProject[];
  currentUserId: string;
  initialQuery?: string;
  initialStatus?: string;
  initialProject?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [tasks, setTasks] = useState(initialTasks);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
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
  const [projectFilter, setProjectFilter] = useState(
    projects.some(({ id }) => id === initialProject) ? initialProject : "All",
  );
  const [sort, setSort] = useState<SortOption>("recent");
  const [editing, setEditing] = useState<ServerTask | "new" | null>(null);
  const [viewing, setViewing] = useState<ServerTask | null>(null);
  const [deleting, setDeleting] = useState<ServerTask | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    void setActiveProjectAction(initialProject);
  }, [initialProject]);

  function replaceParams(changes: Record<string, string>) {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === "All") params.delete(key);
      else params.set(key, value);
    }
    router.replace(`/tasks${params.size ? `?${params}` : ""}`);
  }

  function changeProject(value: string) {
    setProjectFilter(value);
    startTransition(async () => {
      const result = await setActiveProjectAction(value);
      if (!result.success) return setError(result.error.message);
      const params = new URLSearchParams(window.location.search);
      params.set("project", value);
      router.push(`/tasks?${params}`);
    });
  }

  const visibleTasks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tasks
      .filter(
        (task) =>
          !normalized ||
          [
            task.title,
            task.description,
            task.project,
            ...task.assignees.map(({ name }) => name),
          ].some((value) => value.toLowerCase().includes(normalized)),
      )
      .filter(
        (task) =>
          statusFilter === "All" ||
          task.effectiveStatus === statusFilter ||
          task.displayStatus === statusFilter,
      )
      .filter((task) => projectFilter === "All" || task.projectId === projectFilter)
      .sort((a, b) =>
        sort === "name"
          ? a.title.localeCompare(b.title)
          : sort === "due"
            ? getTaskSortDateTime(a).localeCompare(getTaskSortDateTime(b))
            : b.updatedAt.localeCompare(a.updatedAt),
      );
  }, [projectFilter, query, sort, statusFilter, tasks]);
  const projectFor = (task: ServerTask) => projects.find(({ id }) => id === task.projectId);
  const canCreate = projects.some(({ permission }) => permission !== "executor");
  const canEdit = (task: ServerTask) =>
    projectFor(task)?.permission !== "executor" || task.assigneeIds.includes(currentUserId);
  const canDelete = (task: ServerTask) => projectFor(task)?.permission !== "executor";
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
    complete: () => void,
  ) {
    setError("");
    startTransition(async () => {
      const result = await operation();
      if (!result.success) return setError(result.error?.message ?? "Task operation failed.");
      complete();
      router.refresh();
    });
  }
  function filterByMetric(label: string) {
    const next = label === "All Tasks" ? "All" : (label as StatusFilter);
    setStatusFilter(next);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (projectFilter !== "All") params.set("project", projectFilter);
    params.set("status", next);
    router.replace(`/tasks?${params}`);
  }

  function loadMore() {
    if (!nextCursor) return;
    setError("");
    startTransition(async () => {
      const result = await loadMoreTasksAction(nextCursor);
      if (!result.success) return setError(result.error.message);
      setTasks((current) => {
        const known = new Set(current.map(({ id }) => id));
        return [...current, ...result.data.items.filter(({ id }) => !known.has(id))];
      });
      setNextCursor(result.data.nextCursor);
    });
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Tasks"
        showTitle={false}
        description="Plan, prioritize and track everything your team is working on."
        actionLabel={canCreate ? "Create Task" : undefined}
        onAction={canCreate ? () => setEditing("new") : undefined}
      />
      <MetricsGrid
        metrics={createTaskMetrics(
          projectFilter === "All"
            ? tasks
            : tasks.filter(({ projectId }) => projectId === projectFilter),
        )}
        label="Task statistics"
        onMetricClick={(metric) => filterByMetric(metric.label)}
      />
      <InlineError message={error} />
      <section className={`${ui.card} ${s.taskPanel}`} aria-busy={pending}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search tasks</span>
            <input
              className={ui.searchInput}
              placeholder="Search tasks..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onBlur={() => replaceParams({ q: query.trim() })}
            />
          </label>
          <div className={ui.filterGroup}>
            <CustomSelect
              value={statusFilter}
              options={filterOptions}
              onChange={(value) => {
                setStatusFilter(value as StatusFilter);
                replaceParams({ status: value });
              }}
              ariaLabel="Filter by status"
            />
            <CustomSelect
              value={projectFilter}
              options={[
                { value: "All", label: "All projects" },
                ...projects.map(({ id, name }) => ({ value: id, label: name })),
              ]}
              onChange={changeProject}
              ariaLabel="Filter by project"
            />
            <CustomSelect
              value={sort}
              options={sortOptions}
              onChange={(value) => setSort(value as SortOption)}
              ariaLabel="Sort tasks"
            />
          </div>
        </div>
        <div className={s.resultSummary}>{visibleTasks.length} tasks</div>
        <div className={s.tableHeader} aria-hidden="true">
          <span>Task</span>
          <span>Project</span>
          <span>Status</span>
          <span>Assignee</span>
          <span>Timing</span>
          <span>Actions</span>
        </div>
        <div className={s.taskList}>
          {visibleTasks.map((task) => (
            <article
              className={s.taskRow}
              key={task.id}
              role="button"
              tabIndex={0}
              onClick={() => setViewing(task)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setViewing(task);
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
              <div className={s.statusControl} onClick={(event) => event.stopPropagation()}>
                {canEdit(task) ? (
                  <CustomSelect
                    className={`${taskStatusClassNames[task.effectiveStatus]} ${s.statusSelect}`}
                    value={task.effectiveStatus}
                    options={taskStatusOptions}
                    onChange={(value) =>
                      run(
                        () => updateTaskStatusAction(task.id, value as TaskStatus, task.updatedAt),
                        () => {},
                      )
                    }
                    ariaLabel={`Change status for ${task.title}`}
                    compact
                    color={taskStatusTextColors[task.effectiveStatus]}
                  />
                ) : (
                  <TaskStatusBadge status={task.effectiveStatus} />
                )}
                {task.displayStatus === "Due Today" || task.displayStatus === "Overdue" ? (
                  <span className={`${s.deadlineBadge} ${task.isOverdue ? s.deadlineOverdue : ""}`}>
                    {task.displayStatus}
                  </span>
                ) : null}
              </div>
              <div
                className={s.assigneeStack}
                aria-label={task.assignees.map(({ name }) => name).join(", ")}
              >
                {task.assignees.slice(0, 3).map((member, index) => (
                  <span
                    className={`${ui.avatar} ${s.assignee}`}
                    style={{ zIndex: 3 - index }}
                    key={member.id}
                  >
                    {member.initials}
                  </span>
                ))}
                {task.assignees.length > 3 ? (
                  <span className={`${ui.avatar} ${s.assignee}`}>+{task.assignees.length - 3}</span>
                ) : null}
              </div>
              <time
                className={`${s.dueDate} ${task.isOverdue ? s.overdueDate : ""}`}
                dateTime={getTaskSortDateTime(task)}
              >
                {formatTaskSchedule(task)}
              </time>
              <div className={s.rowActions} onClick={(event) => event.stopPropagation()}>
                {canEdit(task) ? (
                  <button type="button" onClick={() => setEditing(task)}>
                    Edit
                  </button>
                ) : null}
                {canDelete(task) ? (
                  <button
                    className={s.deleteButton}
                    type="button"
                    onClick={() => setDeleting(task)}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </article>
          ))}
          {!visibleTasks.length ? (
            <EmptyState
              title="No tasks found"
              description="Change your filters or create a new task."
              actionLabel={canCreate ? "Create task" : undefined}
              onAction={canCreate ? () => setEditing("new") : undefined}
            />
          ) : null}
        </div>
        {nextCursor ? (
          <div className={s.paginationRow}>
            <button className={ui.emptyButton} type="button" onClick={loadMore} disabled={pending}>
              {pending ? "Loading…" : "Load more tasks"}
            </button>
          </div>
        ) : null}
      </section>
      {editing ? (
        <TaskFormModal
          isOpen
          projects={projects.filter(
            ({ permission }) => permission !== "executor" || editing !== "new",
          )}
          initialValue={editing === "new" ? undefined : draft(editing)}
          mode={editing === "new" ? "create" : "edit"}
          onClose={() => setEditing(null)}
          onSubmit={(value) =>
            run(
              () =>
                editing === "new"
                  ? createTaskAction(value)
                  : updateTaskAction(editing.id, value, editing.updatedAt),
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
      {deleting ? (
        <ConfirmModal
          title="Delete task?"
          description={`“${deleting.title}” will be permanently removed.`}
          confirmLabel="Delete task"
          onCancel={() => setDeleting(null)}
          onConfirm={() =>
            run(
              () => deleteTaskAction(deleting.id),
              () => setDeleting(null),
            )
          }
        />
      ) : null}
    </main>
  );
}
