import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const weeklyData = [
  { day: "Mon", completed: 58, created: 74 },
  { day: "Tue", completed: 72, created: 64 },
  { day: "Wed", completed: 46, created: 82 },
  { day: "Thu", completed: 84, created: 68 },
  { day: "Fri", completed: 68, created: 92 },
  { day: "Sat", completed: 42, created: 48 },
  { day: "Sun", completed: 76, created: 56 },
];

const activity = [
  { title: "Task completion increased", detail: "+18% compared with last week", tone: s.successDot },
  { title: "Marketing Website is at risk", detail: "3 overdue tasks need attention", tone: s.dangerDot },
  { title: "Team workload is balanced", detail: "Average utilization is 68%", tone: s.primaryDot },
  { title: "Design System moved forward", detail: "6 tasks completed this week", tone: s.warningDot },
];

export default function ReportsPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Reports"
        description="Understand productivity, progress and workload across the team."
      />

      <div className={s.reportToolbar}>
        <div className={s.periodTabs}>
          <button type="button">Day</button>
          <button className={s.activePeriod} type="button">Week</button>
          <button type="button">Month</button>
          <button type="button">Quarter</button>
        </div>
        <div className={s.reportActions}>
          <button className={ui.emptyButton} type="button">May 6 – May 12</button>
          <button className={s.exportButton} type="button">Export report</button>
        </div>
      </div>

      <section className={ui.metricsGrid} aria-label="Report summary">
        {[
          ["86%", "Completion Rate", "↗", ui.metricIconSuccess],
          ["42", "Tasks Completed", "✓", ui.metricIconPrimary],
          ["6.4h", "Average Cycle Time", "◷", ui.metricIconWarning],
          ["4", "Overdue Tasks", "!", ui.metricIconDanger],
        ].map(([value, label, icon, iconClass]) => (
          <article className={ui.metricCard} key={label}>
            <span className={`${ui.metricIcon} ${iconClass}`}>{icon}</span>
            <div><p className={ui.metricValue}>{value}</p><p className={ui.metricLabel}>{label}</p></div>
          </article>
        ))}
      </section>

      <div className={s.reportGrid}>
        <section className={`${ui.card} ${s.chartCard}`}>
          <div className={ui.sectionHeader}>
            <div>
              <h2 className={ui.sectionTitle}>Task Activity</h2>
              <p className={s.cardSubtitle}>Created and completed tasks</p>
            </div>
            <div className={s.legend}><span className={s.createdLegend} />Created <span className={s.completedLegend} />Completed</div>
          </div>

          <div className={s.barChart} aria-label="Weekly task activity chart">
            {weeklyData.map((item) => (
              <div className={s.barColumn} key={item.day}>
                <div className={s.barGroup}>
                  <span className={s.createdBar} style={{ height: `${item.created}%` }} />
                  <span className={s.completedBar} style={{ height: `${item.completed}%` }} />
                </div>
                <span className={s.dayLabel}>{item.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={`${ui.card} ${s.statusCard}`}>
          <div className={ui.sectionHeader}>
            <h2 className={ui.sectionTitle}>Tasks by Status</h2>
            <button className={ui.emptyButton} type="button">•••</button>
          </div>
          <div className={s.donutArea}>
            <div className={s.donut}><div><strong>24</strong><span>Total</span></div></div>
            <div className={s.statusLegend}>
              <p><span className={s.todoDot} />To Do <strong>8</strong></p>
              <p><span className={s.progressDot} />In Progress <strong>8</strong></p>
              <p><span className={s.completeDot} />Completed <strong>6</strong></p>
              <p><span className={s.blockedDot} />Blocked <strong>2</strong></p>
            </div>
          </div>
        </section>

        <section className={`${ui.card} ${s.activityCard}`}>
          <div className={ui.sectionHeader}>
            <h2 className={ui.sectionTitle}>Insights</h2>
            <button className={ui.sectionLink} type="button">View details</button>
          </div>
          <div className={s.insightList}>
            {activity.map((item) => (
              <article className={s.insight} key={item.title}>
                <span className={`${s.insightDot} ${item.tone}`} />
                <div><h3>{item.title}</h3><p>{item.detail}</p></div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
