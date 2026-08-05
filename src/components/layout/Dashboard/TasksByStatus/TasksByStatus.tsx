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





// #region Sample data
const data = [
    { name: 'Group A', value: 400, fill: '#E2E8F0' },
    { name: 'Group B', value: 300, fill: '#6366F1' },
    { name: 'Group C', value: 300, fill: '#F59E0B' },
    { name: 'Group D', value: 200, fill: '#22C55E' },
];

// #endregion
const MyPie = () => (
    <Pie data={data} dataKey="value" nameKey="name" outerRadius="80%" innerRadius="60%" isAnimationActive={false} />
);


export default function PieChartInFlexbox() {
    return (
        <section className={s.wrapper}>
            <h2 className={s.title}>Tasks by Status</h2>
            <div className={s.wrapperTwo}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="65%"
                            outerRadius="100%"
                        />
                        <Label content={
                            <CenterLabel total={total} />} />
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
                            />
                        );
                    })}








                </div>
            </div>
        </section>
    );
}