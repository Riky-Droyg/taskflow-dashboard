"use client"
import { PieChart, Pie, Label, ResponsiveContainer } from 'recharts';
import s from "./TasksByStatus.module.css";
import { statusData } from '@/app/main.config';
import TasksByStatusText from './TasksByStatusText/TasksByStatusText';
import CenterLabel from './CenterLabel/CenterLabel';

const total = statusData.reduce(
    (sum, item) => sum + item.value,
    0
);





export default function PieChartInFlexbox() {
    return (
        <section className={s.wrapper}>
            <h2 className={s.title}>Tasks by Status</h2>
            <div className={s.wrapperTwo}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="65%"
                            outerRadius="100%"
                            isAnimationActive={false}
                        >
                            <Label content={<CenterLabel total={total} />} />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className={s.infoWrapper}>


                    {statusData.map((stat) => {
                        const percent = Math.round((stat.value / total) * 100);

                        return (
                            <TasksByStatusText
                                key={stat.name}
                                name={stat.name}
                                value={stat.value}
                                interest={percent}
                                color={stat.fill}
                            />
                        );
                    })}








                </div>
            </div>
        </section>
    );
}
