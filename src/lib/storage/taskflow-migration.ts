import type {
  MemberPermission,
  ProjectMembership,
  ProjectRecord,
  TaskRecord,
  TeamMember,
  TeamRecord,
} from "@/types/taskflow";

export const TASKFLOW_SCHEMA_VERSION = 4;
export const TASKFLOW_STORAGE_KEY = "taskflow.state.v4";

export interface TaskflowState {
  version: typeof TASKFLOW_SCHEMA_VERSION;
  projects: ProjectRecord[];
  teams: TeamRecord[];
  members: TeamMember[];
  projectMemberships: ProjectMembership[];
  tasks: TaskRecord[];
  activeProjectId: number;
}

export interface TaskflowSeeds {
  projects: ProjectRecord[];
  teams: TeamRecord[];
  members: TeamMember[];
  projectMemberships: ProjectMembership[];
  tasks: TaskRecord[];
}

type LegacyProject = Partial<ProjectRecord> & Pick<ProjectRecord, "id" | "name">;
type LegacyMember = Partial<TeamMember> & {
  id?: number;
  name: string;
  email: string;
  initials: string;
  role?: string;
  permission?: MemberPermission;
};
type LegacyTeam = Partial<TeamRecord> &
  Pick<TeamRecord, "id" | "name"> & {
    memberEmails?: string[];
    memberIds?: number[];
    memberAccess?: Record<string, { role: string; permission: MemberPermission }>;
  };
type LegacyTask = Partial<TaskRecord> & Pick<TaskRecord, "id" | "title">;

export type TaskflowMigrationInput = Omit<
  Partial<TaskflowState>,
  "version" | "projects" | "teams" | "members" | "projectMemberships" | "tasks"
> & {
  version?: number;
  projects?: LegacyProject[];
  teams?: LegacyTeam[];
  members?: LegacyMember[];
  projectMemberships?: Partial<ProjectMembership>[];
  tasks?: LegacyTask[];
};

function uniqueById<T extends { id: number }>(items: T[]) {
  const seen = new Set<number>();
  return items.filter((item) => !seen.has(item.id) && Boolean(seen.add(item.id)));
}

function normalizeMembers(input: TaskflowMigrationInput, seeds: TaskflowSeeds) {
  const raw: LegacyMember[] = input.members?.length ? [...input.members] : [...seeds.members];
  const signedInSeed = seeds.members[0];
  if (
    signedInSeed &&
    !raw.some((member) => member.email.toLowerCase() === signedInSeed.email.toLowerCase())
  ) {
    raw.push(signedInSeed);
  }
  const usedIds = new Set<number>();
  return raw.map((member, index): TeamMember => {
    let id = member.id ?? index + 1;
    while (usedIds.has(id)) id += 1;
    usedIds.add(id);
    return {
      id,
      initials: member.initials,
      name: member.name,
      email: member.email.toLowerCase(),
      jobTitle: member.jobTitle ?? member.role ?? "Team member",
      tasks: member.tasks ?? 0,
      workload: member.workload ?? 0,
      status: member.status ?? "Offline",
      avatarTone: member.avatarTone ?? "primary",
    };
  });
}

function normalizeProjects(
  input: TaskflowMigrationInput,
  seeds: TaskflowSeeds,
  members: TeamMember[],
) {
  const rawProjects = input.projects?.length ? input.projects : seeds.projects;
  const rawTeams: LegacyTeam[] = input.teams?.length ? input.teams : seeds.teams;
  const memberByEmail = new Map(members.map((member) => [member.email, member.id]));
  return uniqueById(
    rawProjects.map((project, index): ProjectRecord => {
      const legacyTeam =
        rawTeams.find((team) => team.projectId === project.id) ??
        rawTeams.find((team) => team.id === project.teamId);
      const ownerEmail = Object.entries(legacyTeam?.memberAccess ?? {}).find(
        ([, access]) => access.permission === "owner",
      )?.[0];
      const creatorId =
        (input.version === TASKFLOW_SCHEMA_VERSION ? project.createdByMemberId : undefined) ??
        (ownerEmail ? memberByEmail.get(ownerEmail.toLowerCase()) : undefined) ??
        legacyTeam?.memberIds?.find((id) => members.some((member) => member.id === id)) ??
        project.createdByMemberId ??
        members[0]?.id ??
        0;
      return {
        id: project.id,
        teamId: project.id,
        createdByMemberId: creatorId,
        name: project.name,
        description: project.description ?? "",
        progress: project.progress ?? 0,
        tasks: project.tasks ?? "0 / 0",
        startDate: project.startDate ?? "",
        endDate: project.endDate ?? "",
        initials: project.initials ?? [],
        tone:
          project.tone ??
          seeds.projects[index % Math.max(seeds.projects.length, 1)]?.tone ??
          "purple",
        status: project.status ?? "active",
      };
    }),
  );
}

function normalizeTeams(
  input: TaskflowMigrationInput,
  seeds: TaskflowSeeds,
  projects: ProjectRecord[],
) {
  const raw: LegacyTeam[] = input.teams?.length ? input.teams : seeds.teams;
  return projects.map((project): TeamRecord => {
    const legacy =
      raw.find((team) => team.projectId === project.id) ??
      raw.find((team) => team.id === project.teamId);
    return {
      id: project.teamId,
      projectId: project.id,
      name: project.name,
      description: project.description,
      tone: legacy?.tone ?? "purple",
    };
  });
}

