"use client";

import { FormEvent, useEffect, useState } from "react";
import type {
  CalendarTone,
  ProjectRecord,
  TaskDraft,
  TaskPriority,
  TaskStatus,
  TaskTimeMode,
} from "@/types/taskflow";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import MultiSelect from "@/components/ui/MultiSelect/MultiSelect";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import { useTaskflow } from "@/components/providers/TeamProvider";
import s from "./TaskFormModal.module.css";

export const emptyTaskDraft: TaskDraft = {
  projectId: 0,
  assigneeIds: [],
  title: "",
  description: "",
  project: "",
  status: "To Do",
  priority: "Medium",
  assignees: [],
  timeMode: "deadline",
  dueDate: "",
  dueTime: "17:00",
  startDate: "",
  startTime: "09:00",
  endDate: "",
  endTime: "10:00",
  calendarTone: "primary",
};

const statusOptions = ["To Do", "In Progress", "Completed", "Blocked"].map((value) => ({
  value,
  label: value,
}));
const priorityOptions = ["Low", "Medium", "High"].map((value) => ({ value, label: value }));
const timeModeOptions = [
  { value: "deadline", label: "Deadline" },
  { value: "duration", label: "Duration" },
];
const calendarTones: CalendarTone[] = ["primary", "warning", "success", "rose"];

interface TaskFormModalProps {
  isOpen: boolean;
  projects: ProjectRecord[];
  initialValue?: TaskDraft;
  mode?: "create" | "edit";
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => Promise<void> | void;
  operationError?: string;
}

