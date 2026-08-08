"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import TaskFormModal from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { useTeam } from "@/components/providers/TeamProvider";
import { localTaskRepository } from "@/lib/tasks/task-repository";
import {
  createTaskMetrics,
  formatTaskSchedule,
  getEffectiveTaskStatus,
  getTaskDeadlineState,
  getTaskDisplayStatus,
  getTaskSortDateTime,
} from "@/lib/tasks/task-utils";
import type { ProjectRecord, TaskDraft, TaskDisplayStatus, TaskPriority, TaskRecord, TaskStatus } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

type StatusFilter = "All" | TaskStatus | "Due Today" | "Overdue";
type SortOption = "recent" | "due" | "name";

const taskStatusOptions = ["To Do", "In Progress", "Completed", "Blocked"].map((value) => ({ value, label: value }));
const filterOptions = ["All", "To Do", "In Progress", "Completed", "Blocked", "Due Today", "Overdue"].map((value) => ({ value, label: value === "All" ? "All statuses" : value }));
const sortOptions = [{ value: "recent", label: "Recently updated" }, { value: "due", label: "Due date" }, { value: "name", label: "Task name" }];

const statusClass: Record<TaskDisplayStatus, string> = {
  "Due Today": s.statusDueToday,
  Overdue: s.statusOverdue,
  "In Progress": ui.statusProgress,
  Completed: ui.statusCompleted,
  "To Do": ui.statusTodo,
  Blocked: ui.statusBlocked,
};

const priorityClass: Record<TaskPriority, string> = {
  Low: s.priorityLow,
  Medium: s.priorityMedium,
  High: s.priorityHigh,
};

const statusTextColors: Record<TaskStatus, string> = {
  "To Do": "#4f46e5",
  "In Progress": "#b7791f",
  Completed: "#15803d",
  Blocked: "#dc2626",
};

interface TasksWorkspaceProps {
  initialTasks: TaskRecord[];
  projects: ProjectRecord[];
  initialQuery?: string;
  initialStatus?: string;
  initialProject?: string;
}

