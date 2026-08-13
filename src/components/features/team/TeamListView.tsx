import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import type { TeamRecord } from "@/types/taskflow";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";

export default function TeamListView({
  teams,
  onOpenTeam,
  onOpenMembers,
  getMemberCount,
}: {
  teams: TeamRecord[];
  onOpenTeam: (teamId: number) => void;
  onOpenMembers: () => void;
  getMemberCount: (projectId: number) => number;
}) {
  return (
    <main className={ui.page}>
      <div className={s.teamsHeader}>
        <PageHeader
          title="Teams"
          description="Open a project team to manage its members, roles and access levels."
        />
        <div className={s.teamHeaderActions}>
          <button className={s.membersButton} type="button" onClick={onOpenMembers}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-3.87m-2-11.9a4 4 0 0 1 0 7.75" />
            </svg>
            Members
          </button>
        </div>
      </div>
      <section className={s.teamGrid} aria-label="Workspace teams">
        {teams.map((team) => (
          <article
            className={`${ui.card} ${s.teamCard}`}
            tabIndex={0}
            role="button"
            onClick={() => onOpenTeam(team.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpenTeam(team.id);
              }
            }}
            key={team.id}
          >
            <span className={`${s.teamIcon} ${s[team.tone]}`}>{team.name.charAt(0)}</span>
            <span className={s.teamCopy}>
              <strong>{team.name}</strong>
              <small>{team.description}</small>
              <em>{getMemberCount(team.projectId)} members</em>
            </span>
            <span className={s.cardActions}>
              <small>Open →</small>
            </span>
          </article>
        ))}
      </section>
      {teams.length === 0 ? (
        <EmptyState
          title="No project teams"
          description="Create a project to create its team automatically."
        />
      ) : null}
    </main>
  );
}
