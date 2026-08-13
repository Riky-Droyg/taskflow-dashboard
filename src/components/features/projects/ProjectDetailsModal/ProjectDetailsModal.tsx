"use client";

import { useEffect } from "react";
import { formatProjectDuration } from "@/lib/projects/project-utils";
import type { ProjectRecord } from "@/types/taskflow";
import { useTaskflow } from "@/components/providers/TeamProvider";
import s from "./ProjectDetailsModal.module.css";

export default function ProjectDetailsModal({
  project,
  onClose,
  onEdit,
  onViewTasks,
  canEdit = true,
}: {
  project: ProjectRecord;
  onClose: () => void;
  onEdit: () => void;
  onViewTasks: () => void;
  canEdit?: boolean;
}) {
  const { projectMemberships, members } = useTaskflow();
  const memberIds = projectMemberships
    .filter((membership) => membership.projectId === project.id)
    .map((membership) => membership.memberId);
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
              <dd>{project.tasks}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{formatProjectDuration(project)}</dd>
            </div>
            <div className={s.members}>
              <dt>Members</dt>
              <dd>
                {memberIds.map((memberId) => (
                  <span key={memberId}>
                    {members.find((member) => member.id === memberId)?.initials ?? "?"}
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
