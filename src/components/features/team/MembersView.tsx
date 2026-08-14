"use client";
import { useState, useTransition } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { EmptyState, InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { SharedMember } from "@/types/server-team";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";
import { loadSharedMembersPageAction } from "@/server/actions/member-actions";

export default function MembersView({
  initialMembers,
  initialNextCursor,
  initialTotal,
  onBack,
}: {
  initialMembers: SharedMember[];
  initialNextCursor: string | null;
  initialTotal: number;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [members, setMembers] = useState(initialMembers);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [total, setTotal] = useState(initialTotal);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function requestPage(cursor: string | null, replace: boolean, search = appliedQuery) {
    setError("");
    startTransition(async () => {
      const result = await loadSharedMembersPageAction({ cursor, search });
      if (!result.success) return setError(result.error.message);
      setMembers((current) => {
        if (replace) return result.data.items;
        const known = new Set(current.map(({ id }) => id));
        return [...current, ...result.data.items.filter(({ id }) => !known.has(id))];
      });
      setNextCursor(result.data.nextCursor);
      setTotal(result.data.total);
    });
  }
  return (
    <main className={ui.page}>
      <button className={s.backButton} type="button" onClick={onBack}>
        ← All teams
      </button>
      <PageHeader
        title="Members"
        description="People who share at least one accessible project with you."
      />
      <InlineError message={error} />
      <section className={`${ui.card} ${s.allMembersPanel}`} aria-busy={pending}>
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
              <span className={s.visuallyHidden}>Search members</span>
              <input
                className={ui.searchInput}
                placeholder="Search members..."
                value={query}
                maxLength={100}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <button className={ui.emptyButton} type="submit" disabled={pending}>
              Search
            </button>
          </form>
          <span className={s.memberTotal}>{total} members</span>
        </div>
        {members.length ? (
          <div className={s.allMembersGrid}>
            {members.map((member) => (
              <article className={s.memberManagementCard} key={member.id}>
                <div className={s.memberIdentity}>
                  <span className={ui.avatar}>{member.initials}</span>
                  <div>
                    <h2>{member.name}</h2>
                    <p>{member.email}</p>
                  </div>
                </div>
                <div className={s.memberRoleAccess}>
                  <p className={s.managementRole}>{member.jobTitle || "Member"}</p>
                  <span className={s.permissionBadge}>{member.sharedProjects.length} projects</span>
                </div>
                <div className={s.memberTeams}>
                  {member.sharedProjects.map((project) => (
                    <span key={project.id}>{project.name}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No members found" description="Try another search query." />
        )}
        {nextCursor ? (
          <div className={s.paginationRow}>
            <button
              className={ui.emptyButton}
              type="button"
              disabled={pending}
              onClick={() => requestPage(nextCursor, false)}
            >
              {pending ? "Loading…" : "Load more members"}
            </button>
          </div>
        ) : null}
      </section>
    </main>
  );
}
