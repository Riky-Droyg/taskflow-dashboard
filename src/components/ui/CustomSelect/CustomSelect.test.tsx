// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CustomSelect from "./CustomSelect";

describe("CustomSelect keyboard behavior", () => {
  it("closes with Escape and restores focus to its trigger", async () => {
    const user = userEvent.setup();
    render(
      <CustomSelect
        value="todo"
        options={[
          { value: "todo", label: "To Do" },
          { value: "progress", label: "In Progress" },
        ]}
        onChange={vi.fn()}
        ariaLabel="Task status"
      />,
    );

    const trigger = screen.getByRole("button", { name: "Task status" });
    await user.click(trigger);
    expect(screen.getByRole("listbox", { name: "Task status" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox", { name: "Task status" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
