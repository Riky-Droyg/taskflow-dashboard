"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

import s from "./TaskOverview.module.css";
import type { TaskOverviewPoint } from "@/types/taskflow";
import { useState } from "react";

interface TaskOverviewProps {
  data: TaskOverviewPoint[];
}

export default function TaskOverview({ data }: TaskOverviewProps) {
  const periods = ["This Week", "This Month", "This Quarter"];
  const [periodIndex, setPeriodIndex] = useState(0);
  return (
    <section className={s.wrapper}>
      <div className={s.header}>
        <h2 className={s.title}>Task Overview</h2>

        <button
          className={s.periodButton}
          type="button"
          onClick={() => setPeriodIndex((current) => (current + 1) % periods.length)}
        >
          {periods[periodIndex]}
        </button>
      </div>

      <div className={s.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid vertical={false} stroke="#E2E8F0" />

            <XAxis
              dataKey="date"
              interval={0}
              ticks={["May 6", "May 12"]}
              padding={{ left: 20, right: 20 }}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748B",
                fontSize: 11,
                fontWeight: 400,
              }}
            />

            <YAxis hide />

            <Line
              type="monotone"
              dataKey="tasks"
              stroke="#6366f1"
              strokeWidth={4}
              dot={false}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
