import { dashboardStats } from "@/app/main.config";
import StatCard from "./StatCard/StatCard";
import s from "./StatsGrid.module.css"




export default function StatsGrid() {



    return (
        <section className={s.wrapper}>
            {
                dashboardStats.map((stat) => (
                    <StatCard
                        key={stat.id}
                        title={stat.title}
                        value={stat.value}
                        change={stat.change}
                        period={stat.period}
                        trend={stat.trend}
                        color={stat.color}
                    />
                ))
            }

        </section>
    );
}