import type { DashboardStat } from "@/types/taskflow";
import StatCard from "./StatCard/StatCard";
import s from "./StatsGrid.module.css"




interface StatsGridProps {
    stats: DashboardStat[];
    onStatClick?: (title: string) => void;
}

export default function StatsGrid({ stats, onStatClick }: StatsGridProps) {
    return (
        <section className={s.wrapper}>
            {
                stats.map((stat) => (
                    <StatCard
                        key={stat.id}
                        title={stat.title}
                        value={stat.value}
                        change={stat.change}
                        period={stat.period}
                        trend={stat.trend}
                        color={stat.color}
                        onClick={() => onStatClick?.(stat.title)}
                    />
                ))
            }

        </section>
    );
}
