import { describe, expect, it } from "vitest";
import { projectMemberships, projects, tasks, teamMembers, teams } from "@/app/main.config";
import { migrateTaskflowData, TASKFLOW_SCHEMA_VERSION } from "./taskflow-migration";

const seeds = { projects, tasks, members: teamMembers, teams, projectMemberships };

describe("taskflow storage migration v4", () => {
  it("migrates v2 team access into normalized memberships", () => {
    const state = migrateTaskflowData(
      {
        version: 2,
        projects,
        members: teamMembers,
        teams: [
          {
            ...teams[0],
            memberIds: [1, 2],
            memberEmails: [],
            memberAccess: {
              [teamMembers[0].email]: { role: teamMembers[0].jobTitle, permission: "owner" },
            },
          },
        ],
        tasks,
      },
      seeds,
      1,
    );
    expect(state.version).toBe(TASKFLOW_SCHEMA_VERSION);
    expect(
      state.projectMemberships.some(
        (item) => item.projectId === 1 && item.memberId === 1 && item.permission === "owner",
      ),
    ).toBe(true);
  });

  it("migrates v3 and preserves task relations and archived projects", () => {
    const state = migrateTaskflowData(
      {
        version: 3,
        projects: [{ ...projects[0], status: "archived" }],
        members: teamMembers,
        teams: [{ ...teams[0], memberIds: [1], memberEmails: [teamMembers[0].email] }],
        tasks: [tasks[1]],
      },
      seeds,
      1,
    );
    expect(state.projects[0].status).toBe("archived");
    expect(state.tasks[0].projectId).toBe(tasks[1].projectId);
  });

  it("repairs missing or multiple owners to exactly one creator owner", () => {
    const memberships = [
      { ...projectMemberships[0], permission: "admin" as const },
      { ...projectMemberships[1], permission: "owner" as const },
    ];
    const state = migrateTaskflowData(
      {
        version: 4,
        projects: [projects[0]],
        members: teamMembers,
        teams: [teams[0]],
        projectMemberships: memberships,
      },
      seeds,
      1,
    );
    const owners = state.projectMemberships.filter(
      (item) => item.projectId === 1 && item.permission === "owner",
    );
    expect(owners).toHaveLength(1);
    expect(owners[0].memberId).toBe(projects[0].createdByMemberId);
  });

  it("drops duplicate and dangling memberships", () => {
    const duplicate = projectMemberships[0];
    const state = migrateTaskflowData(
      {
        version: 4,
        projects: [projects[0]],
        members: teamMembers,
        teams: [teams[0]],
        projectMemberships: [
          duplicate,
          { ...duplicate, id: 999 },
          { id: 1000, projectId: 999, memberId: 1, role: "Ghost", permission: "owner" },
          { id: 1001, projectId: 1, memberId: 999, role: "Ghost", permission: "executor" },
        ],
      },
      seeds,
      1,
    );
    expect(
      state.projectMemberships.filter((item) => item.projectId === 1 && item.memberId === 1),
    ).toHaveLength(1);
    expect(
      state.projectMemberships.some((item) => item.projectId === 999 || item.memberId === 999),
    ).toBe(false);
  });

  it("falls back to an accessible active project", () => {
    const state = migrateTaskflowData(
      { version: 4, projects, members: teamMembers, teams, projectMemberships, activeProjectId: 2 },
      seeds,
      1,
    );
    expect(state.activeProjectId).toBe(1);
  });
});
