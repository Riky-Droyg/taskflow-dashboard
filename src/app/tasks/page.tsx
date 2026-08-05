import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const tasks = [
  { id: 1, title: "Design landing page for marketing site", project: "Marketing Website", status: "Due Today", assignee: "AK", due: "Today" },
  { id: 2, title: "Implement authentication flow", project: "TaskFlow Dashboard", status: "In Progress", assignee: "OB", due: "May 14" },
  { id: 3, title: "Fix mobile responsive issues", project: "TaskFlow App", status: "Completed", assignee: "MS", due: "May 12" },
  { id: 4, title: "Create UI kit for the project", project: "Design System", status: "To Do", assignee: "IL", due: "May 18" },
  { id: 5, title: "Prepare analytics dashboard", project: "Admin Panel", status: "Blocked", assignee: "ND", due: "May 20" },
];

const statusClass: Record<string, string> = {
  "Due Today": ui.statusBlocked,
  "In Progress": ui.statusProgress,
  Completed: ui.statusCompleted,
  "To Do": ui.statusTodo,
  Blocked: ui.statusBlocked,
};

export default function TasksPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Tasks"
        description="Plan, prioritize and track everything your team is working on."
        actionLabel="Create Task"
      />

      <section className={ui.metricsGrid} aria-label="Task statistics">
        {[
          ["24", "All Tasks", "24", ui.metricIconPrimary],
          ["8", "In Progress", "8", ui.metricIconWarning],
          ["12", "Completed", "12", ui.metricIconSuccess],
          ["4", "Overdue", "4", ui.metricIconDanger],
        ].map(([value, label, icon, iconClass]) => (
          <article className={ui.metricCard} key={label}>
            <span className={`${ui.metricIcon} ${iconClass}`}>{icon}</span>
            <div>
              <p className={ui.metricValue}>{value}</p>
              <p className={ui.metricLabel}>{label}</p>
            </div>
          </article>
        ))}
      </section>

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
