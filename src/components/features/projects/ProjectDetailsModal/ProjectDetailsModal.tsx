"use client";

import { useEffect } from "react";
import type { ServerProject } from "@/types/server-project";
import s from "./ProjectDetailsModal.module.css";
import { useDialogFocusTrap } from "@/components/ui/Dialog/useDialogFocusTrap";

export default function ProjectDetailsModal({
  project,
  onClose,
  onEdit,
  onViewTasks,
  onViewTeam,
  canEdit = true,
}: {
  project: ServerProject;
  onClose: () => void;
  onEdit: () => void;
  onViewTasks: () => void;
  onViewTeam: () => void;
  canEdit?: boolean;
}) {
  const dialogRef = useDialogFocusTrap<HTMLElement>();
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
    };
  }, [onClose]);

  return (
    <div
      className={s.backdrop}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        ref={dialogRef}
        className={s.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-details-title"
      >
        <header>
          <div>
            <span>Project details</span>
            <h2 id="project-details-title">{project.name}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className={s.content}>
          <p className={s.description}>{project.description}</p>
          <div className={s.progressHeading}>
            <span>Project progress</span>
            <strong>{project.progress}%</strong>
          </div>
          <div className={s.progressTrack}>
            <div style={{ width: `${project.progress}%` }} />
          </div>
          <dl className={s.details}>
            <div>
              <dt>Tasks</dt>
              <dd>
                {project.completedTasks} / {project.totalTasks}
              </dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>
                {project.startDate && project.endDate
                  ? `${project.startDate} — ${project.endDate}`
                  : "No dates"}
              </dd>
            </div>
            <div className={s.members}>
              <dt>Members</dt>
              <dd>
                {project.members.map((member) => (
                  <span key={member.id} title={member.name}>
                    {member.initials}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{project.progress === 100 ? "Completed" : "Active"}</dd>
            </div>
          </dl>
        </div>
        <footer>
          <button className={s.closeButton} type="button" onClick={onClose}>
            Close
          </button>
          <button className={s.tasksButton} type="button" onClick={onViewTasks}>
            View project tasks
          </button>
          <button className={s.tasksButton} type="button" onClick={onViewTeam}>
            View project team
          </button>
          {canEdit ? (
            <button className={s.editButton} type="button" onClick={onEdit}>
              Edit project
            </button>
          ) : null}
        </footer>
      </section>
    </div>
  );
}
