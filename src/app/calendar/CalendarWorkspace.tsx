"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import TaskDetailsModal from "@/components/features/tasks/TaskDetailsModal/TaskDetailsModal";
import TaskFormModal, {
  emptyTaskDraft,
} from "@/components/features/tasks/TaskFormModal/TaskFormModal";
import {
  createCalendarGrid,
  formatDuration,
  formatSelectedDate,
  toDateKey,
} from "@/lib/calendar/calendar-utils";
import { createTaskAction, updateTaskAction } from "@/server/actions/task-actions";
import type { CalendarTone } from "@/types/taskflow";
import type { ServerTask, ServerTaskDraft, ServerTaskProject } from "@/types/server-task";
import { EmptyState, InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import { setActiveProjectAction } from "@/server/actions/active-project-actions";
import ui from "../workspace.module.css";
import s from "./page.module.css";

type CalendarItem = {
  key: string;
  title: string;
  subtitle: string;
  date: string;
  startTime: string;
  endTime?: string;
  tone: CalendarTone;
  task: ServerTask;
  marker: "Deadline" | "Start" | "End";
};

export default function CalendarWorkspace({
  tasks,
  projects,
  currentUserId,
  initialProjectId,
}: {
  tasks: ServerTask[];
  projects: ServerTaskProject[];
  currentUserId: string;
  initialProjectId: string;
}) {
  const router = useRouter();
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [showAll, setShowAll] = useState(false);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<ServerTask | null>(null);
  const [editing, setEditing] = useState<ServerTask | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [projectId, setProjectId] = useState(initialProjectId);
  useEffect(() => {
    void setActiveProjectAction(initialProjectId);
  }, [initialProjectId]);
  const scopedTasks =
    projectId === "All" ? tasks : tasks.filter((task) => task.projectId === projectId);
  const canCreate = projects.some(({ permission }) => permission !== "executor");
  const canEdit = (task: ServerTask) =>
    projects.find(({ id }) => id === task.projectId)?.permission !== "executor" ||
    task.assigneeIds.includes(currentUserId);
  const items = useMemo<CalendarItem[]>(
    () =>
      scopedTasks
        .flatMap<CalendarItem>((task): CalendarItem[] =>
          task.timeMode === "deadline"
            ? [
                {
                  key: `${task.id}-deadline`,
                  title: task.title,
                  subtitle: `${task.project} · Deadline`,
                  date: task.dueDate,
                  startTime: task.dueTime,
                  tone: task.calendarTone,
                  task,
                  marker: "Deadline" as const,
                },
              ]
            : [
                {
                  key: `${task.id}-start`,
                  title: task.title,
                  subtitle: `${task.project} · Start · ${task.effectiveStatus}`,
                  date: task.startDate,
                  startTime: task.startTime,
                  endTime: task.endDate === task.startDate ? task.endTime : undefined,
                  tone: task.calendarTone,
                  task,
                  marker: "Start" as const,
                },
                {
                  key: `${task.id}-end`,
                  title: task.title,
                  subtitle: `${task.project} · End`,
                  date: task.endDate,
                  startTime: task.endTime,
                  tone: task.calendarTone,
                  task,
                  marker: "End" as const,
                },
              ],
        )
        .filter(({ date }) => date)
        .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)),
    [scopedTasks],
  );
  const cells = useMemo(() => createCalendarGrid(currentMonth, today), [currentMonth, today]);
  const monthPrefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;
  const monthItems = items.filter(({ date }) => date.startsWith(monthPrefix));
  const agendaItems = showAll ? monthItems : items.filter(({ date }) => date === selectedDate);
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    currentMonth,
  );
  const createDraft: ServerTaskDraft = {
    ...emptyTaskDraft,
    projectId:
      projects.find(({ id, permission }) => id === projectId && permission !== "executor")?.id ??
      projects.find(({ permission }) => permission !== "executor")?.id ??
      "",
    dueDate: selectedDate,
    startDate: selectedDate,
    endDate: selectedDate,
  };
  const editDraft = (task: ServerTask): ServerTaskDraft => ({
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
    done: () => void,
  ) {
    setError("");
    startTransition(async () => {
      const result = await operation();
      if (!result.success) return setError(result.error?.message ?? "Task operation failed.");
      done();
      router.refresh();
    });
  }
  function changeMonth(offset: number) {
    const next = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1);
    setCurrentMonth(next);
    setSelectedDate(toDateKey(next));
    setShowAll(false);
  }
  function changeProject(value: string) {
    setProjectId(value);
    startTransition(async () => {
      const result = await setActiveProjectAction(value);
      if (!result.success) return setError(result.error.message);
      router.push(`/calendar?project=${encodeURIComponent(value)}`);
    });
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Calendar"
        showTitle={false}
        description="See task deadlines and scheduled work in one place."
        actionLabel={canCreate ? "Create Task" : undefined}
        onAction={canCreate ? () => setCreating(true) : undefined}
      />
      <div className={s.projectFilter}>
        <CustomSelect
          value={projectId}
          options={[
            { value: "All", label: "All projects" },
            ...projects.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          onChange={changeProject}
          ariaLabel="Filter calendar by project"
        />
      </div>
      <InlineError message={error} />
      <div className={s.calendarLayout} aria-busy={pending}>
        <section className={`${ui.card} ${s.calendarCard}`}>
          <header className={s.calendarHeader}>
            <div>
              <h2>{monthLabel}</h2>
              <p>{monthItems.length} task markers</p>
            </div>
            <div className={s.calendarActions}>
              <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
                ‹
              </button>
              <button
                className={s.todayButton}
                type="button"
                onClick={() => {
                  setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedDate(todayKey);
                  setShowAll(false);
                }}
              >
                Today
              </button>
              <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
                ›
              </button>
            </div>
          </header>
          <div className={s.weekDays}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className={s.calendarGrid}>
            {cells.map((cell) => {
              const dayItems = items.filter(({ date }) => date === cell.date);
              return (
                <div
                  className={`${s.dayCell} ${!cell.isCurrentMonth ? s.mutedDay : ""} ${cell.isToday ? s.today : ""} ${selectedDate === cell.date ? s.selectedDay : ""}`}
                  onClick={() => {
                    setSelectedDate(cell.date);
                    setShowAll(false);
                  }}
                  onDoubleClick={() => {
                    if (canCreate) {
                      setSelectedDate(cell.date);
                      setCreating(true);
                    }
                  }}
                  key={cell.date}
                >
                  <button
                    className={s.dayNumber}
                    type="button"
                    aria-label={`${formatSelectedDate(cell.date)}, ${dayItems.length} task markers`}
                  >
                    {cell.dayNumber}
                  </button>
                  <span className={s.cellEvents}>
                    {dayItems.slice(0, 2).map((item) => (
                      <button
                        className={`${s.dayEvent} ${s[item.tone]} ${item.marker === "Deadline" ? s.deadlineEvent : s.rangeEvent}`}
                        type="button"
                        title={`${item.marker} ${item.startTime} ${item.title}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setViewing(item.task);
                        }}
                        key={item.key}
                      >
                        <span>{item.startTime}</span>
                        <i>{item.marker === "Deadline" ? "Due" : item.marker}</i>
                        <strong>{item.title}</strong>
                      </button>
                    ))}
                    {dayItems.length > 2 ? (
                      <span className={s.moreEvents}>+{dayItems.length - 2} more</span>
                    ) : null}
                  </span>
                </div>
              );
            })}
          </div>
          <p className={s.calendarHint}>
            Select a day to view its tasks. Double-click a day to create one.
          </p>
        </section>
        <aside className={`${ui.card} ${s.agenda}`}>
          <div className={ui.sectionHeader}>
            <div>
              <h2 className={ui.sectionTitle}>{showAll ? "Month tasks" : "Tasks"}</h2>
              <p className={s.agendaDate}>
                {showAll ? monthLabel : formatSelectedDate(selectedDate)}
              </p>
            </div>
            {canCreate ? (
              <button
                className={s.addDayButton}
                type="button"
                onClick={() => setCreating(true)}
                aria-label="Create task for selected date"
              >
                ＋
              </button>
            ) : null}
          </div>
          <div className={s.eventList}>
            {agendaItems.map((item) => (
              <button
                className={s.eventItem}
                type="button"
                onClick={() => setViewing(item.task)}
                key={item.key}
              >
                <time dateTime={`${item.date}T${item.startTime}`}>
                  {showAll
                    ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
                        new Date(`${item.date}T12:00:00`),
                      )
                    : item.startTime}
                </time>
                <span className={`${s.eventMarker} ${s[item.tone]}`} />
                <span className={s.eventContent}>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <span className={s.duration}>
                  {item.endTime ? formatDuration(item.startTime, item.endTime) : item.marker}
                </span>
              </button>
            ))}
            {!agendaItems.length ? (
              <EmptyState
                title="No tasks scheduled"
                description="Create a task or choose another date."
                actionLabel={canCreate ? "Create task" : undefined}
                onAction={canCreate ? () => setCreating(true) : undefined}
              />
            ) : null}
          </div>
          <button
            className={s.agendaButton}
            type="button"
            onClick={() => setShowAll((value) => !value)}
          >
            {showAll ? "Show selected day" : "View month tasks"}
          </button>
        </aside>
      </div>
      {creating ? (
        <TaskFormModal
          isOpen
          projects={projects.filter(({ permission }) => permission !== "executor")}
          initialValue={createDraft}
          onClose={() => setCreating(false)}
          onSubmit={(draft) =>
            run(
              () => createTaskAction(draft),
              () => setCreating(false),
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
      {editing ? (
        <TaskFormModal
          isOpen
          projects={projects}
          mode="edit"
          initialValue={editDraft(editing)}
          onClose={() => setEditing(null)}
          onSubmit={(draft) =>
            run(
              () => updateTaskAction(editing.id, draft, editing.updatedAt),
              () => setEditing(null),
            )
          }
          operationError={error}
        />
      ) : null}
    </main>
  );
}
