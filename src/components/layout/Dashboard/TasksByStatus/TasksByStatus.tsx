"use client"
import { PieChart, Pie, Label, ResponsiveContainer } from 'recharts';
import s from "./TasksByStatus.module.css";
import TasksByStatusText from './TasksByStatusText/TasksByStatusText';
import CenterLabel from './CenterLabel/CenterLabel';
import type { TaskStatusDatum } from '@/types/taskflow';

interface TasksByStatusProps {
    data: TaskStatusDatum[];
}

export default function TasksByStatus({ data }: TasksByStatusProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0);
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
                            isAnimationActive={false}
                        >
                            <Label content={<CenterLabel total={total} />} />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className={s.infoWrapper}>


                    {data.map((stat) => {
                        const percent = total === 0 ? 0 : Math.round((stat.value / total) * 100);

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
