import { ProjectStatus, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export async function getDashboardSummary(userId: string, projectId?: string) {
  const projectScope = {
    memberships: { some: { userId } },
    status: ProjectStatus.ACTIVE,
    ...(projectId ? { id: projectId } : {}),
  };
  const now = new Date();
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const [total, grouped, overdue, dueToday, recent] = await prisma.$transaction([
    prisma.task.count({ where: { project: projectScope } }),
    prisma.task.groupBy({
      by: ["status"],
      where: { project: projectScope },
      _count: { _all: true },
      orderBy: { status: "asc" },
    }),
    prisma.task.count({
      where: {
        project: projectScope,
        timingMode: "DEADLINE",
        dueAt: { lt: now },
        status: { not: TaskStatus.COMPLETED },
      },
    }),
    prisma.task.count({
      where: {
        project: projectScope,
        timingMode: "DEADLINE",
        dueAt: { gte: now, lte: todayEnd },
        status: { not: TaskStatus.COMPLETED },
      },
    }),
    prisma.task.findMany({
      where: { project: projectScope },
      include: { project: { select: { name: true, color: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);

  return { total, grouped, overdue, dueToday, recent };
}
