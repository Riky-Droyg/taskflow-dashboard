"use client";
import { useState } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { ServerProjectMember, ServerTeam } from "@/types/server-team";
import type { ServerInvitation } from "@/types/server-invitation";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";

const label = (value: string) => value[0].toUpperCase() + value.slice(1);
export default function TeamDetailsView({
  team,
  pending,
  error,
  onBack,
  onAdd,
  onEdit,
  onRemove,
  onTransfer,
  invitations,
  onResendInvitation,
  onCancelInvitation,
}: {
  team: ServerTeam;
  pending: boolean;
  error?: string;
  onBack: () => void;
  onAdd: () => void;
  onEdit: (member: ServerProjectMember) => void;
  onRemove: (member: ServerProjectMember) => void;
  onTransfer: (member: ServerProjectMember) => void;
  invitations: ServerInvitation[];
  onResendInvitation: (id: string) => void;
  onCancelInvitation: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const members = team.members.filter((member) =>
    [member.name, member.email, member.role].some((value) =>
      value.toLowerCase().includes(normalized),
    ),
  );
  const owner = team.permission === "owner";
  const admin = team.permission === "admin";
  const canManage = owner || admin;
  return (
    <main className={ui.page}>
      <div className={s.detailNav}>
        <button className={s.backButton} type="button" onClick={onBack}>
          ← All teams
        </button>
      </div>
      <PageHeader
        title={team.name}
        headingLevel="h2"
        description={team.description || "Project team"}
        badge={team.status === "archived" ? "Archived project" : `${team.members.length} members`}
        actionLabel={canManage ? "Add Member" : undefined}
        onAction={canManage ? onAdd : undefined}
      />
      <InlineError message={error} />
      <section className={`${ui.card} ${s.teamPanel}`} aria-busy={pending}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search team members</span>
            <input
              className={ui.searchInput}
              placeholder="Search team members..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span className={`${s.permissionBadge} ${s[`permission${label(team.permission)}`]}`}>
            Your access: {label(team.permission)}
          </span>
        </div>
        <div className={`${s.memberHeader} ${s.serverMemberGrid}`}>
          <span>Member</span>
          <span>Role</span>
          <span>Access</span>
          <span>Actions</span>
        </div>
        <div className={s.memberList}>
          {members.map((member) => {
            const isOwner = member.permission === "owner";
            const canEdit = owner ? !isOwner : admin && member.permission === "executor";
            return (
              <article className={`${s.memberRow} ${s.serverMemberGrid}`} key={member.membershipId}>
                <div className={s.memberIdentity}>
                  <span className={ui.avatar}>{member.initials}</span>
                  <div>
                    <h2>{member.name}</h2>
                    <p>{member.email}</p>
                  </div>
                </div>
                <p className={s.role}>{member.role}</p>
                <span
                  className={`${s.permissionBadge} ${s[`permission${label(member.permission)}`]}`}
                >
                  {label(member.permission)}
                </span>
                <div className={s.teamMemberActions}>
                  {canEdit ? (
                    <>
                      <button type="button" disabled={pending} onClick={() => onEdit(member)}>
                        Edit
                      </button>
                      <button
                        className={s.deleteButton}
                        type="button"
                        disabled={pending}
                        onClick={() => onRemove(member)}
                      >
                        Remove
                      </button>
                      {owner ? (
                        <button type="button" disabled={pending} onClick={() => onTransfer(member)}>
                          Make Owner
                        </button>
                      ) : null}
                    </>
                  ) : (
                    <small>Read only</small>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {!members.length ? (
          <p className={s.emptyState}>No team members match your search.</p>
        ) : null}
      </section>
      {canManage && invitations.length ? (
        <section className={`${ui.card} ${s.invitationPanel}`}>
          <div>
            <h2>Pending invitations</h2>
            <p>Invitations expire after seven days. Resending invalidates the previous link.</p>
          </div>
          <div className={s.invitationList}>
            {invitations.map((invitation) => (
              <article key={invitation.id}>
                <div>
                  <strong>{invitation.email}</strong>
                  <small>
                    {invitation.role} · {label(invitation.permission)} · {invitation.status}
                  </small>
                </div>
                <div className={s.teamMemberActions}>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => onResendInvitation(invitation.id)}
                  >
                    Resend
                  </button>
                  <button
                    className={s.deleteButton}
                    type="button"
                    disabled={pending}
                    onClick={() => onCancelInvitation(invitation.id)}
                  >
                    Cancel
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
