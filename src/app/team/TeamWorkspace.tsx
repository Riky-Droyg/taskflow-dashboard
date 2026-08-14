"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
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

function sharedMembers(teams: ServerTeam[]): SharedMember[] {
  const values = new Map<string, SharedMember>();
  for (const team of teams)
    for (const member of team.members) {
      const current = values.get(member.id);
      const project = { id: team.id, name: team.name };
      if (current) current.sharedProjects.push(project);
      else
        values.set(member.id, {
          id: member.id,
          name: member.name,
          email: member.email,
          image: member.image,
          jobTitle: member.jobTitle,
          initials: member.initials,
          sharedProjects: [project],
        });
    }
  return [...values.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export default function TeamWorkspace({
  initialTeams,
  initialProjectId,
  initialInvitations,
}: {
  initialTeams: ServerTeam[];
  initialProjectId?: string;
  initialInvitations: ServerInvitation[];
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
  const members = useMemo(() => sharedMembers(initialTeams), [initialTeams]);

  useEffect(() => {
    if (initialProjectId) void setActiveProjectAction(initialProjectId);
  }, [initialProjectId]);

  const openTeam = (projectId: string) => {
    setScreen({ mode: "details", projectId });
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
    return <MembersView members={members} onBack={() => setScreen({ mode: "list" })} />;
  if (team)
    return (
      <>
        <TeamDetailsView
          team={team}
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
                  ? updateProjectMemberAction(team.id, form.member.membershipId, value)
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
