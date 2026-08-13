"use client";

import { useEffect, useMemo, useState } from "react";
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
import { getEffectiveTaskStatus } from "@/lib/tasks/task-utils";
import type { CalendarTone, TaskDraft, TaskRecord } from "@/types/taskflow";
import { useTeam } from "@/components/providers/TeamProvider";
import { taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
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
  task: TaskRecord;
  marker: "Deadline" | "Start" | "End";
};

export default function CalendarWorkspace() {
  const {
    activeProject,
    projects,
    tasks,
    activePermission,
    createTask: addTask,
    updateTask: saveTask,
  } = useTeam();
  const canCreateTask = taskflowPermissions.canCreateTask(activePermission);
  const teamProjects = useMemo(
    () => projects.filter((project) => project.id === activeProject.id),
    [activeProject.id, projects],
  );
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [showAll, setShowAll] = useState(false);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [viewingTask, setViewingTask] = useState<TaskRecord | null>(null);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [operationError, setOperationError] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const cells = useMemo(() => createCalendarGrid(currentMonth, today), [currentMonth, today]);
  const items = useMemo<CalendarItem[]>(
    () =>
      tasks
        .filter((task) => task.projectId === activeProject.id)
        .flatMap<CalendarItem>((task): CalendarItem[] =>
          task.timeMode === "deadline"
            ? [
                {
                  key: `task-${task.id}-deadline`,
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
                  key: `task-${task.id}-start`,
                  title: task.title,
                  subtitle: `${task.project} · Start · ${getEffectiveTaskStatus(task, new Date(clock))}`,
                  date: task.startDate,
                  startTime: task.startTime,
                  endTime: task.endDate === task.startDate ? task.endTime : undefined,
                  tone: task.calendarTone,
                  task,
                  marker: "Start" as const,
                },
                {
                  key: `task-${task.id}-end`,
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
        .sort((first, second) =>
          `${first.date}T${first.startTime}`.localeCompare(`${second.date}T${second.startTime}`),
        ),
    [activeProject.id, clock, tasks],
  );

  const monthPrefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;
  const monthItems = items.filter((item) => item.date.startsWith(monthPrefix));
  const agendaItems = showAll ? monthItems : items.filter((item) => item.date === selectedDate);
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    currentMonth,
  );
  const createDraft: TaskDraft = {
    ...emptyTaskDraft,
    projectId: activeProject.id,
    project: teamProjects[0]?.name ?? "",
    dueDate: selectedDate,
    startDate: selectedDate,
    endDate: selectedDate,
  };

  function changeMonth(offset: number) {
    const next = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1);
    setCurrentMonth(next);
    setSelectedDate(toDateKey(next));
    setShowAll(false);
  }

  function goToToday() {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayKey);
    setShowAll(false);
  }

  function openCreateTask(date = selectedDate) {
    if (!canCreateTask) return;
    setSelectedDate(date);
    setIsCreatingTask(true);
  }

  function createTask(draft: TaskDraft) {
    const result = addTask(draft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    setCurrentMonth(
      new Date(`${draft.timeMode === "deadline" ? draft.dueDate : draft.startDate}T12:00:00`),
    );
    setSelectedDate(draft.timeMode === "deadline" ? draft.dueDate : draft.startDate);
    setIsCreatingTask(false);
  }

  function updateTask(draft: TaskDraft) {
    if (!editingTask) return;
    const result = saveTask(editingTask.id, draft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    setEditingTask(null);
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Calendar"
        description="See task deadlines and scheduled work in one place."
        actionLabel={canCreateTask ? "Create Task" : undefined}
        onAction={canCreateTask ? () => openCreateTask() : undefined}
      />
      <div className={s.calendarLayout}>
        <section className={`${ui.card} ${s.calendarCard}`}>
          <header className={s.calendarHeader}>
            <div>
              <h2>{monthLabel}</h2>
              <p>{monthItems.length} scheduled tasks</p>
            </div>
            <div className={s.calendarActions}>
              <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
                ‹
              </button>
              <button className={s.todayButton} type="button" onClick={goToToday}>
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
              const dayItems = items.filter((item) => item.date === cell.date);
              return (
                <div
                  className={`${s.dayCell} ${!cell.isCurrentMonth ? s.mutedDay : ""} ${cell.isToday ? s.today : ""} ${selectedDate === cell.date ? s.selectedDay : ""}`}
                  onClick={() => {
                    setSelectedDate(cell.date);
                    setShowAll(false);
                  }}
                  onDoubleClick={() => openCreateTask(cell.date)}
                  key={cell.date}
                >
                  <button
                    className={s.dayNumber}
                    type="button"
                    aria-label={`${formatSelectedDate(cell.date)}, ${dayItems.length} task markers`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedDate(cell.date);
                      setShowAll(false);
                    }}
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
                          setViewingTask(item.task);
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
            <button
              className={s.addDayButton}
              type="button"
              onClick={() => openCreateTask(selectedDate)}
              aria-label="Create task for selected date"
            >
              ＋
            </button>
          </div>
          <div className={s.eventList}>
            {agendaItems.map((item) => (
              <button
                className={s.eventItem}
                type="button"
                onClick={() => setViewingTask(item.task)}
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
            {agendaItems.length === 0 ? (
              <EmptyState
                title="No tasks scheduled"
                description="Create a task or choose another date."
                actionLabel={canCreateTask ? "Create task" : undefined}
                onAction={canCreateTask ? () => openCreateTask(selectedDate) : undefined}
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
      {isCreatingTask ? (
        <TaskFormModal
          isOpen
          projects={teamProjects}
          initialValue={createDraft}
          onClose={() => setIsCreatingTask(false)}
          onSubmit={createTask}
          operationError={operationError}
        />
      ) : null}
      {viewingTask ? (
        <TaskDetailsModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onEdit={() => {
            setEditingTask(viewingTask);
            setViewingTask(null);
          }}
        />
      ) : null}
      {editingTask ? (
        <TaskFormModal
          isOpen
          projects={teamProjects}
          mode="edit"
          initialValue={(() => {
            const { id, createdAt, updatedAt, ...draft } = editingTask;
            void id;
            void createdAt;
            void updatedAt;
            return { ...draft, status: getEffectiveTaskStatus(editingTask) };
          })()}
          onClose={() => setEditingTask(null)}
          onSubmit={updateTask}
          operationError={operationError}
        />
      ) : null}
    </main>
  );
}
