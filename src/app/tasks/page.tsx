import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import { getTasksPageData } from "@/lib/data/taskflow";
import type { TaskStatus } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const statusClass: Record<TaskStatus, string> = {
  "Due Today": ui.statusBlocked,
  "In Progress": ui.statusProgress,
  Completed: ui.statusCompleted,
  "To Do": ui.statusTodo,
  Blocked: ui.statusBlocked,
};

export default async function TasksPage() {
  const { metrics, tasks } = await getTasksPageData();

  return (
    <main className={ui.page}>
      <PageHeader
        title="Tasks"
        description="Plan, prioritize and track everything your team is working on."
        actionLabel="Create Task"
      />

      <MetricsGrid metrics={metrics} label="Task statistics" />

      <section className={`${ui.card} ${s.taskPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search tasks</span>
            <input className={ui.searchInput} placeholder="Search tasks..." />
          </label>

          <div className={ui.filterGroup}>
            <select className={ui.selectControl} defaultValue="all" aria-label="Filter by status">
              <option value="all">All statuses</option>
              <option value="todo">To Do</option>
              <option value="progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <select className={ui.selectControl} defaultValue="recent" aria-label="Sort tasks">
              <option value="recent">Recently updated</option>
              <option value="due">Due date</option>
              <option value="name">Task name</option>
            </select>
          </div>
        </div>

        <div className={s.tableHeader} aria-hidden="true">
          <span>Task</span>
          <span>Project</span>
          <span>Status</span>
          <span>Assignee</span>
          <span>Due date</span>
        </div>

        <div className={s.taskList}>
          {tasks.map((task) => (
            <article className={s.taskRow} key={task.id}>
              <div className={s.taskMain}>
                <span className={s.checkbox} aria-hidden="true" />
                <h2>{task.title}</h2>
              </div>
              <p className={s.project}>{task.project}</p>
              <div><span className={`${ui.status} ${statusClass[task.status]}`}>{task.status}</span></div>
              <div className={`${ui.avatar} ${s.assignee}`}>{task.assignee}</div>
              <time className={s.dueDate}>{task.due}</time>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
