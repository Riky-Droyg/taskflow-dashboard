import type { ReactNode } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import type { ProjectMembership, TeamMember, TeamRecord, WorkspaceMetric } from "@/types/taskflow";
import { getMembership, permissionLabels, roleOptions } from "./team-workspace-config";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";

const avatars = {
  primary: "",
  green: ui.avatarGreen,
  orange: ui.avatarOrange,
  rose: ui.avatarRose,
};

interface TeamDetailsViewProps {
  team: TeamRecord;
  members: TeamMember[];
  memberships: ProjectMembership[];
  metrics: WorkspaceMetric[];
  query: string;
  role: string;
  isActive: boolean;
  canManageMembers: boolean;
  memberToRemove: TeamMember | null;
  memberModal: ReactNode;
  onQueryChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onBack: () => void;
  onAddMember: () => void;
  onManageMembers: () => void;
  onEditMember: (member: TeamMember) => void;
  onRequestRemove: (member: TeamMember) => void;
  onCancelRemove: () => void;
  onConfirmRemove: (member: TeamMember) => void;
  error?: string;
}

export default function TeamDetailsView({
  team,
  members,
  memberships,
  metrics,
  query,
  role,
  isActive,
  canManageMembers,
  memberToRemove,
  memberModal,
  onQueryChange,
  onRoleChange,
  onBack,
  onAddMember,
  onManageMembers,
  onEditMember,
  onRequestRemove,
  onCancelRemove,
  onConfirmRemove,
  error,
}: TeamDetailsViewProps) {
  return (
    <main className={ui.page}>
      {memberToRemove ? (
        <ConfirmModal
          title="Remove member from team?"
          description={`“${memberToRemove.name}” will be removed from ${team.name}, but will remain in the general Members list.`}
          confirmLabel="Remove member"
          onCancel={onCancelRemove}
          onConfirm={() => onConfirmRemove(memberToRemove)}
        />
      ) : null}
      {memberModal}
      <div className={s.detailNav}>
        <button className={s.backButton} type="button" onClick={onBack}>
          ← All teams
        </button>
      </div>
      <PageHeader
        title={team.name}
        description={team.description}
        badge={isActive ? "Active project" : undefined}
        actionLabel={canManageMembers ? "Add Member" : undefined}
        onAction={canManageMembers ? onAddMember : undefined}
      />
      <MetricsGrid metrics={metrics} label={`${team.name} statistics`} />
      <InlineError message={error} />
      <section className={`${ui.card} ${s.teamPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search team members</span>
            <input
              className={ui.searchInput}
              placeholder="Search team members..."
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>
          <div className={ui.filterGroup}>
            <CustomSelect
              value={role}
              options={roleOptions}
              onChange={onRoleChange}
              ariaLabel="Filter by role"
            />
            {canManageMembers ? (
              <button className={ui.emptyButton} type="button" onClick={onManageMembers}>
                Manage members
              </button>
            ) : null}
          </div>
        </div>
        <div className={s.memberHeader}>
          <span>Member</span>
          <span>Role</span>
          <span>Access</span>
          <span>Tasks</span>
          <span>Workload</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        <div className={s.memberList}>
          {members.map((member) => {
            const membership = getMembership(memberships, team.projectId, member.id);
            if (!membership) return null;
            return (
              <article className={s.memberRow} key={member.id}>
                <div className={s.memberIdentity}>
                  <span className={`${ui.avatar} ${avatars[member.avatarTone]}`}>
                    {member.initials}
                  </span>
                  <div>
                    <h2>{member.name}</h2>
                    <p>{member.email}</p>
                  </div>
                </div>
                <p className={s.role}>{membership.role}</p>
                <span
                  className={`${s.permissionBadge} ${s[`permission${permissionLabels[membership.permission]}`]}`}
                >
                  {permissionLabels[membership.permission]}
                </span>
                <strong className={s.taskCount}>{member.tasks}</strong>
                <div className={s.workload}>
                  <div className={ui.progressTrack}>
                    <div className={ui.progressBar} style={{ width: `${member.workload}%` }} />
                  </div>
                  <span>{member.workload}%</span>
                </div>
                <div className={s.onlineState}>
                  <span
                    className={
                      member.status === "Online"
                        ? s.online
                        : member.status === "Away"
                          ? s.away
                          : s.offline
                    }
                  />
                  {member.status}
                </div>
                {canManageMembers ? (
                  <div className={s.teamMemberActions}>
                    <button type="button" onClick={() => onEditMember(member)}>
                      Edit
                    </button>
                    <button
                      className={s.deleteButton}
                      type="button"
                      onClick={() => onRequestRemove(member)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
        {members.length === 0 ? (
          <p className={s.emptyState}>No team members match the selected filters.</p>
        ) : null}
      </section>
    </main>
  );
}