function normalizeMemberships(
  input: TaskflowMigrationInput,
  seeds: TaskflowSeeds,
  projects: ProjectRecord[],
  members: TeamMember[],
) {
  const projectIds = new Set(projects.map((project) => project.id));
  const memberIds = new Set(members.map((member) => member.id));
  const rawTeams: LegacyTeam[] = input.teams ?? [];
  const emailToMember = new Map(members.map((member) => [member.email, member]));
  const candidates: Omit<ProjectMembership, "id">[] = [];

  if (input.projectMemberships?.length) {
    input.projectMemberships.forEach((membership) => {
      if (!membership.projectId || !membership.memberId) return;
      candidates.push({
        projectId: membership.projectId,
        memberId: membership.memberId,
        role:
          membership.role ??
          members.find((member) => member.id === membership.memberId)?.jobTitle ??
          "Team member",
        permission: membership.permission ?? "executor",
      });
    });
  } else if (rawTeams.some((team) => team.memberIds?.length || team.memberEmails?.length)) {
    rawTeams.forEach((team) => {
      const projectId =
        team.projectId ?? projects.find((project) => project.teamId === team.id)?.id;
      if (!projectId) return;
      const ids = new Set([
        ...(team.memberIds ?? []),
        ...(team.memberEmails ?? [])
          .map((email) => emailToMember.get(email.toLowerCase())?.id)
          .filter((id): id is number => id !== undefined),
      ]);
      ids.forEach((memberId) => {
        const member = members.find((item) => item.id === memberId);
        if (!member) return;
        const access = team.memberAccess?.[member.email];
        candidates.push({
          projectId,
          memberId,
          role: access?.role ?? member.jobTitle,
          permission: access?.permission ?? "executor",
        });
      });
    });
  } else {
    seeds.projectMemberships.forEach(({ id: _id, ...membership }) => {
      void _id;
      candidates.push(membership);
    });
  }

  const unique = new Map<string, Omit<ProjectMembership, "id">>();
  candidates.forEach((membership) => {
    if (!projectIds.has(membership.projectId) || !memberIds.has(membership.memberId)) return;
    unique.set(`${membership.projectId}:${membership.memberId}`, membership);
  });

  projects.forEach((project) => {
    const projectMemberships = [...unique.values()].filter(
      (membership) => membership.projectId === project.id,
    );
    const creatorId = memberIds.has(project.createdByMemberId)
      ? project.createdByMemberId
      : projectMemberships[0]?.memberId;
    if (!creatorId) return;
    projectMemberships.forEach((membership) => {
      if (membership.permission === "owner" && membership.memberId !== creatorId) {
        unique.set(`${project.id}:${membership.memberId}`, {
          ...membership,
          permission: "admin",
        });
      }
    });
    const creator = members.find((member) => member.id === creatorId)!;
    unique.set(`${project.id}:${creatorId}`, {
      projectId: project.id,
      memberId: creatorId,
      role: unique.get(`${project.id}:${creatorId}`)?.role ?? creator.jobTitle,
      permission: "owner",
    });
  });

  return [...unique.values()].map((membership, index) => ({ id: index + 1, ...membership }));
}

export function migrateTaskflowData(
  input: TaskflowMigrationInput,
  seeds: TaskflowSeeds,
  currentMemberId = seeds.members[0]?.id,
): TaskflowState {
  const members = normalizeMembers(input, seeds);
  const projects = normalizeProjects(input, seeds, members);
  const teams = normalizeTeams(input, seeds, projects);
  const projectMemberships = normalizeMemberships(input, seeds, projects, members);
  const memberByInitials = new Map(members.map((member) => [member.initials, member.id]));
  const projectByName = new Map(projects.map((project) => [project.name, project]));
  const rawTasks = input.tasks?.length ? input.tasks : seeds.tasks;
  const tasks = uniqueById(
    rawTasks.flatMap((task): TaskRecord[] => {
      const project =
        projects.find((item) => item.id === task.projectId) ??
        projectByName.get(task.project ?? "");
      if (!project) return [];
      const allowed = new Set(
        projectMemberships
          .filter((membership) => membership.projectId === project.id)
          .map((membership) => membership.memberId),
      );
      const assigneeIds = [
        ...new Set([
          ...(task.assigneeIds ?? []),
          ...(task.assignees ?? [])
            .map((initials) => memberByInitials.get(initials))
            .filter((id): id is number => id !== undefined),
        ]),
      ].filter((id) => allowed.has(id));
      return [
        {
          id: task.id,
          projectId: project.id,
          assigneeIds,
          title: task.title,
          description: task.description ?? "",
          project: project.name,
          status: task.status ?? "To Do",
          priority: task.priority ?? "Medium",
          assignees: assigneeIds
            .map((id) => members.find((member) => member.id === id)?.initials)
            .filter((value): value is string => Boolean(value)),
          timeMode: task.timeMode ?? "deadline",
          dueDate: task.dueDate ?? "",
          dueTime: task.dueTime ?? "17:00",
          startDate: task.startDate ?? "",
          startTime: task.startTime ?? "09:00",
          endDate: task.endDate ?? "",
          endTime: task.endTime ?? "10:00",
          calendarTone: task.calendarTone ?? "primary",
          createdAt: task.createdAt ?? new Date(0).toISOString(),
          updatedAt: task.updatedAt ?? task.createdAt ?? new Date(0).toISOString(),
        },
      ];
    }),
  );
  const accessible = projects.filter(
    (project) =>
      project.status === "active" &&
      projectMemberships.some(
        (membership) =>
          membership.projectId === project.id && membership.memberId === currentMemberId,
      ),
  );
  const requested = Number(input.activeProjectId);
  return {
    version: TASKFLOW_SCHEMA_VERSION,
    projects,
    teams,
    members,
    projectMemberships,
    tasks,
    activeProjectId: accessible.some((project) => project.id === requested)
      ? requested
      : (accessible[0]?.id ?? 0),
  };
}
