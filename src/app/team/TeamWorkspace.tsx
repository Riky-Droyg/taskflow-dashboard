"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import TeamListView from "@/components/features/team/TeamListView";
import TeamDetailsView from "@/components/features/team/TeamDetailsView";
import MembersView from "@/components/features/team/MembersView";
import MemberFormModal from "@/components/features/team/MemberFormModal";
import {
  addProjectMemberAction,
  removeProjectMemberAction,
  searchUsersAction,
  transferOwnershipAction,
  updateProjectMemberAction,
} from "@/server/actions/member-actions";
import type { ServerProjectMember, ServerTeam, SharedMember } from "@/types/server-team";
import {
  cancelInvitationAction,
  createInvitationAction,
  resendInvitationAction,
} from "@/server/actions/invitation-actions";
import { setActiveProjectAction } from "@/server/actions/active-project-actions";
import type { ServerInvitation } from "@/types/server-invitation";

type Screen = { mode: "list" } | { mode: "members" } | { mode: "details"; projectId: string };
type FormState = { member?: ServerProjectMember } | null;

export default function TeamWorkspace({
  initialTeams,
  initialProjectId,
  initialInvitations,
  initialProjectMembers,
  initialProjectMembersCursor,
  initialProjectMembersTotal,
  initialSharedMembers,
  initialSharedMembersCursor,
  initialSharedMembersTotal,
}: {
  initialTeams: ServerTeam[];
  initialProjectId?: string;
  initialInvitations: ServerInvitation[];
  initialProjectMembers: ServerProjectMember[];
  initialProjectMembersCursor: string | null;
  initialProjectMembersTotal: number;
  initialSharedMembers: SharedMember[];
  initialSharedMembersCursor: string | null;
  initialSharedMembersTotal: number;
}) {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>(
    initialProjectId && initialTeams.some(({ id }) => id === initialProjectId)
      ? { mode: "details", projectId: initialProjectId }
      : { mode: "list" },
  );
  const [form, setForm] = useState<FormState>(null);
  const [removeTarget, setRemoveTarget] = useState<ServerProjectMember | null>(null);
  const [transferTarget, setTransferTarget] = useState<ServerProjectMember | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const team =
    screen.mode === "details" ? initialTeams.find(({ id }) => id === screen.projectId) : undefined;

  useEffect(() => {
    if (initialProjectId) void setActiveProjectAction(initialProjectId);
  }, [initialProjectId]);

  const openTeam = (projectId: string) => {
    startTransition(async () => {
      const result = await setActiveProjectAction(projectId);
      if (!result.success) return setError(result.error.message);
      router.push(`/team?project=${encodeURIComponent(projectId)}`);
    });
  };

  const closeTeam = () => {
    setScreen({ mode: "list" });
    router.push("/team");
  };

  const run = (operation: () => Promise<{ success: boolean; error?: { message: string } }>) => {
    setError("");
    startTransition(async () => {
      const result = await operation();
      if (!result.success) return setError(result.error?.message ?? "The operation failed.");
      setForm(null);
      setRemoveTarget(null);
      setTransferTarget(null);
      router.refresh();
    });
  };

  if (screen.mode === "members")
    return (
      <MembersView
        initialMembers={initialSharedMembers}
        initialNextCursor={initialSharedMembersCursor}
        initialTotal={initialSharedMembersTotal}
        onBack={() => setScreen({ mode: "list" })}
      />
    );
  if (team)
    return (
      <>
        <TeamDetailsView
          team={team}
          initialMembers={initialProjectMembers}
          initialNextCursor={initialProjectMembersCursor}
          initialTotal={initialProjectMembersTotal}
          pending={pending}
          error={error}
          onBack={closeTeam}
          onAdd={() => setForm({})}
          onEdit={(member) => setForm({ member })}
          onRemove={setRemoveTarget}
          onTransfer={setTransferTarget}
          invitations={initialInvitations.filter(({ projectId }) => projectId === team.id)}
          onResendInvitation={(id) => run(() => resendInvitationAction(id))}
          onCancelInvitation={(id) => run(() => cancelInvitationAction(id))}
        />
        {form ? (
          <MemberFormModal
            projectId={team.id}
            actorPermission={team.permission}
            member={form.member}
            pending={pending}
            error={error}
            onSearch={(query) => searchUsersAction(team.id, query)}
            onInvite={(value) => createInvitationAction(team.id, value)}
            onClose={() => {
              setForm(null);
              setError("");
            }}
            onSave={(value) =>
              run(() =>
                form.member
                  ? updateProjectMemberAction(team.id, form.member.membershipId, {
                      role: value.role,
                      permission: value.permission,
                    })
                  : addProjectMemberAction(team.id, value),
              )
            }
          />
        ) : null}
        {removeTarget ? (
          <ConfirmModal
            title="Remove member from team?"
            description={`“${removeTarget.name}” will lose access to ${team.name}. Their user account will remain unchanged.`}
            confirmLabel="Remove member"
            onCancel={() => setRemoveTarget(null)}
            onConfirm={() =>
              run(() => removeProjectMemberAction(team.id, removeTarget.membershipId))
            }
          />
        ) : null}
        {transferTarget ? (
          <ConfirmModal
            tone="warning"
            title="Transfer project ownership?"
            description={`${transferTarget.name} will become Owner. Your access will change to Admin.`}
            confirmLabel="Transfer ownership"
            onCancel={() => setTransferTarget(null)}
            onConfirm={() => run(() => transferOwnershipAction(team.id, transferTarget.id))}
          />
        ) : null}
      </>
    );
  return (
    <TeamListView
      teams={initialTeams}
      onOpenMembers={() => setScreen({ mode: "members" })}
      onOpenTeam={openTeam}
    />
  );
}
