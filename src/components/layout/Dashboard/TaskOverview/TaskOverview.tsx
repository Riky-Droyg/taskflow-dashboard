"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import s from "./TaskOverview.module.css";
import { taskOverviewData } from "@/app/main.config";

export default function TaskOverview() {
  return (
    <section className={s.wrapper}>
      <div className={s.header}>
        <h2 className={s.title}>Task Overview</h2>

        <button className={s.periodButton}>This Week</button>
      </div>

      <div className={s.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={taskOverviewData}>
            <CartesianGrid vertical={false} />

            <XAxis
              dataKey="date"
              interval={0}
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
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}