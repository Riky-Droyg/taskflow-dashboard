import { upcomingSchedule } from "@/app/main.config";
import s from "./UpcomingSchedule.module.css";

export default function UpcomingSchedule() {
  return (
    <section className={s.wrapper}>
      <header className={s.header}>
        <h2 className={s.title}>Upcoming Schedule</h2>
        <button className={s.viewButton} type="button">
          View calendar
        </button>
      </header>

      <div className={s.scheduleList}>
        {upcomingSchedule.map((event) => (
          <div className={s.scheduleItem} key={event.id}>
            <time className={s.time}>{event.time}</time>
            <p className={s.eventTitle}>{event.title}</p>
            <span className={s.duration}>{event.duration}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
