import { prisma } from "@/server/db/prisma";

export function getSettings(userId: string) {
  return prisma.userSettings.findUnique({ where: { userId } });
}

export function updateSettings(
  userId: string,
  input: {
    timezone?: string;
    taskAssignmentEmails?: boolean;
    dueDateReminderEmails?: boolean;
    projectUpdateEmails?: boolean;
    weeklySummaryEmails?: boolean;
  },
) {
  return prisma.userSettings.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
  });
}
