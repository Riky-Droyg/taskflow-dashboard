import type { ProjectRecord } from "@/types/taskflow";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${date}T12:00:00`),
  );
}

export function formatProjectDuration(project: Pick<ProjectRecord, "startDate" | "endDate">) {
  if (!project.startDate || !project.endDate) return "No schedule";
  return `${formatDate(project.startDate)} – ${formatDate(project.endDate)}`;
}
