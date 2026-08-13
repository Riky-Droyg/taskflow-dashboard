import { describe, expect, it } from "vitest";
import { projectMemberships, projects, tasks, teamMembers, teams } from "@/app/main.config";
import { migrateTaskflowData } from "@/lib/storage/taskflow-migration";
import {
  addProjectMember,
  archiveProjectRecord,
  createProjectWithOwner,
  createTaskForProject,
  deleteProjectRecord,
  deleteMember,
  removeProjectMember,
  transferProjectOwnership,
  updateTaskForProject,
} from "./operations";

const seeds = { projects, tasks, members: teamMembers, teams, projectMemberships };
const state = () => migrateTaskflowData({}, seeds, 1);

describe("taskflow write operations", () => {
  it("lets an executor create a project and atomically become owner", () => {
    const initial = state();
    const creator = initial.members[2];
    const result = createProjectWithOwner(
      initial,
      {
        name: "API Platform",
        description: "Backend integration",
        progress: 0,
        tasks: "0 / 0",
        startDate: "",
        endDate: "",
        initials: [],
        tone: "cyan",
        status: "active",
      },
      creator,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.membership.permission).toBe("owner");
    expect(result.state.activeProjectId).toBe(result.data.project.id);
  });

  it("prevents an admin from deleting a project", () => {
    const result = deleteProjectRecord(state(), 1, 2);
    expect(result).toMatchObject({ ok: false, code: "PERMISSION_DENIED" });
  });

  it("allows an executor to edit only assigned tasks", () => {
    const base = state();
    const assigned = {
      ...base.tasks.find((task) => task.projectId === 1)!,
      id: 999,
      assigneeIds: [3],
      assignees: ["MS"],
    };
    const initial = { ...base, tasks: [...base.tasks, assigned] };
    const assignedResult = updateTaskForProject(
      initial,
      assigned.id,
      { ...assigned, title: "Updated" },
      3,
    );
    const foreign = initial.tasks.find(
      (task) => task.projectId === 1 && !task.assigneeIds.includes(3),
    )!;
    const foreignResult = updateTaskForProject(
      initial,
      foreign.id,
      { ...foreign, title: "Forbidden" },
      3,
    );
    expect(assignedResult.ok).toBe(true);
    expect(foreignResult).toMatchObject({ ok: false, code: "PERMISSION_DENIED" });
  });

  it("rejects assignees outside the project", () => {
    const initial = state();
    const result = createTaskForProject(
      initial,
      { ...tasks[0], projectId: 2, assigneeIds: [1] },
      4,
    );
    expect(result).toMatchObject({ ok: false, code: "ASSIGNEE_NOT_IN_PROJECT" });
  });

  it("transfers ownership and protects the last owner", () => {
    const initial = state();
    const transferred = transferProjectOwnership(initial, 1, 2, 1);
    expect(transferred.ok).toBe(true);
    const removal = removeProjectMember(initial, 1, 1, 1);
    expect(removal).toMatchObject({ ok: false, code: "LAST_OWNER" });
  });

  it("removes project membership without deleting the global member", () => {
    const initial = state();
    const result = removeProjectMember(initial, 1, 3, 1);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.members.some((member) => member.id === 3)).toBe(true);
  });

  it("archives the active project and selects an accessible fallback", () => {
    const result = archiveProjectRecord(state(), 1, 1);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.activeProjectId).toBe(3);
  });

  it("adds a member only when the actor can manage memberships", () => {
    const result = addProjectMember(state(), 3, 4, "Designer", "executor", 1);
    expect(result).toMatchObject({ ok: false, code: "PERMISSION_DENIED" });
  });

  it("deleting a global member cleans memberships and task assignees", () => {
    const base = state();
    const initial = {
      ...base,
      projectMemberships: base.projectMemberships
        .filter((item) => item.memberId !== 3 || item.projectId === 3)
        .map((item) =>
          item.projectId === 3
            ? {
                ...item,
                permission: item.memberId === 2 ? ("owner" as const) : ("executor" as const),
              }
            : item,
        ),
    };
    const result = deleteMember(initial, 3, 2);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.projectMemberships.some((item) => item.memberId === 3)).toBe(false);
    expect(result.state.tasks.some((task) => task.assigneeIds.includes(3))).toBe(false);
  });
});
