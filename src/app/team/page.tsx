import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const members = [
  { initials: "OB", name: "Oleksandr Blokha", email: "oleksandr@mail.com", role: "Product Designer", tasks: 8, workload: 72, status: "Online", color: ui.avatar },
  { initials: "AK", name: "Anna Kovalenko", email: "anna@mail.com", role: "Frontend Developer", tasks: 6, workload: 58, status: "Online", color: ui.avatarGreen },
  { initials: "MS", name: "Maksym Shevchenko", email: "maksym@mail.com", role: "Backend Developer", tasks: 5, workload: 46, status: "Away", color: ui.avatarOrange },
  { initials: "IL", name: "Iryna Levchenko", email: "iryna@mail.com", role: "UI/UX Designer", tasks: 4, workload: 38, status: "Offline", color: ui.avatarRose },
  { initials: "ND", name: "Nazar Danyliuk", email: "nazar@mail.com", role: "Project Manager", tasks: 7, workload: 64, status: "Online", color: ui.avatarGreen },
];

export default function TeamPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Team"
        description="Manage members, roles and workload across your workspace."
        actionLabel="Invite Member"
      />

      <section className={ui.metricsGrid} aria-label="Team statistics">
        {[
          ["12", "Team Members", "TM", ui.metricIconPrimary],
          ["8", "Online Now", "ON", ui.metricIconSuccess],
          ["34", "Assigned Tasks", "AT", ui.metricIconWarning],
          ["68%", "Avg. Workload", "WL", ui.metricIconDanger],
        ].map(([value, label, icon, iconClass]) => (
          <article className={ui.metricCard} key={label}>
            <span className={`${ui.metricIcon} ${iconClass}`}>{icon}</span>
            <div>
              <p className={ui.metricValue}>{value}</p>
              <p className={ui.metricLabel}>{label}</p>
            </div>
          </article>
        ))}
      </section>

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
                <span className={`${ui.avatar} ${member.color}`}>{member.initials}</span>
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
