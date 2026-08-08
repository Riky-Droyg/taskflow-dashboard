import type { TaskDraft, TaskRecord } from "@/types/taskflow";

export interface TaskRepository {
  list(seed: TaskRecord[]): Promise<TaskRecord[]>;
  create(task: TaskDraft, current: TaskRecord[]): Promise<TaskRecord[]>;
  update(id: number, task: TaskDraft, current: TaskRecord[]): Promise<TaskRecord[]>;
  remove(id: number, current: TaskRecord[]): Promise<TaskRecord[]>;
  reset(seed: TaskRecord[]): Promise<TaskRecord[]>;
}

const STORAGE_KEY = "taskflow.tasks.v1";

function normalizeTasks(value: unknown): TaskRecord[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const legacy = item as TaskRecord & { assignee?: string; assignees?: string[] };
    const assignees = Array.isArray(legacy.assignees) ? legacy.assignees : legacy.assignee ? [legacy.assignee] : [];
    const { assignee, ...task } = legacy;
    void assignee;
    return {
      ...task,
      assignees,
      timeMode: legacy.timeMode || "deadline",
      dueDate: legacy.dueDate || "",
      dueTime: legacy.dueTime || "17:00",
      startDate: legacy.startDate || "",
      startTime: legacy.startTime || "",
      endDate: legacy.endDate || "",
      endTime: legacy.endTime || "",
      calendarTone: legacy.calendarTone || "primary",
    } as TaskRecord;
  });
}

function save(tasks: TaskRecord[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  return tasks;
}

export const localTaskRepository: TaskRepository = {
  async list(seed) {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return save(seed);

    try {
      const normalized = normalizeTasks(JSON.parse(stored));
      return save(normalized.length ? normalized : seed);
    } catch {
      return save(seed);
    }
  },

  async create(task, current) {
    const timestamp = new Date().toISOString();
    const nextId = current.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1;
    return save([...current, { ...task, id: nextId, createdAt: timestamp, updatedAt: timestamp }]);
  },

  async update(id, task, current) {
    const updated = current.map((item) =>
      item.id === id ? { ...item, ...task, updatedAt: new Date().toISOString() } : item,
    );
    return save(updated);
  },

  async remove(id, current) {
    return save(current.filter((item) => item.id !== id));
  },

  async reset(seed) {
    return save(seed);
  },
};
