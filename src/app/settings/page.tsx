import SettingsWorkspace from "./SettingsWorkspace";
import { requireUser } from "@/server/auth/session";
import { getSettings } from "@/server/repositories/settings-repository";
import { prisma } from "@/server/db/prisma";

export default async function SettingsPage() {
  const user = await requireUser();
  const [settings, subscription] = await Promise.all([
    getSettings(user.id),
    prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } }),
  ]);
  return (
    <SettingsWorkspace
      initialProfile={{
        name: user.name,
        email: user.email,
        jobTitle: user.jobTitle ?? "",
        image: user.image ?? "",
      }}
      initialPreferences={{
        timezone: settings?.timezone ?? "Europe/Kyiv",
        taskAssignmentEmails: settings?.taskAssignmentEmails ?? true,
        dueDateReminderEmails: settings?.dueDateReminderEmails ?? true,
        projectUpdateEmails: settings?.projectUpdateEmails ?? false,
        weeklySummaryEmails: settings?.weeklySummaryEmails ?? true,
      }}
      plan={subscription?.plan.name ?? "Free"}
    />
  );
}
