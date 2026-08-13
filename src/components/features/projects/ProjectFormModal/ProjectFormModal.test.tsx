// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectFormModal from "./ProjectFormModal";

afterEach(cleanup);

describe("ProjectFormModal", () => {
  it("validates required fields and manages body scroll", async () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    const { unmount } = render(<ProjectFormModal onClose={onClose} onSubmit={onSubmit} />);
    expect(document.body.style.overflow).toBe("hidden");
    await userEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect(screen.getByText("Name and description are required.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
