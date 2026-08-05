import s from "./RecentTasksHistory.module.css"
import type { RecentTask, TaskStatus } from "@/types/taskflow";

type RecentTasksHistoryProps = Pick<RecentTask, "title" | "project" | "status">;



function RecentTasksHistory({ title, project, status }: RecentTasksHistoryProps) {
    const statusClassNames: Partial<Record<TaskStatus, string>> = {
        "Due Today": s.dueToday,
        "In Progress": s.inProgress,
        Completed: s.completed,
        "To Do": s.toDo,
    };


    return (
        <div className={s.wrapper}>
            <div className={s.content}>
                <h3 className={s.title}>{title}</h3>
                <p className={s.project}>{project}</p>
            </div>

            <div className={`${s.status} ${statusClassNames[status] ?? s.toDo}`}>
                {status}
            </div>
        </div>
    )
}

export default RecentTasksHistory
