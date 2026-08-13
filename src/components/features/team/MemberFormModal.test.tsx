// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MemberFormModal from "./MemberFormModal";

afterEach(cleanup);

describe("MemberFormModal", () => {
  it("does not save an incomplete member and closes with Escape", async () => {
    const onSave = vi.fn();
    const onClose = vi.fn();
    render(
      <MemberFormModal
        projectId="project_1"
        actorPermission="owner"
        pending={false}
        onSearch={vi.fn()}
        onInvite={vi.fn()}
        onClose={onClose}
        onSave={onSave}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
