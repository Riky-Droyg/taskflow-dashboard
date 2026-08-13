// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  projectMemberships,
  projects,
  tasks,
  teamMembers,
  teams,
  testDataAccount,
} from "@/app/main.config";
import AuthProvider from "@/components/providers/AuthProvider";
import TeamProvider from "@/components/providers/TeamProvider";
import TaskFormModal from "./TaskFormModal";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("TaskFormModal", () => {
  it("shows validation and keeps the modal open for an incomplete task", async () => {
    const onSubmit = vi.fn();
    render(
      <AuthProvider user={testDataAccount}>
        <TeamProvider
          teams={teams}
          projects={projects}
          members={teamMembers}
          projectMemberships={projectMemberships}
          tasks={tasks}
        >
          <TaskFormModal isOpen projects={[projects[0]]} onClose={vi.fn()} onSubmit={onSubmit} />
        </TeamProvider>
      </AuthProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Create task" }));
    expect(
      screen.getByText("Complete all required fields and select at least one assignee."),
    ).toBeTruthy();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
