"use client";
import { useRouter } from "next/navigation";
import s from "./UpcomingSchedule.module.css";
import type { ScheduleEvent } from "@/types/taskflow";

interface UpcomingScheduleProps {
  events: ScheduleEvent[];
}

export default function UpcomingSchedule({ events }: UpcomingScheduleProps) {
  const router = useRouter();
  return (
    <section className={s.wrapper}>
      <header className={s.header}>
        <h2 className={s.title}>Upcoming Schedule</h2>
        <button className={s.viewButton} type="button" onClick={() => router.push("/calendar")}>
          View calendar
        </button>
      </header>

      <div className={s.scheduleList}>
        {events.map((event) => (
          <button
            className={s.scheduleItem}
            type="button"
            key={event.id}
            onClick={() => router.push("/calendar")}
          >
            <time className={s.time}>{event.time}</time>
            <p className={s.eventTitle}>{event.title}</p>
            <span className={s.duration}>{event.duration}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
