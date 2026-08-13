import { describe, expect, it } from "vitest";
import { projectMemberships, projects, tasks, teamMembers } from "@/app/main.config";
import {
  selectAccessibleProjects,
  selectActiveProjects,
  selectMembersForProject,
  selectTasksForProject,
} from "./selectors";

describe("normalized entity selectors", () => {
  it("keeps tasks linked after a project rename", () => {
    const renamed = { ...projects[0], name: "Renamed project" };
    expect(selectTasksForProject(tasks, renamed.id).map((task) => task.id)).toContain(2);
  });

  it("exposes team members as task assignee options", () => {
    expect(
      selectMembersForProject(projectMemberships, teamMembers, projects[0].id).map(
        (member) => member.id,
      ),
    ).toEqual(
      projectMemberships
        .filter((item) => item.projectId === projects[0].id)
        .map((item) => item.memberId),
    );
  });

  it("does not break existing tasks when a member leaves a team", () => {
    const membershipsWithoutMember = projectMemberships.filter(
      (item) => !(item.projectId === projects[0].id && item.memberId === teamMembers[0].id),
    );
    expect(
      selectMembersForProject(membershipsWithoutMember, teamMembers, projects[0].id),
    ).not.toContainEqual(teamMembers[0]);
    expect(tasks[1].assigneeIds).toContain(teamMembers[0].id);
  });

  it("filters project data by active project ID and persisted status", () => {
    expect(selectTasksForProject(tasks, projects[1].id)).toHaveLength(1);
    expect(selectActiveProjects([{ ...projects[0], status: "archived" }, projects[1]])).toEqual([
      projects[1],
    ]);
  });

  it("does not expose projects without membership", () => {
    const visible = selectAccessibleProjects(projects, projectMemberships, teamMembers[0].id);
    expect(visible.map((project) => project.id)).toEqual([1, 3, 4]);
    expect(visible.some((project) => project.id === 2)).toBe(false);
  });
});
