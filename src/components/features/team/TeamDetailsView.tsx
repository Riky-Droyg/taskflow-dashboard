"use client";
import { useState, useTransition } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { ServerProjectMember, ServerTeam } from "@/types/server-team";
import type { ServerInvitation } from "@/types/server-invitation";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";
import { loadProjectMembersPageAction } from "@/server/actions/member-actions";

const label = (value: string) => value[0].toUpperCase() + value.slice(1);
export default function TeamDetailsView({
  team,
  initialMembers,
  initialNextCursor,
  initialTotal,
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
  initialMembers: ServerProjectMember[];
  initialNextCursor: string | null;
  initialTotal: number;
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
  const [appliedQuery, setAppliedQuery] = useState("");
  const [members, setMembers] = useState(initialMembers);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [total, setTotal] = useState(initialTotal);
  const [pageError, setPageError] = useState("");
  const [pagePending, startPageTransition] = useTransition();
  const owner = team.permission === "owner";
  const admin = team.permission === "admin";
  const canManage = owner || admin;

  function requestPage(cursor: string | null, replace: boolean, search = appliedQuery) {
    setPageError("");
    startPageTransition(async () => {
      const result = await loadProjectMembersPageAction(team.id, {
        cursor,
        search,
      });
      if (!result.success) return setPageError(result.error.message);
      setMembers((current) => {
        if (replace) return result.data.items;
        const known = new Set(current.map(({ membershipId }) => membershipId));
        return [
          ...current,
          ...result.data.items.filter(({ membershipId }) => !known.has(membershipId)),
        ];
      });
      setNextCursor(result.data.nextCursor);
      setTotal(result.data.total);
    });
  }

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
        badge={team.status === "archived" ? "Archived project" : `${total} members`}
        actionLabel={canManage ? "Add Member" : undefined}
        onAction={canManage ? onAdd : undefined}
      />
      <InlineError message={error || pageError} />
      <section className={`${ui.card} ${s.teamPanel}`} aria-busy={pending || pagePending}>
        <div className={ui.toolbar}>
          <form
            className={s.memberSearchForm}
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              const search = query.trim();
              setAppliedQuery(search);
              requestPage(null, true, search);
            }}
          >
            <label className={ui.searchControl}>
              <span className={s.visuallyHidden}>Search team members</span>
              <input
                className={ui.searchInput}
                placeholder="Search team members..."
                value={query}
                maxLength={100}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <button className={ui.emptyButton} type="submit" disabled={pagePending}>
              Search
            </button>
          </form>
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
                      <button
                        type="button"
                        disabled={pending || pagePending}
                        onClick={() => onEdit(member)}
                      >
                        Edit
                      </button>
                      <button
                        className={s.deleteButton}
                        type="button"
                        disabled={pending || pagePending}
                        onClick={() => onRemove(member)}
                      >
                        Remove
                      </button>
                      {owner ? (
                        <button
                          type="button"
                          disabled={pending || pagePending}
                          onClick={() => onTransfer(member)}
                        >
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
        {nextCursor ? (
          <div className={s.paginationRow}>
            <button
              className={ui.emptyButton}
              type="button"
              disabled={pagePending}
              onClick={() => requestPage(nextCursor, false)}
            >
              {pagePending ? "Loading…" : "Load more members"}
            </button>
          </div>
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
