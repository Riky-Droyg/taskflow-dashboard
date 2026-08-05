import s from "./StatCard.module.css"


export interface DashboardStat {
    title: string;
    value: number;
    change: number;
    period: string;
    trend: "up" | "down";
    color: string;
}

function StatIcon({ title }: Pick<DashboardStat, "title">) {
    if (title === "Completed") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m7 12 3 3 7-7" />
            </svg>
        );
    }

    if (title === "Due Today") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z" />
            </svg>
        );
    }

    if (title === "In Progress") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 7v5l3 2M12 3a9 9 0 1 1-9 9" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 7h10M7 12h10M7 17h7M5 4h14a1 1 0 0 1 1 1v14H4V5a1 1 0 0 1 1-1Z" />
        </svg>
    );
}

export default function StatCard({ title, value, change, period, trend, color }: DashboardStat) {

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
        <div className={s.wrapper}>
            <div className={s.circle} style={{ backgroundColor: color }}>
                <StatIcon title={title} />
            </div>
            <div className={s.content}>
                <div className={s.value}>{value}</div>
                <div className={s.title}>{title}</div>
                <div className={s.period} style={stylechangeUndPeriod}>{changeUndPeriod}</div>
            </div>

        </div>
    );
}
