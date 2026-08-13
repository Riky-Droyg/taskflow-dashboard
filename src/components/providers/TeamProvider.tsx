"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { ErrorState } from "@/components/ui/WorkspaceState/WorkspaceState";
import { getProjectMembership } from "@/lib/permissions/taskflow-permissions";
import {
  migrateTaskflowData,
  TASKFLOW_STORAGE_KEY,
  type TaskflowSeeds,
  type TaskflowState,
} from "@/lib/storage/taskflow-migration";
import {
  addProjectMember,
  archiveProjectRecord,
  createProjectWithOwner,
  createTaskForProject,
  createMember,
  createMemberForProject,
  deleteMember,
  deleteProjectRecord,
  deleteTaskForProject,
  removeProjectMember,
  transferProjectOwnership,
  updateProjectMember,
  updateProjectRecord,
  updateTaskForProject,
  type OperationResult,
} from "@/lib/taskflow/operations";
import type {
  MemberPermission,
  ProjectDraft,
  ProjectMembership,
  ProjectRecord,
  TaskDraft,
  TaskRecord,
  TeamMember,
  TeamRecord,
} from "@/types/taskflow";

const EMPTY_PROJECT: ProjectRecord = {
  id: 0,
  teamId: 0,
  createdByMemberId: 0,
  name: "No project selected",
  description: "Create a project to get started.",
  progress: 0,
  tasks: "0 / 0",
  startDate: "",
  endDate: "",
  initials: [],
  tone: "purple",
  status: "active",
};

interface TaskflowContextValue extends TaskflowState {
  currentMember?: TeamMember;
  authError?: string;
  activeProject: ProjectRecord;
  activeTeam?: TeamRecord;
  activeMembership?: ProjectMembership;
  activePermission?: MemberPermission;
  accessibleProjects: ProjectRecord[];
  activeProjectMembers: TeamMember[];
  activeProjectTasks: TaskRecord[];
  selectProject: (id: number) => OperationResult<ProjectRecord>;
  createProject: (
    draft: ProjectDraft,
  ) => OperationResult<{ project: ProjectRecord; team: TeamRecord; membership: ProjectMembership }>;
  updateProject: (id: number, draft: ProjectDraft) => OperationResult<ProjectRecord>;
  archiveProject: (id: number) => OperationResult<ProjectRecord>;
  removeProject: (id: number) => OperationResult<ProjectRecord>;
  addMemberToProject: (
    projectId: number,
    memberId: number,
    role: string,
    permission: MemberPermission,
  ) => OperationResult<ProjectMembership>;
  updateProjectMember: (
    membershipId: number,
    role: string,
    permission: MemberPermission,
  ) => OperationResult<ProjectMembership>;
  removeMemberFromProject: (
    projectId: number,
    memberId: number,
  ) => OperationResult<ProjectMembership>;
  transferOwnership: (projectId: number, memberId: number) => OperationResult<ProjectMembership>;
  setMembers: (members: TeamMember[]) => void;
  createMember: (draft: Omit<TeamMember, "id">) => OperationResult<TeamMember>;
  createMemberForProject: (
    projectId: number,
    draft: Omit<TeamMember, "id">,
    role: string,
    permission: MemberPermission,
  ) => OperationResult<{ member: TeamMember; membership: ProjectMembership }>;
  deleteMember: (id: number) => OperationResult<TeamMember>;
  createTask: (draft: TaskDraft) => OperationResult<TaskRecord>;
  updateTask: (id: number, draft: TaskDraft) => OperationResult<TaskRecord>;
  removeTask: (id: number) => OperationResult<TaskRecord>;
  resetTasks: () => void;
}

const TaskflowContext = createContext<TaskflowContextValue | null>(null);

