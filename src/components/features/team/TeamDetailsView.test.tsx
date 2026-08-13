// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { projectMemberships, teamMembers, teamMetrics, teams } from "@/app/main.config";
import TeamDetailsView from "./TeamDetailsView";

afterEach(cleanup);

describe("TeamDetailsView permissions", () => {
  it("hides member management actions from executors", () => {
    render(
      <TeamDetailsView
        team={teams[0]}
        members={[teamMembers[2]]}
        memberships={projectMemberships}
        metrics={teamMetrics}
        query=""
        role="all"
        isActive
        canManageMembers={false}
        memberToRemove={null}
        memberModal={null}
        onQueryChange={vi.fn()}
        onRoleChange={vi.fn()}
        onBack={vi.fn()}
        onAddMember={vi.fn()}
        onManageMembers={vi.fn()}
        onEditMember={vi.fn()}
        onRequestRemove={vi.fn()}
        onCancelRemove={vi.fn()}
        onConfirmRemove={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Add Member" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });
});
