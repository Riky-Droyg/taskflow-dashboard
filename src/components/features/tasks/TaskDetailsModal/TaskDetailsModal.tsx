"use client";

import { useEffect } from "react";
import { formatTaskSchedule, getEffectiveTaskStatus, getTaskDeadlineState } from "@/lib/tasks/task-utils";
import type { TaskPriority, TaskRecord, TaskStatus } from "@/types/taskflow";
import s from "./TaskDetailsModal.module.css";

const statusClass: Record<TaskStatus, string> = {
  "To Do": s.statusTodo,
  "In Progress": s.statusProgress,
  Completed: s.statusCompleted,
  Blocked: s.statusBlocked,
};

const priorityClass: Record<TaskPriority, string> = {
  Low: s.priorityLow,
  Medium: s.priorityMedium,
  High: s.priorityHigh,
};

interface TaskDetailsModalProps {
  task: TaskRecord;
  onClose: () => void;
  onEdit: () => void;
}

export default function TaskDetailsModal({ task, onClose, onEdit }: TaskDetailsModalProps) {
  const deadlineState = getTaskDeadlineState(task);
  const effectiveStatus = getEffectiveTaskStatus(task);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  return (
    <div className={s.backdrop} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={s.modal} role="dialog" aria-modal="true" aria-labelledby="task-details-title">
        <header className={s.header}>
          <div><span className={s.eyebrow}>Task details</span><h2 id="task-details-title">{task.title}</h2></div>
          <button className={s.closeButton} type="button" onClick={onClose} aria-label="Close">×</button>
        </header>

        <div className={s.content}>
          <p className={s.description}>{task.description || "No description provided."}</p>
          <dl className={s.detailsGrid}>
            <div><dt>Project</dt><dd>{task.project}</dd></div>
            <div><dt>Status</dt><dd><span className={`${s.badge} ${statusClass[effectiveStatus]}`}>{effectiveStatus}</span></dd></div>
            <div><dt>Priority</dt><dd><span className={`${s.badge} ${priorityClass[task.priority]}`}>{task.priority}</span></dd></div>
            <div><dt>Assignees</dt><dd className={s.assignees}>{task.assignees.map((assignee) => <span className={s.avatar} key={assignee}>{assignee}</span>)}</dd></div>
            <div><dt>{task.timeMode === "deadline" ? "Deadline" : "Duration"}</dt><dd className={deadlineState === "Overdue" ? s.overdue : ""}>{formatTaskSchedule(task)}</dd></div>
            <div><dt>Timing type</dt><dd>{task.timeMode === "deadline" ? "Deadline" : "Duration"}</dd></div>
          </dl>
        </div>

        <footer className={s.footer}>
          <button className={s.cancelButton} type="button" onClick={onClose}>Close</button>
          <button className={s.editButton} type="button" onClick={onEdit}>Edit task</button>
        </footer>
      </section>
    </div>
  );
}
