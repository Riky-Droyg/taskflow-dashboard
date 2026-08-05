import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import { getTeamPageData } from "@/lib/data/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const avatarClassNames = {
  primary: "",
  green: ui.avatarGreen,
  orange: ui.avatarOrange,
  rose: ui.avatarRose,
};

export default async function TeamPage() {
  const { metrics, members } = await getTeamPageData();

  return (
    <main className={ui.page}>
      <PageHeader
        title="Team"
        description="Manage members, roles and workload across your workspace."
        actionLabel="Invite Member"
      />

      <MetricsGrid metrics={metrics} label="Team statistics" />

      <section className={`${ui.card} ${s.teamPanel}`}>
        <div className={ui.toolbar}>
          <label className={ui.searchControl}>
            <span className={s.visuallyHidden}>Search team members</span>
            <input className={ui.searchInput} placeholder="Search team members..." />
          </label>
          <div className={ui.filterGroup}>
            <select className={ui.selectControl} defaultValue="all" aria-label="Filter by role">
              <option value="all">All roles</option>
              <option value="design">Design</option>
              <option value="development">Development</option>
              <option value="management">Management</option>
            </select>
            <button className={ui.emptyButton} type="button">Manage roles</button>
          </div>
        </div>

        <div className={s.memberHeader} aria-hidden="true">
          <span>Member</span><span>Role</span><span>Tasks</span><span>Workload</span><span>Status</span>
        </div>

        <div className={s.memberList}>
          {members.map((member) => (
            <article className={s.memberRow} key={member.email}>
              <div className={s.memberIdentity}>
                <span className={`${ui.avatar} ${avatarClassNames[member.avatarTone]}`}>{member.initials}</span>
                <div>
                  <h2>{member.name}</h2>
                  <p>{member.email}</p>
                </div>
              </div>
              <p className={s.role}>{member.role}</p>
              <strong className={s.taskCount}>{member.tasks}</strong>
              <div className={s.workload}>
                <div className={ui.progressTrack}><div className={ui.progressBar} style={{ width: `${member.workload}%` }} /></div>
                <span>{member.workload}%</span>
              </div>
              <div className={s.onlineState}><span className={member.status === "Online" ? s.online : member.status === "Away" ? s.away : s.offline} />{member.status}</div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
