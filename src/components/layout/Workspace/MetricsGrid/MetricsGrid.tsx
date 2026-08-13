import type { MetricTone, WorkspaceMetric } from "@/types/taskflow";
import ui from "@/app/workspace.module.css";
import TaskStatusIcon from "@/components/features/tasks/TaskStatusIcon/TaskStatusIcon";

interface MetricsGridProps {
  metrics: WorkspaceMetric[];
  label: string;
  onMetricClick?: (metric: WorkspaceMetric) => void;
}

const toneClassNames: Record<MetricTone, string> = {
  primary: ui.metricIconPrimary,
  warning: ui.metricIconWarning,
  success: ui.metricIconSuccess,
  danger: ui.metricIconDanger,
};

function MetricIcon({ metric }: { metric: WorkspaceMetric }) {
  if (metric.label === "All Tasks") {
    return <TaskStatusIcon type="all" />;
  }

  if (metric.label === "In Progress") return <TaskStatusIcon type="progress" />;
  if (metric.label === "Completed") return <TaskStatusIcon type="completed" />;
  if (metric.label === "Overdue" || metric.label === "Due Today")
    return <TaskStatusIcon type="deadline" />;

  return metric.icon;
}

export default function MetricsGrid({ metrics, label, onMetricClick }: MetricsGridProps) {
  return (
    <section className={ui.metricsGrid} aria-label={label}>
      {metrics.map((metric) => {
        const content = (
          <>
            <span className={`${ui.metricIcon} ${toneClassNames[metric.tone]}`}>
              <MetricIcon metric={metric} />
            </span>
            <div>
              <p className={ui.metricValue}>{metric.value}</p>
              <p className={ui.metricLabel}>{metric.label}</p>
            </div>
          </>
        );

        return onMetricClick ? (
          <button
            className={`${ui.metricCard} ${ui.metricCardInteractive}`}
            type="button"
            key={metric.label}
            onClick={() => onMetricClick(metric)}
          >
            {content}
          </button>
        ) : (
          <article className={ui.metricCard} key={metric.label}>
            {content}
          </article>
        );
      })}
    </section>
  );
}
