import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { EmptyState } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { ServerTeam } from "@/types/server-team";
import ui from "@/app/workspace.module.css";
import s from "@/app/team/page.module.css";

export default function TeamListView({
  teams,
  onOpenTeam,
  onOpenMembers,
}: {
  teams: ServerTeam[];
  onOpenTeam: (projectId: string) => void;
  onOpenMembers: () => void;
}) {
  return (
    <main className={ui.page}>
      <div className={s.teamsHeader}>
        <PageHeader
          title="Teams"
          showTitle={false}
          description="Open a project team to view its members, roles and project access."
        />
        <div className={s.teamHeaderActions}>
          <button className={s.membersButton} type="button" onClick={onOpenMembers}>
            Members
          </button>
        </div>
      </div>
      <section className={s.teamGrid} aria-label="Project teams">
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
              <small>{team.description || "No description"}</small>
              <em>
                {team.memberCount ?? team.members.length}{" "}
                {(team.memberCount ?? team.members.length) === 1 ? "member" : "members"}
              </em>
            </span>
            <span className={s.cardActions}>
              <span
                className={`${s.permissionBadge} ${s[`permission${team.permission[0].toUpperCase()}${team.permission.slice(1)}`]}`}
              >
                {team.permission}
              </span>
              <small>{team.status === "archived" ? "Archived" : "Open →"}</small>
            </span>
          </article>
        ))}
      </section>
      {!teams.length ? (
        <EmptyState
          title="No project teams"
          description="Create a project to create its team automatically."
        />
      ) : null}
    </main>
  );
}
