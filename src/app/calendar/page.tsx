import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { getCalendarPageData } from "@/lib/data/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const eventToneClassNames = {
  primary: s.primaryEvent,
  warning: s.warningEvent,
  success: s.successEvent,
  rose: s.roseEvent,
};

export default async function CalendarPage() {
  const { days, agenda, view } = await getCalendarPageData();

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
              <h2>{view.monthLabel}</h2>
              <p>{view.eventCount} scheduled events</p>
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
              <p className={s.agendaDate}>{view.selectedDateLabel}</p>
            </div>
            <button className={ui.emptyButton} type="button">•••</button>
          </div>

          <div className={s.eventList}>
            {agenda.map((event) => (
              <article className={s.eventItem} key={event.time}>
                <time>{event.time}</time>
                <div className={`${s.eventMarker} ${eventToneClassNames[event.tone]}`} />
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
