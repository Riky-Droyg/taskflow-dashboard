import RecentTasksHistory from "./RecentTasksHistory/RecentTasksHistory"
import s from "./RecentTasks.module.css"
import type { RecentTask } from "@/types/taskflow"

interface RecentTasksProps {
    tasks: RecentTask[];
}

function RecentTasks({ tasks }: RecentTasksProps) {
    return (
        <section className={s.wrapper}>
            <header className={s.header}>
                <h2 className={s.title}>Recent Tasks</h2>
                <button className={s.viewAllButton} type="button">View all</button>
            </header>
            <div className={s.tasksList}>
                {tasks.map((el) => {
                    return (
                        <RecentTasksHistory key={el.id} title={el.title} project={el.project} status={el.status} />
                    )

                })}
            </div>
        </section>
    )
}

export default RecentTasks
