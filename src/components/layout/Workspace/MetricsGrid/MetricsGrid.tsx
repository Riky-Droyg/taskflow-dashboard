import type { MetricTone, WorkspaceMetric } from "@/types/taskflow";
import ui from "@/app/workspace.module.css";

interface MetricsGridProps {
  metrics: WorkspaceMetric[];
  label: string;
}

const toneClassNames: Record<MetricTone, string> = {
  primary: ui.metricIconPrimary,
  warning: ui.metricIconWarning,
  success: ui.metricIconSuccess,
  danger: ui.metricIconDanger,
};

export default function MetricsGrid({ metrics, label }: MetricsGridProps) {
  return (
    <section className={ui.metricsGrid} aria-label={label}>
      {metrics.map((metric) => (
        <article className={ui.metricCard} key={metric.label}>
          <span className={`${ui.metricIcon} ${toneClassNames[metric.tone]}`}>
            {metric.icon}
          </span>
          <div>
            <p className={ui.metricValue}>{metric.value}</p>
            <p className={ui.metricLabel}>{metric.label}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