export default function TeamProvider({
  children,
  teams,
  projects,
  members,
  projectMemberships,
  tasks,
}: TaskflowSeeds & { children: React.ReactNode }) {
  const { user } = useAuth();
  const seeds = useMemo(
    () => ({ teams, projects, members, projectMemberships, tasks }),
    [members, projectMemberships, projects, tasks, teams],
  );
  const seedMember = seeds.members.find(
    (member) => member.email.toLowerCase() === user.mail.toLowerCase(),
  );
  const [state, setState] = useState<TaskflowState>(() =>
    migrateTaskflowData({}, seeds, seedMember?.id),
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored =
          localStorage.getItem(TASKFLOW_STORAGE_KEY) ??
          localStorage.getItem("taskflow.state.v3") ??
          localStorage.getItem("taskflow.state.v2");
        const legacy = stored
          ? JSON.parse(stored)
          : {
              projects: JSON.parse(localStorage.getItem("taskflow.projects") ?? "null"),
              teams: JSON.parse(localStorage.getItem("taskflow.teams") ?? "null"),
              members: JSON.parse(localStorage.getItem("taskflow.members") ?? "null"),
              tasks: JSON.parse(localStorage.getItem("taskflow.tasks.v1") ?? "null"),
              activeProjectId: Number(localStorage.getItem("taskflow.active-project")),
            };
        const migrated = migrateTaskflowData(legacy, seeds, seedMember?.id);
        setState(migrated);
        localStorage.setItem(TASKFLOW_STORAGE_KEY, JSON.stringify(migrated));
        [
          "taskflow.state.v3",
          "taskflow.state.v2",
          "taskflow.projects",
          "taskflow.teams",
          "taskflow.members",
          "taskflow.tasks.v1",
          "taskflow.active-project",
        ].forEach((key) => localStorage.removeItem(key));
      } catch {
        const fallback = migrateTaskflowData({}, seeds, seedMember?.id);
        setState(fallback);
        localStorage.setItem(TASKFLOW_STORAGE_KEY, JSON.stringify(fallback));
      }
    }, 0);
    const sync = (event: StorageEvent) => {
      if (event.key === TASKFLOW_STORAGE_KEY && event.newValue) {
        setState(migrateTaskflowData(JSON.parse(event.newValue), seeds, seedMember?.id));
      }
    };
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", sync);
    };
  }, [seedMember?.id, seeds]);

  function commit(next: TaskflowState) {
    setState(next);
    localStorage.setItem(TASKFLOW_STORAGE_KEY, JSON.stringify(next));
  }

  function apply<T>(operation: (current: TaskflowState) => OperationResult<T>) {
    const result = operation(state);
    if (result.ok) commit(result.state);
    return result;
  }

  const currentMember = state.members.find(
    (member) => member.email.toLowerCase() === user.mail.toLowerCase(),
  );
  const accessibleProjects = state.projects.filter((project) =>
    state.projectMemberships.some(
      (membership) =>
        membership.projectId === project.id && membership.memberId === currentMember?.id,
    ),
  );
  const activeProject =
    accessibleProjects.find((project) => project.id === state.activeProjectId) ??
    accessibleProjects[0] ??
    EMPTY_PROJECT;
  const activeTeam = state.teams.find((team) => team.projectId === activeProject.id);
  const activeMembership = getProjectMembership(
    state.projectMemberships,
    activeProject.id,
    currentMember?.id,
  );
  const activePermission = activeMembership?.permission;
  const activeMemberIds = new Set(
    state.projectMemberships
      .filter((membership) => membership.projectId === activeProject.id)
      .map((membership) => membership.memberId),
  );
  const activeProjectMembers = state.members.filter((member) => activeMemberIds.has(member.id));
  const activeProjectTasks = state.tasks.filter((task) => task.projectId === activeProject.id);

  function selectProject(id: number): OperationResult<ProjectRecord> {
    const project = accessibleProjects.find((item) => item.id === id && item.status === "active");
    if (!project)
      return { ok: false, code: "PERMISSION_DENIED", message: "You cannot access this project." };
    const next = { ...state, activeProjectId: id };
    commit(next);
    return { ok: true, data: project, state: next };
  }

  return (
    <TaskflowContext.Provider
      value={{
        ...state,
        currentMember,
        authError: currentMember ? undefined : "The signed-in account is not available in Members.",
        activeProject,
        activeTeam,
        activeMembership,
        activePermission,
        accessibleProjects,
        activeProjectMembers,
        activeProjectTasks,
        selectProject,
        createProject: (draft) =>
          apply((current) => createProjectWithOwner(current, draft, currentMember)),
        updateProject: (id, draft) =>
          apply((current) => updateProjectRecord(current, id, draft, currentMember?.id)),
        archiveProject: (id) =>
          apply((current) => archiveProjectRecord(current, id, currentMember?.id)),
        removeProject: (id) =>
          apply((current) => deleteProjectRecord(current, id, currentMember?.id)),
        addMemberToProject: (projectId, memberId, role, permission) =>
          apply((current) =>
            addProjectMember(current, projectId, memberId, role, permission, currentMember?.id),
          ),
        updateProjectMember: (membershipId, role, permission) =>
          apply((current) =>
            updateProjectMember(current, membershipId, { role, permission }, currentMember?.id),
          ),
        removeMemberFromProject: (projectId, memberId) =>
          apply((current) => removeProjectMember(current, projectId, memberId, currentMember?.id)),
        transferOwnership: (projectId, memberId) =>
          apply((current) =>
            transferProjectOwnership(current, projectId, memberId, currentMember?.id),
          ),
        setMembers: (members) => commit({ ...state, members }),
        createMember: (draft) => apply((current) => createMember(current, draft)),
        createMemberForProject: (projectId, draft, role, permission) =>
          apply((current) =>
            createMemberForProject(current, projectId, draft, role, permission, currentMember?.id),
          ),
        deleteMember: (id) => apply((current) => deleteMember(current, id, currentMember?.id)),
        createTask: (draft) =>
          apply((current) => createTaskForProject(current, draft, currentMember?.id)),
        updateTask: (id, draft) =>
          apply((current) => updateTaskForProject(current, id, draft, currentMember?.id)),
        removeTask: (id) =>
          apply((current) => deleteTaskForProject(current, id, currentMember?.id)),
        resetTasks: () =>
          commit({ ...state, tasks: migrateTaskflowData({}, seeds, currentMember?.id).tasks }),
      }}
    >
      {currentMember ? (
        children
      ) : (
        <main style={{ padding: 24, width: "100%" }}>
          <ErrorState
            title="Account is not connected"
            message="The signed-in account is not available in Members. Reload the local data or connect the account before continuing."
          />
        </main>
      )}
    </TaskflowContext.Provider>
  );
}

export function useTaskflow() {
  const value = useContext(TaskflowContext);
  if (!value) throw new Error("useTaskflow must be used inside TeamProvider");
  return value;
}

export const useTeam = useTaskflow;
