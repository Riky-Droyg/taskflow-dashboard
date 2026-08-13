// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectDetailsModal from "./ProjectDetailsModal";
import type { ServerProject } from "@/types/server-project";

afterEach(cleanup);

const project: ServerProject = {
  id: "project-1",
  name: "TaskFlow",
  description: "Project description",
  tone: "purple",
  startDate: "",
  endDate: "",
  status: "active",
  permission: "owner",
  role: "Owner",
  progress: 0,
  completedTasks: 0,
  totalTasks: 0,
  members: [],
  updatedAt: new Date().toISOString(),
};

describe("ProjectDetailsModal", () => {
  it("offers navigation to the selected project's tasks and team", async () => {
    const onViewTasks = vi.fn();
    const onViewTeam = vi.fn();
    render(
      <ProjectDetailsModal
        project={project}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onViewTasks={onViewTasks}
        onViewTeam={onViewTeam}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "View project tasks" }));
    await userEvent.click(screen.getByRole("button", { name: "View project team" }));
    expect(onViewTasks).toHaveBeenCalledOnce();
    expect(onViewTeam).toHaveBeenCalledOnce();
  });
});
