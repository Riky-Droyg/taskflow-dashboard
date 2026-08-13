import { z } from "zod";

export const settingsInputSchema = z.object({
  timezone: z.string().trim().min(1).max(80).optional(),
  taskAssignmentEmails: z.boolean().optional(),
  dueDateReminderEmails: z.boolean().optional(),
  projectUpdateEmails: z.boolean().optional(),
  weeklySummaryEmails: z.boolean().optional(),
});