export default function TaskFormModal({
  isOpen,
  projects,
  initialValue,
  mode = "create",
  onClose,
  onSubmit,
  operationError,
}: TaskFormModalProps) {
  const { projectMemberships, members } = useTaskflow();
  const [draft, setDraft] = useState<TaskDraft>(
    initialValue ?? {
      ...emptyTaskDraft,
      projectId: projects[0]?.id ?? 0,
      project: projects[0]?.name ?? "",
    },
  );
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const projectOptions = projects.map((project) => ({
    value: String(project.id),
    label: project.name,
  }));
  const assigneeOptions = projectMemberships
    .filter((membership) => membership.projectId === draft.projectId)
    .map((membership) => membership.memberId)
    .map((id) => members.find((member) => member.id === id))
    .filter((member) => member !== undefined)
    .map((member) => ({ value: String(member.id), label: member.name }));

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function submitTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const missingTiming =
      draft.timeMode === "deadline"
        ? !draft.dueDate || !draft.dueTime
        : !draft.startDate || !draft.startTime || !draft.endDate || !draft.endTime;
    if (assigneeOptions.length === 0) {
      setError("Add at least one member to this project team before creating a task.");
      return;
    }
    if (
      !draft.title.trim() ||
      !draft.projectId ||
      missingTiming ||
      draft.assigneeIds.length === 0
    ) {
      setError("Complete all required fields and select at least one assignee.");
      return;
    }
    if (
      draft.timeMode === "duration" &&
      `${draft.endDate}T${draft.endTime}` <= `${draft.startDate}T${draft.startTime}`
    ) {
      setError("The duration end must be later than its start.");
      return;
    }
    await onSubmit({
      ...draft,
      title: draft.title.trim(),
      project: projects.find((project) => project.id === draft.projectId)?.name ?? draft.project,
      description: draft.description.trim(),
    });
  }

  return (
    <div
      className={s.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={s.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <div className={s.header}>
          <div>
            <h2 id="task-form-title">{mode === "create" ? "Create task" : "Edit task"}</h2>
            <p>Fields marked with * are required.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <form className={s.form} onSubmit={submitTask}>
          <label className={`${s.full} ${submitted && !draft.title.trim() ? s.invalidField : ""}`}>
            Title *
            <input
              autoFocus
              value={draft.title}
              aria-invalid={submitted && !draft.title.trim()}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              maxLength={120}
            />
          </label>
          <label className={s.full}>
            Description
            <textarea
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              rows={3}
              maxLength={500}
            />
          </label>
          <label className={`${s.full} ${submitted && !draft.projectId ? s.invalidField : ""}`}>
            Project *
            <CustomSelect
              value={String(draft.projectId)}
              options={projectOptions}
              onChange={(value) => {
                const projectId = Number(value);
                const project = projects.find((item) => item.id === projectId);
                const memberIds = projectMemberships
                  .filter((membership) => membership.projectId === projectId)
                  .map((membership) => membership.memberId);
                setDraft({
                  ...draft,
                  projectId,
                  project: project?.name ?? "",
                  assigneeIds: draft.assigneeIds.filter((id) => memberIds.includes(id)),
                  assignees: [],
                });
              }}
              ariaLabel="Task project"
            />
          </label>
          <label className={s.full}>
            Timing type *
            <CustomSelect
              value={draft.timeMode}
              options={timeModeOptions}
              onChange={(value) => setDraft({ ...draft, timeMode: value as TaskTimeMode })}
              ariaLabel="Task timing type"
            />
          </label>
          <label>
            Status
            <CustomSelect
              value={draft.status}
              options={statusOptions}
              onChange={(value) => setDraft({ ...draft, status: value as TaskStatus })}
              ariaLabel="Task status"
            />
          </label>
          <label>
            Priority
            <CustomSelect
              value={draft.priority}
              options={priorityOptions}
              onChange={(value) => setDraft({ ...draft, priority: value as TaskPriority })}
              ariaLabel="Task priority"
            />
          </label>
          {draft.timeMode === "deadline" ? (
            <>
              <label className={submitted && !draft.dueTime ? s.invalidField : ""}>
                Due time *
                <input
                  type="time"
                  value={draft.dueTime}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) => setDraft({ ...draft, dueTime: event.target.value })}
                />
              </label>
              <label className={submitted && !draft.dueDate ? s.invalidField : ""}>
                Due date *
                <input
                  type="date"
                  value={draft.dueDate}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })}
                />
              </label>
              <p className={`${s.timingNote} ${s.full}`}>
                Deadline tasks become overdue only if they are not completed before the selected
                date and time.
              </p>
            </>
          ) : (
            <>
              <label className={submitted && !draft.startDate ? s.invalidField : ""}>
                Start date *
                <input
                  type="date"
                  value={draft.startDate}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      startDate: event.target.value,
                      endDate: draft.endDate || event.target.value,
                    })
                  }
                />
              </label>
              <label className={submitted && !draft.startTime ? s.invalidField : ""}>
                Start time *
                <input
                  type="time"
                  value={draft.startTime}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) => setDraft({ ...draft, startTime: event.target.value })}
                />
              </label>
              <label
                className={
                  submitted &&
                  (!draft.endDate ||
                    `${draft.endDate}T${draft.endTime}` <= `${draft.startDate}T${draft.startTime}`)
                    ? s.invalidField
                    : ""
                }
              >
                End date *
                <input
                  type="date"
                  value={draft.endDate}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) => setDraft({ ...draft, endDate: event.target.value })}
                />
              </label>
              <label
                className={
                  submitted &&
                  (!draft.endTime ||
                    `${draft.endDate}T${draft.endTime}` <= `${draft.startDate}T${draft.startTime}`)
                    ? s.invalidField
                    : ""
                }
              >
                End time *
                <input
                  type="time"
                  value={draft.endTime}
                  onClick={(event) => event.currentTarget.showPicker?.()}
                  onChange={(event) => setDraft({ ...draft, endTime: event.target.value })}
                />
              </label>
              <p className={`${s.timingNote} ${s.full}`}>
                Duration tasks are automatically In Progress while active and Completed when their
                end time passes. They never become overdue.
              </p>
            </>
          )}
          <label className={submitted && draft.assigneeIds.length === 0 ? s.invalidField : ""}>
            Assignees *
            <MultiSelect
              values={draft.assigneeIds.map(String)}
              options={assigneeOptions}
              onChange={(values) =>
                setDraft({ ...draft, assigneeIds: values.map(Number), assignees: [] })
              }
              ariaLabel="Required task assignees"
            />
          </label>
          <fieldset className={`${s.colorField} ${s.full}`}>
            <legend>Calendar color</legend>
            <div className={s.palette}>
              {calendarTones.map((tone) => (
                <button
                  className={`${s.colorButton} ${s[tone]} ${draft.calendarTone === tone ? s.selectedColor : ""}`}
                  type="button"
                  aria-label={`Select ${tone} calendar color`}
                  aria-pressed={draft.calendarTone === tone}
                  onClick={() => setDraft({ ...draft, calendarTone: tone })}
                  key={tone}
                >
                  {draft.calendarTone === tone ? "✓" : ""}
                </button>
              ))}
            </div>
          </fieldset>
          {error ? <p className={`${s.error} ${s.full}`}>{error}</p> : null}
          <div className={s.full}>
            <InlineError message={operationError} />
          </div>
          <div className={`${s.actions} ${s.full}`}>
            <button className={s.cancel} type="button" onClick={onClose}>
              Cancel
            </button>
            <button className={s.save} type="submit">
              {mode === "create" ? "Create task" : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
