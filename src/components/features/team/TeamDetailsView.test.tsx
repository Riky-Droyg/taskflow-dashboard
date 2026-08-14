// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import TeamDetailsView from "./TeamDetailsView";
import type { ServerTeam } from "@/types/server-team";

vi.mock("@/server/actions/member-actions", () => ({
  loadProjectMembersPageAction: vi.fn(),
}));

afterEach(cleanup);
const team: ServerTeam = {
  id: "p1",
  name: "Team",
  description: "",
  tone: "purple",
  startDate: "",
  endDate: "",
  status: "active",
  permission: "executor",
  role: "Developer",
  progress: 0,
  completedTasks: 0,
  totalTasks: 0,
  updatedAt: new Date(0).toISOString(),
  members: [
    {
      id: "u1",
      membershipId: "m1",
      initials: "EX",
      name: "Executor",
      email: "executor@example.com",
      image: null,
      jobTitle: "Developer",
      role: "Developer",
      permission: "executor",
    },
  ],
};

describe("TeamDetailsView permissions", () => {
  it("hides member management actions from executors", () => {
    render(
      <TeamDetailsView
        team={team}
        initialMembers={team.members}
        initialNextCursor={null}
        initialTotal={team.members.length}
        pending={false}
        onBack={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
        onRemove={vi.fn()}
        onTransfer={vi.fn()}
        invitations={[]}
        onResendInvitation={vi.fn()}
        onCancelInvitation={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Add Member" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });
});
