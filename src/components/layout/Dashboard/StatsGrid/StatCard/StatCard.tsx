import s from "./StatCard.module.css"
import type { DashboardStat } from "@/types/taskflow";
import TaskStatusIcon from "@/components/features/tasks/TaskStatusIcon/TaskStatusIcon";

type StatCardProps = Omit<DashboardStat, "id"> & { onClick?: () => void };

function StatIcon({ title }: Pick<StatCardProps, "title">) {
    const type = title === "In Progress" ? "progress" : title === "Completed" ? "completed" : title === "Due Today" ? "deadline" : "all";
    return <TaskStatusIcon type={type} />;
}

export default function StatCard({ title, value, change, period, trend, color, onClick }: StatCardProps) {
    const iconTone = title === "In Progress"
        ? s.iconWarning
        : title === "Completed"
            ? s.iconSuccess
            : title === "Due Today"
                ? s.iconDanger
                : s.iconPrimary;

    let changeUndPeriod: string;
    let stylechangeUndPeriod: { color: string };

    if (trend === "up") {
        changeUndPeriod = `↑ ${change}% ${period}`
        stylechangeUndPeriod = { color: ' #16A34A' }
    } else {
        changeUndPeriod = `↓ ${change}% ${period}`
        stylechangeUndPeriod = { color: '#DC2626' }

    }





    return (
        <button className={s.wrapper} type="button" onClick={onClick}>
            <div className={`${s.circle} ${iconTone}`} style={{ backgroundColor: color }}>
                <StatIcon title={title} />
            </div>
            <div className={s.content}>
                <div className={s.value}>{value}</div>
                <div className={s.title}>{title}</div>
                <div className={s.period} style={stylechangeUndPeriod}>{changeUndPeriod}</div>
            </div>

        </button>
    );
}
