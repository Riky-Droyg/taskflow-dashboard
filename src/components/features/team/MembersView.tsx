"use client";
import { useState } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { SharedMember } from "@/types/server-team";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";

export default function MembersView({
  members,
  onBack,
}: {
  members: SharedMember[];
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const visible = members.filter((member) =>
    [member.name, member.email, member.jobTitle].some((value) =>
      value.toLowerCase().includes(normalized),
    ),
  );
  return (
    <main className={ui.page}>
      <button className={s.backButton} type="button" onClick={onBack}>
        ← All teams
      </button>
      <PageHeader
        title="Members"
        description="People who share at least one accessible project with you."
      />
      <section className={`${ui.card} ${s.allMembersPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search members</span>
            <input
              className={ui.searchInput}
              placeholder="Search members..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span className={s.memberTotal}>{members.length} members</span>
        </div>
        {visible.length ? (
          <div className={s.allMembersGrid}>
            {visible.map((member) => (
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
      </section>
    </main>
  );
}
