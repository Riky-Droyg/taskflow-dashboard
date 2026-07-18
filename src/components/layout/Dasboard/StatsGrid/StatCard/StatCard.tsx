import s from "./StatCard.module.css"


export interface DashboardStat {
    key: number;
    title: string;
    value: number;
    change: number;
    period: string;
    trend: "up" | "down";
    color: string;
}

export default function StatCard({ key, title, value, change, period, trend, color }: DashboardStat) {

    let changeUndPeriod: string;
    let stylechangeUndPeriod: { color: string };

    if (trend === "up") {
        changeUndPeriod = `↑${change} ${period}`
        stylechangeUndPeriod = { color: ' #16A34A' }
    } else {
        changeUndPeriod = `↓${change} ${period}`
        stylechangeUndPeriod = { color: '#DC2626' }

    }





    return (
        <div className={s.wrapper}>
            <div className={s.circle} style={{ backgroundColor: color }}></div>
            <div>
                <div className={s.value}>{value}</div>
                <div className={s.title}>{title}</div>
                <div className={s.period} style={stylechangeUndPeriod}>{changeUndPeriod}</div>
            </div>

        </div>
    );
}
