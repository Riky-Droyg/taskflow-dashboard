import { z } from "zod";

const taskStatuses = ["TODO", "IN_PROGRESS", "COMPLETED", "BLOCKED"] as const;
const taskPriorities = ["LOW", "MEDIUM", "HIGH"] as const;
const calendarTones = ["PRIMARY", "WARNING", "SUCCESS", "ROSE"] as const;

export const taskInputSchema = z
  .object({
    projectId: z.string().min(1),
    title: z.string().trim().min(1, "Task title is required").max(120),
    description: z.string().trim().max(2000).default(""),
    status: z.enum(taskStatuses).default("TODO"),
    priority: z.enum(taskPriorities).default("MEDIUM"),
    timingMode: z.enum(["DEADLINE", "DURATION"]),
    dueAt: z.coerce.date().nullable().optional(),
    startsAt: z.coerce.date().nullable().optional(),
    endsAt: z.coerce.date().nullable().optional(),
    calendarTone: z.enum(calendarTones).default("PRIMARY"),
    assigneeIds: z.array(z.string().min(1)).min(1, "Select at least one assignee"),
  })
  .superRefine((task, context) => {
    if (task.timingMode === "DEADLINE" && !task.dueAt) {
      context.addIssue({ code: "custom", path: ["dueAt"], message: "Due date is required" });
    }
    if (task.timingMode === "DURATION") {
      if (!task.startsAt) {
        context.addIssue({ code: "custom", path: ["startsAt"], message: "Start is required" });
      }
      if (!task.endsAt) {
        context.addIssue({ code: "custom", path: ["endsAt"], message: "End is required" });
      }
      if (task.startsAt && task.endsAt && task.endsAt <= task.startsAt) {
        context.addIssue({
          code: "custom",
          path: ["endsAt"],
          message: "End must be after start",
        });
      }
    }
  });
