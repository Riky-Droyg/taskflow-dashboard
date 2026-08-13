"use client";

import { useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import TeamListView from "@/components/features/team/TeamListView";
import TeamDetailsView from "@/components/features/team/TeamDetailsView";
import MembersView from "@/components/features/team/MembersView";
import MemberFormModal from "@/components/features/team/MemberFormModal";
import { getProjectPermission, taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import { useTeam } from "@/components/providers/TeamProvider";
import type {
  MemberPermission,
  ProjectMembership,
  TeamMember,
  WorkspaceMetric,
} from "@/types/taskflow";

type Screen = { mode: "list" } | { mode: "members" } | { mode: "details"; teamId: number };
type MemberForm = {
  mode: "global" | "project";
  member?: TeamMember;
  membership?: ProjectMembership;
};

const avatarTones: TeamMember["avatarTone"][] = ["primary", "green", "orange", "rose"];

export default function TeamWorkspace({ metrics }: { metrics: WorkspaceMetric[] }) {
  const {
    teams,
    members,
    projectMemberships,
    currentMember,
    activeProject,
    createMember,
    createMemberForProject,
    deleteMember,
    addMemberToProject,
    updateProjectMember,
    removeMemberFromProject,
    transferOwnership,
    setMembers,
  } = useTeam();
  const [screen, setScreen] = useState<Screen>({ mode: "list" });
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [form, setForm] = useState<MemberForm | null>(null);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null);

  const viewedTeam =
    screen.mode === "details" ? teams.find((team) => team.id === screen.teamId) : undefined;
  const viewedMemberships = viewedTeam
    ? projectMemberships.filter((item) => item.projectId === viewedTeam.projectId)
    : [];
  const viewedMembers = viewedMemberships
    .map((membership) => members.find((member) => member.id === membership.memberId))
    .filter((member): member is TeamMember => Boolean(member));
  const normalizedQuery = query.trim().toLowerCase();
  const visibleMembers = viewedMembers.filter((member) => {
    const membership = viewedMemberships.find((item) => item.memberId === member.id);
    const matchesQuery =
      member.name.toLowerCase().includes(normalizedQuery) || member.email.includes(normalizedQuery);
    const matchesRole =
      role === "all" ||
      (role === "design"
        ? /design/i.test(membership?.role ?? "")
        : role === "development"
          ? /developer/i.test(membership?.role ?? "")
          : /manager/i.test(membership?.role ?? ""));
    return matchesQuery && matchesRole;
  });
  const teamMetrics = metrics.map((metric, index) => {
    if (index === 0) return { ...metric, value: String(viewedMembers.length) };
    if (index === 1)
      return {
        ...metric,
        value: String(viewedMembers.filter((member) => member.status === "Online").length),
      };
    if (index === 2)
      return {
        ...metric,
        value: String(viewedMembers.reduce((sum, member) => sum + member.tasks, 0)),
      };
    return {
      ...metric,
      value: `${viewedMembers.length ? Math.round(viewedMembers.reduce((sum, member) => sum + member.workload, 0) / viewedMembers.length) : 0}%`,
    };
  });

  function memberDraft(value: { name: string; email: string; jobTitle: string }) {
    return {
      initials: value.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      name: value.name,
      email: value.email,
      jobTitle: value.jobTitle,
      tasks: 0,
      workload: 0,
      status: "Offline" as const,
      avatarTone: avatarTones[members.length % avatarTones.length],
    };
  }

  function saveMember(value: {
    memberId?: number;
    name: string;
    email: string;
    jobTitle: string;
    role: string;
    permission: MemberPermission;
  }) {
    setFormError("");
    if (!form) return;
    if (form.mode === "global") {
      if (form.member) {
        // General profile fields are independent from project access.
        const next = members.map((member) =>
          member.id === form.member?.id
            ? {
                ...member,
                name: value.name,
                email: value.email,
                jobTitle: value.jobTitle,
                initials: memberDraft(value).initials,
              }
            : member,
        );
        // This action remains local-only until the member repository is connected.
        setMembers(next);
        setForm(null);
        return;
      }
      const result = createMember(memberDraft(value));
      if (!result.ok) return setFormError(result.message);
      setForm(null);
      return;
    }
    if (!viewedTeam) return;
    if (form.membership) {
      if (value.permission === "owner" && form.membership.permission !== "owner") {
        const result = transferOwnership(viewedTeam.projectId, form.membership.memberId);
        if (!result.ok) return setFormError(result.message);
      } else {
        const result = updateProjectMember(form.membership.id, value.role, value.permission);
        if (!result.ok) return setFormError(result.message);
      }
      setForm(null);
      return;
    }
    const result = value.memberId
      ? addMemberToProject(viewedTeam.projectId, value.memberId, value.role, value.permission)
      : createMemberForProject(
          viewedTeam.projectId,
          memberDraft(value),
          value.role,
          value.permission,
        );
    if (!result.ok) return setFormError(result.message);
    setForm(null);
  }

  if (screen.mode === "members") {
    return (
      <>
        <MembersView
          members={members}
          teams={teams}
          memberships={projectMemberships}
          query={query}
          onQueryChange={setQuery}
          onBack={() => {
            setQuery("");
            setScreen({ mode: "list" });
          }}
          onAdd={() => setForm({ mode: "global" })}
          onEdit={(member) => setForm({ mode: "global", member })}
          onDelete={setDeleteTarget}
          error={formError}
        />
        {form ? (
          <MemberFormModal
            members={members}
            member={form.member}
            projectMode={false}
            error={formError}
            onClose={() => setForm(null)}
            onSave={saveMember}
          />
        ) : null}
        {deleteTarget ? (
          <ConfirmModal
            title="Delete member?"
            description={`“${deleteTarget.name}” will be removed from all projects and task assignments.`}
            confirmLabel="Delete member"
            onCancel={() => setDeleteTarget(null)}
            onConfirm={() => {
              const result = deleteMember(deleteTarget.id);
              if (!result.ok) setFormError(result.message);
              setDeleteTarget(null);
            }}
          />
        ) : null}
      </>
    );
  }

  if (viewedTeam) {
    const permission = getProjectPermission(
      projectMemberships,
      viewedTeam.projectId,
      currentMember?.id,
    );
    return (
      <>
        <TeamDetailsView
          team={viewedTeam}
          members={visibleMembers}
          memberships={viewedMemberships}
          metrics={teamMetrics}
          query={query}
          role={role}
          isActive={viewedTeam.projectId === activeProject.id}
          canManageMembers={taskflowPermissions.canManageMembers(permission)}
          memberToRemove={removeTarget}
          memberModal={
            form ? (
              <MemberFormModal
                members={members}
                member={form.member}
                membership={form.membership}
                projectMode
                error={formError}
                onClose={() => setForm(null)}
                onSave={saveMember}
              />
            ) : null
          }
          onQueryChange={setQuery}
          onRoleChange={setRole}
          onBack={() => {
            setQuery("");
            setRole("all");
            setScreen({ mode: "list" });
          }}
          onAddMember={() => setForm({ mode: "project" })}
          onManageMembers={() => setScreen({ mode: "members" })}
          onEditMember={(member) =>
            setForm({
              mode: "project",
              member,
              membership: viewedMemberships.find((item) => item.memberId === member.id),
            })
          }
          onRequestRemove={setRemoveTarget}
          onCancelRemove={() => setRemoveTarget(null)}
          onConfirmRemove={(member) => {
            const result = removeMemberFromProject(viewedTeam.projectId, member.id);
            if (!result.ok) setFormError(result.message);
            setRemoveTarget(null);
          }}
          error={formError}
        />
      </>
    );
  }

  return (
    <TeamListView
      teams={teams.filter((team) =>
        projectMemberships.some(
          (membership) =>
            membership.projectId === team.projectId && membership.memberId === currentMember?.id,
        ),
      )}
      getMemberCount={(projectId) =>
        projectMemberships.filter((membership) => membership.projectId === projectId).length
      }
      onOpenMembers={() => setScreen({ mode: "members" })}
      onOpenTeam={(teamId) => setScreen({ mode: "details", teamId })}
    />
  );
}