export default function TasksWorkspace({ initialTasks, projects, initialQuery = "", initialStatus = "All", initialProject = "All" }: TasksWorkspaceProps) {
  const { activeTeam } = useTeam();
  const teamProjects = useMemo(() => projects.filter((project) => project.teamId === activeTeam.id), [activeTeam.id, projects]);
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState(initialQuery);
  const allowedStatuses: StatusFilter[] = ["All", "To Do", "In Progress", "Completed", "Blocked", "Due Today", "Overdue"];
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(allowedStatuses.includes(initialStatus as StatusFilter) ? initialStatus as StatusFilter : "All");
  const allowedProjects = ["All", ...teamProjects.map((project) => project.name)];
  const [projectFilter, setProjectFilter] = useState(allowedProjects.includes(initialProject) ? initialProject : "All");
  const [sort, setSort] = useState<SortOption>("recent");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<TaskDraft | undefined>();
  const [viewingTask, setViewingTask] = useState<TaskRecord | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<TaskRecord | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    localTaskRepository.list(initialTasks).then(setTasks);
  }, [initialTasks]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks.filter((task) => teamProjects.some((project) => project.name === task.project))
      .filter((task) => {
        const matchesQuery = !normalizedQuery || [task.title, task.description, task.project, task.assignees.join(" ")]
          .some((value) => value.toLowerCase().includes(normalizedQuery));
        const displayStatus = getTaskDisplayStatus(task, new Date(now));
        const effectiveStatus = getEffectiveTaskStatus(task, new Date(now));
        const matchesStatus = statusFilter === "All" || effectiveStatus === statusFilter || displayStatus === statusFilter;
        const matchesProject = projectFilter === "All" || task.project === projectFilter;
        return matchesQuery && matchesStatus && matchesProject;
      })
      .sort((first, second) => {
        if (sort === "name") return first.title.localeCompare(second.title);
        if (sort === "due") return getTaskSortDateTime(first).localeCompare(getTaskSortDateTime(second));
        return second.updatedAt.localeCompare(first.updatedAt);
      });
  }, [now, projectFilter, query, sort, statusFilter, tasks, teamProjects]);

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

  async function submitTask(cleanDraft: TaskDraft) {
    const updatedTasks = editingId === null
      ? await localTaskRepository.create(cleanDraft, tasks)
      : await localTaskRepository.update(editingId, cleanDraft, tasks);
    setTasks(updatedTasks);
    closeForm();
  }

  async function changeTaskStatus(task: TaskRecord, status: TaskStatus) {
    const { id, createdAt, updatedAt, ...taskDraft } = task;
    void createdAt;
    void updatedAt;
    setTasks(await localTaskRepository.update(id, { ...taskDraft, status }, tasks));
  }

  async function deleteTask(task: TaskRecord) {
    setTasks(await localTaskRepository.remove(task.id, tasks));
    setTaskToDelete(null);
  }

  async function resetTasks() {
    if (!window.confirm("Restore the original demo tasks?")) return;
    setTasks(await localTaskRepository.reset(initialTasks));
    setQuery("");
    setStatusFilter("All");
    setProjectFilter("All");
  }

  function filterByMetric(label: string) {
    const nextStatus: StatusFilter = label === "All Tasks" ? "All" : label === "Overdue" ? "Overdue" : label as StatusFilter;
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
        actionLabel="Create Task"
        onAction={openCreateForm}
      />

      <MetricsGrid metrics={createTaskMetrics(tasks.filter((task) => teamProjects.some((project) => project.name === task.project)), new Date(now))} label="Task statistics" onMetricClick={(metric) => filterByMetric(metric.label)} />

      <section className={`${ui.card} ${s.taskPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search tasks</span>
            <input className={ui.searchInput} placeholder="Search tasks..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>

          <div className={ui.filterGroup}>
            <CustomSelect value={statusFilter} options={filterOptions} onChange={(value) => setStatusFilter(value as StatusFilter)} ariaLabel="Filter by status" />
            <CustomSelect value={projectFilter} options={[{ value: "All", label: "All projects" }, ...teamProjects.map((project) => ({ value: project.name, label: project.name }))]} onChange={setProjectFilter} ariaLabel="Filter by project" />
            <CustomSelect value={sort} options={sortOptions} onChange={(value) => setSort(value as SortOption)} ariaLabel="Sort tasks" />
            <button className={ui.emptyButton} type="button" onClick={resetTasks}>Reset demo</button>
          </div>
        </div>

        <div className={s.resultSummary}>{visibleTasks.length} tasks in {activeTeam.name}</div>
        <div className={s.tableHeader} aria-hidden="true">
          <span>Task</span><span>Project</span><span>Status</span><span>Assignee</span><span>Timing</span><span>Actions</span>
        </div>

        <div className={s.taskList}>
          {visibleTasks.map((task) => {
            const displayStatus = getTaskDisplayStatus(task, new Date(now));
            const effectiveStatus = getEffectiveTaskStatus(task, new Date(now));
            const deadlineState = getTaskDeadlineState(task, new Date(now));
            return (
              <article className={s.taskRow} key={task.id} role="button" tabIndex={0} onClick={() => setViewingTask(task)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setViewingTask(task); } }}>
                <div className={s.taskMain}>
                  <div><h2>{task.title}</h2><p>{task.description}</p></div>
                </div>
                <p className={s.project}>{task.project}<span className={`${s.priority} ${priorityClass[task.priority]}`}>{task.priority}</span></p>
                <div className={s.statusControl}>
                  <CustomSelect
                    className={`${statusClass[effectiveStatus]} ${s.statusSelect}`}
                    value={effectiveStatus}
                    options={taskStatusOptions}
                    onChange={(value) => changeTaskStatus(task, value as TaskStatus)}
                    ariaLabel={`Change status for ${task.title}`}
                    compact
                    color={statusTextColors[effectiveStatus]}
                  />
                  {displayStatus === "Due Today" || displayStatus === "Overdue" ? <span className={`${s.deadlineBadge} ${displayStatus === "Overdue" ? s.deadlineOverdue : ""}`}>{displayStatus}</span> : null}
                </div>
                <div className={s.assigneeStack} aria-label={task.assignees.join(", ")}>{task.assignees.slice(0, 3).map((assignee, index) => <span className={`${ui.avatar} ${s.assignee}`} style={{ zIndex: 3 - index }} key={assignee}>{assignee}</span>)}{task.assignees.length > 3 ? <span className={`${ui.avatar} ${s.assignee}`}>+{task.assignees.length - 3}</span> : null}</div>
                <time className={`${s.dueDate} ${deadlineState === "Overdue" ? s.overdueDate : ""}`} dateTime={getTaskSortDateTime(task)}>{formatTaskSchedule(task)}</time>
                <div className={s.rowActions} onClick={(event) => event.stopPropagation()}>
                  <button type="button" onClick={() => openEditForm(task)}>Edit</button>
                  <button className={s.deleteButton} type="button" onClick={() => setTaskToDelete(task)}>Delete</button>
                </div>
              </article>
            );
          })}
          {visibleTasks.length === 0 ? <div className={s.emptyState}><strong>No tasks found</strong><p>Change your filters or create a new task.</p></div> : null}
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
        />
      ) : null}
      {viewingTask ? <TaskDetailsModal task={viewingTask} onClose={() => setViewingTask(null)} onEdit={editViewedTask} /> : null}
      {taskToDelete ? <ConfirmModal title="Delete task?" description={`“${taskToDelete.title}” will be permanently removed. This action cannot be undone.`} confirmLabel="Delete task" onCancel={() => setTaskToDelete(null)} onConfirm={() => deleteTask(taskToDelete)} /> : null}
    </main>
  );
}
