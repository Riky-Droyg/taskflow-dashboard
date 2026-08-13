"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ProjectDraft, ProjectRecord } from "@/types/taskflow";
import s from "./ProjectFormModal.module.css";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";

const tones: ProjectDraft["tone"][] = ["purple", "orange", "green", "blue", "rose", "cyan"];
const emptyProject: ProjectDraft = {
  name: "",
  description: "",
  progress: 0,
  tasks: "0 / 0",
  startDate: "",
  endDate: "",
  initials: [],
  tone: "purple",
  status: "active",
};

export interface ProjectFormModalProps {
  project?: ProjectRecord;
  onClose: () => void;
  onSubmit: (project: ProjectDraft) => void;
  onDelete?: () => void;
  onArchive?: () => void;
  operationError?: string;
}

export default function ProjectFormModal({
  project,
  onClose,
  onSubmit,
  onDelete,
  onArchive,
  operationError,
}: ProjectFormModalProps) {
  const [draft, setDraft] = useState<ProjectDraft>(() => {
    if (!project) return emptyProject;
    const { id, ...value } = project;
    void id;
    return value;
  });
  const [error, setError] = useState("");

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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.description.trim()) {
      setError("Name and description are required.");
      return;
    }
    if ((draft.startDate && !draft.endDate) || (!draft.startDate && draft.endDate)) {
      setError("Select both project start and end dates, or leave both empty.");
      return;
    }
    if (draft.startDate && draft.endDate < draft.startDate) {
      setError("Project end date must be the same as or later than its start date.");
      return;
    }
    onSubmit({ ...draft, name: draft.name.trim(), description: draft.description.trim() });
  }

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
        aria-labelledby="project-modal-title"
      >
        <header>
          <div>
            <h2 id="project-modal-title">{project ? "Edit project" : "Create project"}</h2>
            <p>
              Progress and task totals are calculated automatically. Project duration is optional.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <form onSubmit={submit}>
          <label className={s.full}>
            Project name *
            <input
              autoFocus
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              maxLength={80}
            />
          </label>
          <label className={s.full}>
            Description *
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              maxLength={300}
            />
          </label>
          <label>
            Start date
            <input
              type="date"
              value={draft.startDate}
              onClick={(event) => event.currentTarget.showPicker?.()}
              onChange={(event) => setDraft({ ...draft, startDate: event.target.value })}
            />
          </label>
          <label>
            End date
            <input
              type="date"
              value={draft.endDate}
              onClick={(event) => event.currentTarget.showPicker?.()}
              onChange={(event) => setDraft({ ...draft, endDate: event.target.value })}
            />
          </label>
          <fieldset className={`${s.colorField} ${s.full}`}>
            <legend>Project color</legend>
            <div className={s.palette}>
              {tones.map((tone) => (
                <button
                  className={`${s.colorButton} ${s[tone]} ${draft.tone === tone ? s.selectedColor : ""}`}
                  type="button"
                  aria-label={`Select ${tone}`}
                  aria-pressed={draft.tone === tone}
                  onClick={() => setDraft({ ...draft, tone })}
                  key={tone}
                >
                  {draft.tone === tone ? "✓" : ""}
                </button>
              ))}
            </div>
          </fieldset>
          {error ? <p className={`${s.error} ${s.full}`}>{error}</p> : null}
          <div className={s.full}>
            <InlineError message={operationError} />
          </div>
          <footer className={s.full}>
            {project ? (
              <div className={s.dangerActions}>
                <button type="button" onClick={onArchive}>
                  Archive
                </button>
                <button type="button" onClick={onDelete}>
                  Delete
                </button>
              </div>
            ) : null}
            <button className={s.cancel} type="button" onClick={onClose}>
              Cancel
            </button>
            <button className={s.save} type="submit">
              {project ? "Save changes" : "Create project"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
