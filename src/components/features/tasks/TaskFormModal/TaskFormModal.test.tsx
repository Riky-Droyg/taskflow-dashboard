// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskFormModal from "./TaskFormModal";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("TaskFormModal", () => {
  it("shows validation and keeps the modal open for an incomplete task", async () => {
    const onSubmit = vi.fn();
    render(
      <TaskFormModal
        isOpen
        projects={[{ id: "project_1", name: "Project", permission: "owner", members: [] }]}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Create task" }));
    expect(
      screen.getByText("Add at least one member to this project team before creating a task."),
    ).toBeTruthy();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
