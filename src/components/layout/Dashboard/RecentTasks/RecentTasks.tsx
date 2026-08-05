import { recentTasks } from "@/app/main.config"
import RecentTasksHistory from "./RecentTasksHistory/RecentTasksHistory"
import s from "./RecentTasks.module.css"



function RecentTasks() {
    return (
        <section className={s.wrapper}>
            <header className={s.header}>
                <h2 className={s.title}>Recent Tasks</h2>
                <button className={s.viewAllButton} type="button">View all</button>
            </header>
            <div className={s.tasksList}>
                {recentTasks.map((el) => {
                    return (
                        <RecentTasksHistory key={el.id} title={el.title} project={el.project} status={el.status} />
                    )

                })}
            </div>
        </section>
    )
}

export default RecentTasks
