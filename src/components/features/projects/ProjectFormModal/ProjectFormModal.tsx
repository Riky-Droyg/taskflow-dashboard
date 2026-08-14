"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ServerProject, ServerProjectDraft } from "@/types/server-project";
import s from "./ProjectFormModal.module.css";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import { useDialogFocusTrap } from "@/components/ui/Dialog/useDialogFocusTrap";

const tones: ServerProjectDraft["tone"][] = ["purple", "orange", "green", "blue", "rose", "cyan"];
const emptyProject: ServerProjectDraft = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  tone: "purple",
};

export interface ProjectFormModalProps {
  project?: ServerProject;
  onClose: () => void;
  onSubmit: (project: ServerProjectDraft) => void | Promise<void>;
  onDelete?: () => void;
  onArchive?: () => void;
  operationError?: string;
  fieldErrors?: Record<string, string[]>;
  pending?: boolean;
}

export default function ProjectFormModal({
  project,
  onClose,
  onSubmit,
  onDelete,
  onArchive,
  operationError,
  fieldErrors,
  pending = false,
}: ProjectFormModalProps) {
  const [draft, setDraft] = useState<ServerProjectDraft>(() => {
    if (!project) return emptyProject;
    return {
      name: project.name,
      description: project.description,
      tone: project.tone,
      startDate: project.startDate,
      endDate: project.endDate,
    };
  });
  const [error, setError] = useState("");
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
    void onSubmit({ ...draft, name: draft.name.trim(), description: draft.description.trim() });
  }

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
              aria-invalid={Boolean(fieldErrors?.name)}
            />
            {fieldErrors?.name?.[0] ? <span className={s.error}>{fieldErrors.name[0]}</span> : null}
          </label>
          <label className={s.full}>
            Description *
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              maxLength={300}
              aria-invalid={Boolean(fieldErrors?.description)}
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
            <button className={s.save} type="submit" disabled={pending}>
              {pending ? "Saving…" : project ? "Save changes" : "Create project"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
