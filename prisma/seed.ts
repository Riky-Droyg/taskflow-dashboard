import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

import {
  CalendarTone,
  PlanCode,
  PrismaClient,
  ProjectPermission,
  ProjectStatus,
  SubscriptionStatus,
  TaskPriority,
  TaskStatus,
  TaskTimingMode,
} from "../src/generated/prisma/client";
import {
  getSeedInvariantErrors,
  seedMemberships,
  seedProjects,
  seedTasks,
  seedUsers,
} from "./seed-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed the database.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const invariantErrors = getSeedInvariantErrors();
  if (invariantErrors.length) throw new Error(invariantErrors.join("\n"));

  const plans = [
    {
      id: "plan_free",
      code: PlanCode.FREE,
      name: "Free",
      description: "Core task and project management for small teams.",
      priceMonthly: 0,
      projectLimit: 3,
      memberLimit: 5,
      taskLimit: 100,
    },
    {
      id: "plan_pro",
      code: PlanCode.PRO,
      name: "Pro",
      description: "Higher limits and advanced collaboration.",
      priceMonthly: 1200,
      projectLimit: null,
      memberLimit: null,
      taskLimit: null,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({ where: { code: plan.code }, create: plan, update: plan });
  }

  for (const user of seedUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      create: user,
      update: { name: user.name, jobTitle: user.jobTitle },
    });
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, timezone: "Europe/Kyiv" },
      update: {},
    });
    await prisma.subscription.upsert({
      where: { userId: user.id },
      create: {
        id: `subscription_${user.id}`,
        userId: user.id,
        planId: "plan_free",
        status: SubscriptionStatus.ACTIVE,
      },
      update: {},
    });
  }

  const demoPassword = await hashPassword("TaskflowDemo123!");
  await prisma.account.upsert({
    where: {
      providerId_accountId: { providerId: "credential", accountId: "user_oleksandr" },
    },
    create: {
      id: "account_demo_oleksandr",
      userId: "user_oleksandr",
      accountId: "user_oleksandr",
      providerId: "credential",
      password: demoPassword,
    },
    update: { password: demoPassword },
  });

  for (const project of seedProjects) {
    const data = {
      name: project.name,
      description: project.description,
      color: project.color,
      startsAt: project.startsAt ? new Date(project.startsAt) : null,
      endsAt: project.endsAt ? new Date(project.endsAt) : null,
      status: ProjectStatus.ACTIVE,
      createdByUserId: project.createdByUserId,
    };
    await prisma.project.upsert({
      where: { id: project.id },
      create: { id: project.id, ...data },
      update: data,
    });
  }

  for (const [projectId, userId, role, permission] of seedMemberships) {
    await prisma.projectMembership.upsert({
      where: { projectId_userId: { projectId, userId } },
      create: { projectId, userId, role, permission: ProjectPermission[permission] },
      update: { role, permission: ProjectPermission[permission] },
    });
  }

  for (const task of seedTasks) {
    const data = {
      projectId: task.projectId,
      createdByUserId: task.createdByUserId,
      title: task.title,
      description: task.description,
      status: TaskStatus[task.status],
      priority: TaskPriority[task.priority],
      timingMode: TaskTimingMode[task.timingMode],
      dueAt: task.dueAt ? new Date(task.dueAt) : null,
      startsAt: task.startsAt ? new Date(task.startsAt) : null,
      endsAt: task.endsAt ? new Date(task.endsAt) : null,
      calendarTone: CalendarTone[task.calendarTone],
    };
    await prisma.task.upsert({
      where: { id: task.id },
      create: { id: task.id, ...data },
      update: data,
    });
    await prisma.taskAssignee.deleteMany({ where: { taskId: task.id } });
    await prisma.taskAssignee.createMany({
      data: task.assigneeIds.map((userId) => ({ taskId: task.id, userId })),
      skipDuplicates: true,
    });
  }
}

main()
  .then(() => console.info("TaskFlow seed completed."))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
