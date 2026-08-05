import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import { getReportsPageData } from "@/lib/data/taskflow";
import type { TaskStatusDatum } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const insightToneClassNames = {
  primary: s.primaryDot,
  warning: s.warningDot,
  success: s.successDot,
  danger: s.dangerDot,
};

function createDonutGradient(statuses: TaskStatusDatum[], total: number) {
  let accumulatedPercentage = 0;

  return `conic-gradient(${statuses
    .map((status) => {
      const start = accumulatedPercentage;
      accumulatedPercentage += (status.value / total) * 100;
      return `${status.fill} ${start}% ${accumulatedPercentage}%`;
    })
    .join(", ")})`;
}

export default async function ReportsPage() {
  const { metrics, weeklyData, insights, statuses, dateRange } = await getReportsPageData();
  const reportTotal = statuses.reduce((sum, status) => sum + status.value, 0);
  const donutGradient = createDonutGradient(statuses, reportTotal);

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
          <button className={ui.emptyButton} type="button">{dateRange}</button>
          <button className={s.exportButton} type="button">Export report</button>
        </div>
      </div>

      <MetricsGrid metrics={metrics} label="Report summary" />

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
            <div className={s.donut} style={{ background: donutGradient }}><div><strong>{reportTotal}</strong><span>Total</span></div></div>
            <div className={s.statusLegend}>
              {statuses.map((status) => (
                <p key={status.name}>
                  <span style={{ backgroundColor: status.fill }} />
                  {status.name}
                  <strong>{status.value}</strong>
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className={`${ui.card} ${s.activityCard}`}>
          <div className={ui.sectionHeader}>
            <h2 className={ui.sectionTitle}>Insights</h2>
            <button className={ui.sectionLink} type="button">View details</button>
          </div>
          <div className={s.insightList}>
            {insights.map((item) => (
              <article className={s.insight} key={item.title}>
                <span className={`${s.insightDot} ${insightToneClassNames[item.tone]}`} />
                <div><h3>{item.title}</h3><p>{item.detail}</p></div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
