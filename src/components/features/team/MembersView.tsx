import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { ProjectMembership, TeamMember, TeamRecord } from "@/types/taskflow";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";

const avatars = {
  primary: "",
  green: ui.avatarGreen,
  orange: ui.avatarOrange,
  rose: ui.avatarRose,
};

export default function MembersView({
  members,
  teams,
  memberships,
  query,
  onQueryChange,
  onBack,
  onAdd,
  onEdit,
  onDelete,
  error,
}: {
  members: TeamMember[];
  teams: TeamRecord[];
  memberships: ProjectMembership[];
  query: string;
  onQueryChange: (value: string) => void;
  onBack: () => void;
  onAdd: () => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  error?: string;
}) {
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
      <div className={s.membersPageHeader}>
        <PageHeader
          title="Members"
          description="Manage everyone who can be assigned to projects and tasks."
        />
        <button className={s.primaryButton} type="button" onClick={onAdd}>
          + Add Member
        </button>
      </div>
      <section className={`${ui.card} ${s.allMembersPanel}`}>
        <InlineError message={error} />
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search members</span>
            <input
              className={ui.searchInput}
              placeholder="Search members..."
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>
          <span className={s.memberTotal}>{members.length} members</span>
        </div>
        {visible.length ? (
          <div className={s.allMembersGrid}>
            {visible.map((member) => {
              const projectIds = memberships
                .filter((item) => item.memberId === member.id)
                .map((item) => item.projectId);
              const memberTeams = teams.filter((team) => projectIds.includes(team.projectId));
              return (
                <article className={s.memberManagementCard} key={member.id}>
                  <div className={s.memberIdentity}>
                    <span className={`${ui.avatar} ${avatars[member.avatarTone]}`}>
                      {member.initials}
                    </span>
                    <div>
                      <h2>{member.name}</h2>
                      <p>{member.email}</p>
                    </div>
                  </div>
                  <div className={s.memberRoleAccess}>
                    <p className={s.managementRole}>{member.jobTitle}</p>
                    <span className={s.permissionBadge}>{projectIds.length} projects</span>
                  </div>
                  <div className={s.memberTeams}>
                    {memberTeams.length ? (
                      memberTeams.map((team) => <span key={team.id}>{team.name}</span>)
                    ) : (
                      <small>Not added to a project</small>
                    )}
                  </div>
                  <div className={s.managementActions}>
                    <button type="button" onClick={() => onEdit(member)}>
                      Edit
                    </button>
                    <button
                      className={s.deleteButton}
                      type="button"
                      onClick={() => onDelete(member)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No members found"
            description="Try another search or add a new member."
          />
        )}
      </section>
    </main>
  );
}
