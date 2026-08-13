import type { TaskflowState } from "@/lib/storage/taskflow-migration";
import { getProjectPermission, taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import type {
  MemberPermission,
  ProjectDraft,
  ProjectMembership,
  ProjectRecord,
  TaskDraft,
  TaskRecord,
  TaskStatus,
  TeamMember,
  TeamRecord,
} from "@/types/taskflow";

export type OperationErrorCode =
  | "UNAUTHENTICATED"
  | "PROJECT_NOT_FOUND"
  | "MEMBER_NOT_FOUND"
  | "MEMBERSHIP_NOT_FOUND"
  | "PERMISSION_DENIED"
  | "OWNER_REQUIRED"
  | "LAST_OWNER"
  | "TASK_NOT_FOUND"
  | "ASSIGNEE_NOT_IN_PROJECT"
  | "PROJECT_HAS_TASKS"
  | "VALIDATION_ERROR";

export type OperationResult<T> =
  | { ok: true; data: T; state: TaskflowState }
  | { ok: false; code: OperationErrorCode; message: string };

const fail = (code: OperationErrorCode, message: string): OperationResult<never> => ({
  ok: false,
  code,
  message,
});
const nextId = (items: { id: number }[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

function permission(state: TaskflowState, projectId: number, memberId?: number) {
  return getProjectPermission(state.projectMemberships, projectId, memberId);
}

function teamTone(tone: ProjectDraft["tone"]): TeamRecord["tone"] {
  if (tone === "orange" || tone === "green") return tone;
  if (tone === "blue" || tone === "cyan") return "blue";
  return "purple";
}

export function createProjectWithOwner(
  state: TaskflowState,
  draft: ProjectDraft,
  creator?: TeamMember,
): OperationResult<{ project: ProjectRecord; team: TeamRecord; membership: ProjectMembership }> {
  if (!creator) return fail("UNAUTHENTICATED", "Sign in before creating a project.");
  if (!draft.name.trim() || !draft.description.trim()) {
    return fail("VALIDATION_ERROR", "Project name and description are required.");
  }
  const projectId = nextId(state.projects);
  const project: ProjectRecord = {
    ...draft,
    id: projectId,
    teamId: nextId(state.teams),
    createdByMemberId: creator.id,
    initials: [creator.initials],
  };
  const team: TeamRecord = {
    id: project.teamId,
    projectId,
    name: project.name,
    description: project.description,
    tone: teamTone(project.tone),
  };
  const membership: ProjectMembership = {
    id: nextId(state.projectMemberships),
    projectId,
    memberId: creator.id,
    role: creator.jobTitle,
    permission: "owner",
  };
  return {
    ok: true,
    data: { project, team, membership },
    state: {
      ...state,
      projects: [...state.projects, project],
      teams: [...state.teams, team],
      projectMemberships: [...state.projectMemberships, membership],
      activeProjectId: projectId,
    },
  };
}

export function updateProjectRecord(
  state: TaskflowState,
  projectId: number,
  draft: ProjectDraft,
  actorId?: number,
): OperationResult<ProjectRecord> {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return fail("PROJECT_NOT_FOUND", "Project not found.");
  if (!taskflowPermissions.canManageProject(permission(state, projectId, actorId))) {
    return fail("PERMISSION_DENIED", "Only the project owner can edit this project.");
  }
  const updated = {
    ...draft,
    id: project.id,
    teamId: project.teamId,
    createdByMemberId: project.createdByMemberId,
  };
  return {
    ok: true,
    data: updated,
    state: {
      ...state,
      projects: state.projects.map((item) => (item.id === projectId ? updated : item)),
      teams: state.teams.map((team) =>
        team.projectId === projectId
          ? { ...team, name: updated.name, description: updated.description }
          : team,
      ),
      tasks: state.tasks.map((task) =>
        task.projectId === projectId ? { ...task, project: updated.name } : task,
      ),
    },
  };
}

export function archiveProjectRecord(
  state: TaskflowState,
  projectId: number,
  actorId?: number,
): OperationResult<ProjectRecord> {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return fail("PROJECT_NOT_FOUND", "Project not found.");
  if (!taskflowPermissions.canArchiveProject(permission(state, projectId, actorId))) {
    return fail("PERMISSION_DENIED", "Only the project owner can archive this project.");
  }
  const updated = { ...project, status: "archived" as const };
  const projects = state.projects.map((item) => (item.id === projectId ? updated : item));
  const fallback = projects.find(
    (item) => item.status === "active" && Boolean(permission(state, item.id, actorId)),
  );
  return {
    ok: true,
    data: updated,
    state: {
      ...state,
      projects,
      activeProjectId:
        state.activeProjectId === projectId ? (fallback?.id ?? 0) : state.activeProjectId,
    },
  };
}

export function deleteProjectRecord(
  state: TaskflowState,
  projectId: number,
  actorId?: number,
): OperationResult<ProjectRecord> {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return fail("PROJECT_NOT_FOUND", "Project not found.");
  if (!taskflowPermissions.canDeleteProject(permission(state, projectId, actorId))) {
    return fail("PERMISSION_DENIED", "Only the project owner can delete this project.");
  }
  if (state.tasks.some((task) => task.projectId === projectId)) {
    return fail("PROJECT_HAS_TASKS", "Archive projects that still contain tasks.");
  }
  const projects = state.projects.filter((item) => item.id !== projectId);
  const fallback = projects.find(
    (item) => item.status === "active" && Boolean(permission(state, item.id, actorId)),
  );
  return {
    ok: true,
    data: project,
    state: {
      ...state,
      projects,
      teams: state.teams.filter((team) => team.projectId !== projectId),
      projectMemberships: state.projectMemberships.filter((item) => item.projectId !== projectId),
      activeProjectId:
        state.activeProjectId === projectId ? (fallback?.id ?? 0) : state.activeProjectId,
    },
  };
}

export function addProjectMember(
  state: TaskflowState,
  projectId: number,
  memberId: number,
  role: string,
  memberPermission: MemberPermission,
  actorId?: number,
): OperationResult<ProjectMembership> {
  if (!state.projects.some((project) => project.id === projectId))
    return fail("PROJECT_NOT_FOUND", "Project not found.");
  if (!state.members.some((member) => member.id === memberId))
    return fail("MEMBER_NOT_FOUND", "Member not found.");
  const actorPermission = permission(state, projectId, actorId);
  if (!taskflowPermissions.canManageMembers(actorPermission))
    return fail("PERMISSION_DENIED", "You cannot manage this project's members.");
  if (memberPermission === "owner" && actorPermission !== "owner")
    return fail("OWNER_REQUIRED", "Only an owner can assign another owner.");
  const existing = state.projectMemberships.find(
    (item) => item.projectId === projectId && item.memberId === memberId,
  );
  if (existing) return fail("VALIDATION_ERROR", "This member already belongs to the project.");
  const membership = {
    id: nextId(state.projectMemberships),
    projectId,
    memberId,
    role: role.trim(),
    permission: memberPermission,
  };
  return {
    ok: true,
    data: membership,
    state: { ...state, projectMemberships: [...state.projectMemberships, membership] },
  };
}

export function createMember(
  state: TaskflowState,
  draft: Omit<TeamMember, "id">,
): OperationResult<TeamMember> {
  if (state.members.some((member) => member.email === draft.email.toLowerCase())) {
    return fail("VALIDATION_ERROR", "A member with this email already exists.");
  }
  const member = { ...draft, id: nextId(state.members), email: draft.email.toLowerCase() };
  return { ok: true, data: member, state: { ...state, members: [...state.members, member] } };
}

export function createMemberForProject(
  state: TaskflowState,
  projectId: number,
  draft: Omit<TeamMember, "id">,
  role: string,
  memberPermission: MemberPermission,
  actorId?: number,
): OperationResult<{ member: TeamMember; membership: ProjectMembership }> {
  const created = createMember(state, draft);
  if (!created.ok) return created;
  const added = addProjectMember(
    created.state,
    projectId,
    created.data.id,
    role,
    memberPermission,
    actorId,
  );
  if (!added.ok) return added;
  return {
    ok: true,
    data: { member: created.data, membership: added.data },
    state: added.state,
  };
}

export function deleteMember(
  state: TaskflowState,
  memberId: number,
  actorId?: number,
): OperationResult<TeamMember> {
  const member = state.members.find((item) => item.id === memberId);
  if (!member) return fail("MEMBER_NOT_FOUND", "Member not found.");
  const owned = state.projectMemberships.filter(
    (item) => item.memberId === memberId && item.permission === "owner",
  );
  if (owned.length) return fail("LAST_OWNER", "Transfer ownership before deleting this member.");
  const manageable = state.projectMemberships
    .filter((item) => item.memberId === memberId)
    .every((item) =>
      taskflowPermissions.canManageMembers(permission(state, item.projectId, actorId)),
    );
  if (!manageable)
    return fail("PERMISSION_DENIED", "You cannot delete this member from every project.");
  return {
    ok: true,
    data: member,
    state: {
      ...state,
      members: state.members.filter((item) => item.id !== memberId),
      projectMemberships: state.projectMemberships.filter((item) => item.memberId !== memberId),
      tasks: state.tasks.map((task) => ({
        ...task,
        assigneeIds: task.assigneeIds.filter((id) => id !== memberId),
        assignees: task.assigneeIds
          .filter((id) => id !== memberId)
          .map((id) => state.members.find((item) => item.id === id)?.initials)
          .filter((value): value is string => Boolean(value)),
      })),
    },
  };
}

export function updateProjectMember(
  state: TaskflowState,
  membershipId: number,
  changes: Pick<ProjectMembership, "role" | "permission">,
  actorId?: number,
): OperationResult<ProjectMembership> {
  const membership = state.projectMemberships.find((item) => item.id === membershipId);
  if (!membership) return fail("MEMBERSHIP_NOT_FOUND", "Project membership not found.");
  const actorPermission = permission(state, membership.projectId, actorId);
  if (!taskflowPermissions.canManageMembers(actorPermission))
    return fail("PERMISSION_DENIED", "You cannot manage this project's members.");
  if (
    (membership.permission === "owner" || changes.permission === "owner") &&
    actorPermission !== "owner"
  )
    return fail("OWNER_REQUIRED", "Only an owner can change owner access.");
  if (membership.permission === "owner" && changes.permission !== "owner")
    return fail("LAST_OWNER", "Transfer ownership before changing the owner's access.");
  const updated = { ...membership, role: changes.role.trim(), permission: changes.permission };
  return {
    ok: true,
    data: updated,
    state: {
      ...state,
      projectMemberships: state.projectMemberships.map((item) =>
        item.id === membershipId ? updated : item,
      ),
    },
  };
}

export function removeProjectMember(
  state: TaskflowState,
  projectId: number,
  memberId: number,
  actorId?: number,
): OperationResult<ProjectMembership> {
  const membership = state.projectMemberships.find(
    (item) => item.projectId === projectId && item.memberId === memberId,
  );
  if (!membership) return fail("MEMBERSHIP_NOT_FOUND", "Project membership not found.");
  if (!taskflowPermissions.canManageMembers(permission(state, projectId, actorId)))
    return fail("PERMISSION_DENIED", "You cannot manage this project's members.");
  if (membership.permission === "owner")
    return fail("LAST_OWNER", "Transfer ownership before removing the owner.");
  return {
    ok: true,
    data: membership,
    state: {
      ...state,
      projectMemberships: state.projectMemberships.filter((item) => item.id !== membership.id),
      tasks: state.tasks.map((task) =>
        task.projectId === projectId
          ? {
              ...task,
              assigneeIds: task.assigneeIds.filter((id) => id !== memberId),
              assignees: task.assigneeIds
                .filter((id) => id !== memberId)
                .map((id) => state.members.find((member) => member.id === id)?.initials)
                .filter((value): value is string => Boolean(value)),
            }
          : task,
      ),
    },
  };
}

export function transferProjectOwnership(
  state: TaskflowState,
  projectId: number,
  nextOwnerId: number,
  actorId?: number,
): OperationResult<ProjectMembership> {
  if (permission(state, projectId, actorId) !== "owner")
    return fail("OWNER_REQUIRED", "Only the owner can transfer ownership.");
  const nextOwner = state.projectMemberships.find(
    (item) => item.projectId === projectId && item.memberId === nextOwnerId,
  );
  if (!nextOwner) return fail("MEMBERSHIP_NOT_FOUND", "The new owner must belong to the project.");
  const memberships = state.projectMemberships.map((item) =>
    item.projectId !== projectId
      ? item
      : item.memberId === nextOwnerId
        ? { ...item, permission: "owner" as const }
        : item.permission === "owner"
          ? { ...item, permission: "admin" as const }
          : item,
  );
  const updated = memberships.find((item) => item.id === nextOwner.id)!;
  return {
    ok: true,
    data: updated,
    state: {
      ...state,
      projectMemberships: memberships,
      projects: state.projects.map((project) =>
        project.id === projectId ? { ...project, createdByMemberId: nextOwnerId } : project,
      ),
    },
  };
}

function validateAssignees(state: TaskflowState, draft: TaskDraft) {
  const allowed = new Set(
    state.projectMemberships
      .filter((item) => item.projectId === draft.projectId)
      .map((item) => item.memberId),
  );
  return draft.assigneeIds.length > 0 && draft.assigneeIds.every((id) => allowed.has(id));
}

function hydrateTask(state: TaskflowState, draft: TaskDraft) {
  const project = state.projects.find((item) => item.id === draft.projectId)!;
  return {
    ...draft,
    project: project.name,
    assignees: draft.assigneeIds
      .map((id) => state.members.find((member) => member.id === id)?.initials)
      .filter((value): value is string => Boolean(value)),
  };
}

export function createTaskForProject(
  state: TaskflowState,
  draft: TaskDraft,
  actorId?: number,
  timestamp = new Date().toISOString(),
): OperationResult<TaskRecord> {
  if (!state.projects.some((project) => project.id === draft.projectId))
    return fail("PROJECT_NOT_FOUND", "Project not found.");
  if (!taskflowPermissions.canCreateTask(permission(state, draft.projectId, actorId)))
    return fail("PERMISSION_DENIED", "You cannot create tasks in this project.");
  if (!validateAssignees(state, draft))
    return fail("ASSIGNEE_NOT_IN_PROJECT", "Every assignee must belong to the project.");
  const task = {
    ...hydrateTask(state, draft),
    id: nextId(state.tasks),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  return { ok: true, data: task, state: { ...state, tasks: [...state.tasks, task] } };
}

export function updateTaskForProject(
  state: TaskflowState,
  taskId: number,
  draft: TaskDraft,
  actorId?: number,
  timestamp = new Date().toISOString(),
): OperationResult<TaskRecord> {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return fail("TASK_NOT_FOUND", "Task not found.");
  const isAssignee = Boolean(actorId && task.assigneeIds.includes(actorId));
  if (!taskflowPermissions.canEditTask(permission(state, task.projectId, actorId), isAssignee))
    return fail("PERMISSION_DENIED", "You cannot edit this task.");
  if (!validateAssignees(state, draft))
    return fail("ASSIGNEE_NOT_IN_PROJECT", "Every assignee must belong to the project.");
  const updated = { ...task, ...hydrateTask(state, draft), updatedAt: timestamp };
  return {
    ok: true,
    data: updated,
    state: { ...state, tasks: state.tasks.map((item) => (item.id === taskId ? updated : item)) },
  };
}

export function deleteTaskForProject(
  state: TaskflowState,
  taskId: number,
  actorId?: number,
): OperationResult<TaskRecord> {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return fail("TASK_NOT_FOUND", "Task not found.");
  if (!taskflowPermissions.canDeleteTask(permission(state, task.projectId, actorId)))
    return fail("PERMISSION_DENIED", "You cannot delete this task.");
  return {
    ok: true,
    data: task,
    state: { ...state, tasks: state.tasks.filter((item) => item.id !== taskId) },
  };
}

export function changeTaskStatus(
  state: TaskflowState,
  taskId: number,
  status: TaskStatus,
  actorId?: number,
): OperationResult<TaskRecord> {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return fail("TASK_NOT_FOUND", "Task not found.");
  return updateTaskForProject(state, taskId, { ...task, status }, actorId);
}
