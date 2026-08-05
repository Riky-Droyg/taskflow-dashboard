import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const days = [
  { day: 27, muted: true }, { day: 28, muted: true }, { day: 29, muted: true }, { day: 30, muted: true },
  { day: 1 }, { day: 2 }, { day: 3 }, { day: 4 }, { day: 5 }, { day: 6, event: "Planning" },
  { day: 7 }, { day: 8, event: "Review" }, { day: 9 }, { day: 10 }, { day: 11 }, { day: 12, today: true, event: "Standup" },
  { day: 13 }, { day: 14, event: "Workshop" }, { day: 15 }, { day: 16 }, { day: 17 }, { day: 18 }, { day: 19, event: "Launch" },
  { day: 20 }, { day: 21 }, { day: 22 }, { day: 23 }, { day: 24 }, { day: 25 }, { day: 26 },
  { day: 27 }, { day: 28, event: "Retro" }, { day: 29 }, { day: 30 }, { day: 31 },
];

const events = [
  { time: "10:00", title: "Team Standup", type: "Team", duration: "30 min", tone: s.primaryEvent },
  { time: "11:00", title: "UI/UX Review", type: "Design", duration: "1 hr", tone: s.warningEvent },
  { time: "14:00", title: "Project Meeting", type: "Planning", duration: "1 hr", tone: s.successEvent },
  { time: "16:00", title: "Client Call", type: "Client", duration: "30 min", tone: s.roseEvent },
];

export default function CalendarPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Calendar"
        description="See deadlines, meetings and team events in one place."
        actionLabel="New Event"
      />

      <div className={s.calendarLayout}>
        <section className={`${ui.card} ${s.calendarCard}`}>
          <header className={s.calendarHeader}>
            <div>
              <h2>May 2026</h2>
              <p>12 scheduled events</p>
            </div>
            <div className={s.calendarActions}>
              <button type="button" aria-label="Previous month">‹</button>
              <button className={s.todayButton} type="button">Today</button>
              <button type="button" aria-label="Next month">›</button>
            </div>
          </header>

          <div className={s.weekDays} aria-hidden="true">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day}>{day}</span>)}
          </div>

          <div className={s.calendarGrid}>
            {days.map((item, index) => (
              <div className={`${s.dayCell} ${item.muted ? s.mutedDay : ""} ${item.today ? s.today : ""}`} key={`${item.day}-${index}`}>
                <span className={s.dayNumber}>{item.day}</span>
                {item.event ? <span className={s.dayEvent}>{item.event}</span> : null}
              </div>
            ))}
          </div>
        </section>

        <aside className={`${ui.card} ${s.agenda}`}>
          <div className={ui.sectionHeader}>
            <div>
              <h2 className={ui.sectionTitle}>Today</h2>
              <p className={s.agendaDate}>Tuesday, May 12</p>
            </div>
            <button className={ui.emptyButton} type="button">•••</button>
          </div>

          <div className={s.eventList}>
            {events.map((event) => (
              <article className={s.eventItem} key={event.time}>
                <time>{event.time}</time>
                <div className={`${s.eventMarker} ${event.tone}`} />
                <div className={s.eventContent}>
                  <h3>{event.title}</h3>
                  <p>{event.type}</p>
                </div>
                <span className={s.duration}>{event.duration}</span>
              </article>
            ))}
          </div>

          <button className={s.agendaButton} type="button">View full agenda</button>
        </aside>
      </div>
    </main>
  );
}
